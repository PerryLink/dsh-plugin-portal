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

function normalizeId(raw, fallbackName) {
  const base = String(raw || fallbackName || '').trim().toLowerCase()
  return base.replace(/[^a-z0-9._/@-]+/gu, '-').replace(/^-+|-+$/gu, '')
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
        const name = String(item.name ?? '').trim()
        const canonicalId = normalizeId(item.id ?? item.package ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: String(item.version ?? '0.0.0'),
          description: String(item.description ?? ''),
          transport: 'plugin',
          capabilities: Array.isArray(item.skills) ? item.skills.map(String) : [],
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
        const name = String(item.name ?? item.id ?? '').trim()
        const canonicalId = normalizeId(item.id ?? item.packageName ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: String(item.version ?? '0.0.0'),
          description: String(item.description ?? ''),
          transport: String(item.transport ?? 'stdio'),
          capabilities: Array.isArray(item.tools) ? item.tools.map(String) : [],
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
        const name = String(item.name ?? item.agentId ?? '').trim()
        const canonicalId = normalizeId(item.agentId ?? item.id ?? name, name)
        return {
          canonicalId,
          sourceKind,
          name,
          version: String(item.version ?? '0.0.0'),
          description: String(item.description ?? ''),
          transport: String(item.protocol ?? 'acp-stdio'),
          capabilities: Array.isArray(item.capabilities) ? item.capabilities.map(String) : [],
          verified: Boolean(item.verified),
        }
      })
      .filter(entry => entry.canonicalId.length > 0)
  }

  throw new Error(`Unsupported external registry sourceKind: ${String(sourceKind)}`)
}

/**
 * Merge local PerryLink portal entries with external federated feeds,
 * deduplicating by `canonicalId` while preserving source precedence.
 */
export function mergeFederatedCatalogs(localEntries, externalFeeds) {
  const combined = []

  for (const item of Array.isArray(localEntries) ? localEntries : []) {
    if (!item || typeof item !== 'object') continue
    const name = String(item.name ?? item.repo ?? '').trim()
    const canonicalId = normalizeId(item.canonicalId ?? item.npm ?? name, name)
    if (!canonicalId) continue
    combined.push({
      canonicalId,
      sourceKind: 'local',
      name,
      version: String(item.version ?? '0.0.0'),
      description: String(item.description ?? ''),
      transport: String(item.transport ?? 'dsh-plugin'),
      capabilities: Array.isArray(item.capabilities) ? item.capabilities.map(String) : [],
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
    return a.canonicalId.localeCompare(b.canonicalId)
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
