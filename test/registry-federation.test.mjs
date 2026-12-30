import test from 'node:test'
import assert from 'node:assert/strict'
import {
  mergeFederatedCatalogs,
  normalizeExternalRegistryFeed,
} from '../scripts/registry-federation.mjs'

test('normalizes Claude marketplace, MCP Registry, and ACP Registry feeds', () => {
  const claude = normalizeExternalRegistryFeed('claude-marketplace', {
    plugins: [
      { name: 'dsh-skill-graft', version: '0.4.0', description: 'Skill importer', skills: ['graft'], verified: true },
    ],
  })
  assert.equal(claude.length, 1)
  assert.equal(claude[0].canonicalId, 'dsh-skill-graft')
  assert.equal(claude[0].transport, 'plugin')

  const mcp = normalizeExternalRegistryFeed('mcp-registry', {
    servers: [
      { id: 'mcp-github', name: 'GitHub MCP', version: '1.2.0', transport: 'streamable-http', tools: ['issues', 'prs'] },
    ],
  })
  assert.equal(mcp.length, 1)
  assert.equal(mcp[0].canonicalId, 'mcp-github')
  assert.deepEqual(mcp[0].capabilities, ['issues', 'prs'])

  const acp = normalizeExternalRegistryFeed('acp-registry', {
    agents: [
      { agentId: 'dsh-acp-a2a', name: 'DSH ACP/A2A Bridge', version: '0.1.0', protocol: 'acp-stdio', capabilities: ['a2a-v1'] },
    ],
  })
  assert.equal(acp.length, 1)
  assert.equal(acp[0].canonicalId, 'dsh-acp-a2a')
  assert.equal(acp[0].transport, 'acp-stdio')
})

test('merges local and external catalogs preserving local precedence and deduplicating IDs', () => {
  const result = mergeFederatedCatalogs(
    [
      { name: 'dsh-acp-a2a', version: '0.1.0', description: 'Local PerryLink bridge', capabilities: ['acp', 'a2a'] },
    ],
    [
      {
        sourceKind: 'acp-registry',
        payload: {
          agents: [
            { agentId: 'dsh-acp-a2a', name: 'Duplicate External', version: '0.0.9' },
            { agentId: 'external-coder', name: 'External Coder', version: '2.0.0', capabilities: ['code'] },
          ],
        },
      },
      {
        sourceKind: 'mcp-registry',
        payload: {
          servers: [
            { id: 'mcp-postgres', name: 'Postgres MCP', version: '1.0.0', tools: ['query'] },
          ],
        },
      },
    ],
  )

  assert.equal(result.duplicatesDropped, 1)
  assert.equal(result.entries.length, 3)
  assert.equal(result.bySource.local, 1)
  assert.equal(result.bySource['mcp-registry'], 1)
  assert.equal(result.bySource['acp-registry'], 1)

  const localEntry = result.entries.find(e => e.canonicalId === 'dsh-acp-a2a')
  assert.equal(localEntry?.sourceKind, 'local')
  assert.equal(localEntry?.description, 'Local PerryLink bridge')
})
