/**
 * Zero-dependency external registry federation normalizer for `dsh-plugin-portal`.
 *
 * Normalizes Claude `marketplace.json`, MCP Registry server lists, and ACP
 * Registry agent lists into a unified catalog schema and deduplicates against
 * local PerryLink catalog entries without mutating `data/repos.json` or
 * `data/catalog.json`.
 */

const SOURCE_PRIORITY = {
  local: 0,
  'claude-marketplace': 1,
  'mcp-registry': 2,
  'acp-registry': 3,
}

function asSafeString(val, fallback = '') {
  if (typeof val === 'string') return val.trim()
  if (typeof val === 'number' && Number.isFinite(val)) return String(val)
  return fallback
}

function normalizeId(raw, fallbackName) {
  const rawStr = asSafeString(raw) || asSafeString(fallbackName)
  if (!rawStr) return ''
  const base = rawStr.toLowerCase()
  return base.replace(/[^\p{L}\p{N}._/@-]+/gu, '-').replace(/^-+|-+$/gu, '')
}

function parseSemverTuple(v) {
  const m = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(String(v || ''))
  if (!m) return [0, 0, 0]
  return [Number(m[1] || 0), Number(m[2] || 0), Number(m[3] || 0)]
}

function compareSemverDesc(a, b) {
  const ta = parseSemverTuple(a)
  const tb = parseSemverTuple(b)
  for (let i = 0; i < 3; i++) {
    if (tb[i] !== ta[i]) return tb[i] - ta[i]
  }
  return String(b || '').localeCompare(String(a || ''))
}

function safeStringArray(arr) {
  if (!Array.isArray(arr)) return []
  return arr.map(v => asSafeString(v)).filter(Boolean)
}

/**
 * Normalize an external registry payload into unified federated catalog items.
 * @param {'claude-marketplace' | 'mcp-registry' | 'acp-registry'} sourceKind
 * @param {Record<string, unknown>} payload
 */
export function normalizeExternalRegistryFeed(sourceKind, payload) {
  if (!payload || typeof payload !== 'object') return []

  if (sourceKind === 'claude-marketplace') {
    const plugins = Array.isArray(payload.plugins) ? payload.plugins : []
    return plugins
      .filter(item => item && typeof item === 'object')
      .map(item => {
        const name = asSafeString(item.name)
        const canonicalId = normalizeId(item.id ?? item.package ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: asSafeString(item.version, '0.0.0') || '0.0.0',
          description: asSafeString(item.description),
          transport: 'plugin',
          capabilities: safeStringArray(item.skills),
          verified: Boolean(item.verified),
        }
      })
      .filter(entry => entry.canonicalId.length > 0)
  }

  if (sourceKind === 'mcp-registry') {
    const servers = Array.isArray(payload.servers) ? payload.servers : []
    return servers
      .filter(item => item && typeof item === 'object')
      .map(item => {
        const name = asSafeString(item.name) || asSafeString(item.id)
        const canonicalId = normalizeId(item.id ?? item.packageName ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: asSafeString(item.version, '0.0.0') || '0.0.0',
          description: asSafeString(item.description),
          transport: asSafeString(item.transport, 'stdio') || 'stdio',
          capabilities: safeStringArray(item.tools),
          verified: Boolean(item.verified),
        }
      })
      .filter(entry => entry.canonicalId.length > 0)
  }

  if (sourceKind === 'acp-registry') {
    const agents = Array.isArray(payload.agents) ? payload.agents : []
    return agents
      .filter(item => item && typeof item === 'object')
      .map(item => {
        const name = asSafeString(item.name) || asSafeString(item.agentId)
        const canonicalId = normalizeId(item.agentId ?? item.id ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: asSafeString(item.version, '0.0.0') || '0.0.0',
          description: asSafeString(item.description),
          transport: asSafeString(item.protocol, 'acp-stdio') || 'acp-stdio',
          capabilities: safeStringArray(item.capabilities),
          verified: Boolean(item.verified),
        }
      })
      .filter(entry => entry.canonicalId.length > 0)
  }

  throw new Error(`Unsupported external registry sourceKind: ${String(sourceKind)}`)
}

/**
 * Merge local PerryLink portal entries with external federated feeds,
 * deduplicating by `canonicalId` while preserving deterministic source & semver precedence.
 */
export function mergeFederatedCatalogs(localEntries, externalFeeds) {
  const combined = []

  for (const item of Array.isArray(localEntries) ? localEntries : []) {
    if (!item || typeof item !== 'object') continue
    const name = asSafeString(item.name) || asSafeString(item.id) || asSafeString(item.repo)
    const canonicalId = normalizeId(
      item.canonicalId ?? item.id ?? item.npm ?? item.npmName ?? name,
      name,
    )
    if (!canonicalId) continue
    combined.push({
      canonicalId,
      sourceKind: 'local',
      name,
      version: asSafeString(item.version, '0.0.0') || '0.0.0',
      description: asSafeString(item.description),
      transport: asSafeString(item.transport, 'dsh-plugin') || 'dsh-plugin',
      capabilities: safeStringArray(item.capabilities),
      verified: true,
    })
  }

  for (const feed of Array.isArray(externalFeeds) ? externalFeeds : []) {
    if (!feed || typeof feed !== 'object') continue
    combined.push(...normalizeExternalRegistryFeed(feed.sourceKind, feed.payload))
  }

  combined.sort((a, b) => {
    const pDiff = (SOURCE_PRIORITY[a.sourceKind] ?? 99) - (SOURCE_PRIORITY[b.sourceKind] ?? 99)
    if (pDiff !== 0) return pDiff
    const idDiff = a.canonicalId.localeCompare(b.canonicalId)
    if (idDiff !== 0) return idDiff
    const verDiff = compareSemverDesc(a.version, b.version)
    if (verDiff !== 0) return verDiff
    return a.name.localeCompare(b.name)
  })

  const seen = new Map()
  let duplicatesDropped = 0
  for (const entry of combined) {
    if (seen.has(entry.canonicalId)) {
      duplicatesDropped += 1
      continue
    }
    seen.set(entry.canonicalId, entry)
  }

  const entries = [...seen.values()]
  const bySource = {}
  for (const entry of entries) {
    bySource[entry.sourceKind] = (bySource[entry.sourceKind] ?? 0) + 1
  }

  return {
    entries,
    duplicatesDropped,
    bySource,
  }
}
