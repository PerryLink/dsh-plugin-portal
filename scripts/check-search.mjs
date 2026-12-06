#!/usr/bin/env node
// Search/discovery gate. Zero dependencies: node: builtins only, so the portal
// stays runnable from a bare checkout.
//
// Checks:
//   1. index.html carries a search input (type="search");
//   2. it fetches data/catalog.json (with a repos.json fallback);
//   3. it exposes an empty-result prompt;
//   4. it wires the group/status filters, the result counter and the 300 ms
//      search debounce;
//   5. catalog entries carry a summary and non-empty tags. Missing display
//      fields only warn: the roster fallback still renders a usable card.
//
// Usage: node scripts/check-search.mjs [--root <dir>] [--quiet]

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DEFAULT_ROOT = resolve(HERE, '..')
const args = process.argv.slice(2)
const rootFlag = args.indexOf('--root')
const ROOT = rootFlag === -1 ? DEFAULT_ROOT : resolve(args[rootFlag + 1] ?? '')
const QUIET = args.includes('--quiet')

if (rootFlag !== -1 && !args[rootFlag + 1]) {
  console.error('check-search: --root needs a directory')
  process.exit(1)
}

const failures = []
const warnings = []
let passed = 0
const fail = (message) => failures.push(message)
const warn = (message) => warnings.push(message)
const ok = (message) => {
  passed += 1
  if (!QUIET) console.log(`ok   ${message}`)
}

const htmlPath = join(ROOT, 'index.html')
if (!existsSync(htmlPath)) {
  fail(`${htmlPath} is missing`)
} else {
  const html = readFileSync(htmlPath, 'utf8')

  if (!/<input\b[^>]*\btype=["']search["'][^>]*>/i.test(html) || !/\bid=["']search["']/i.test(html)) {
    fail('index.html has no search input (expected an <input id="search" type="search">)')
  } else {
    ok('search input present')
  }

  if (!/fetch\(\s*['"]data\/catalog\.json['"]\s*\)/.test(html)) {
    fail('index.html does not fetch data/catalog.json')
  } else {
    ok('catalog fetch present (data/catalog.json)')
  }

  if (!/\bid=["']empty["']/.test(html) || !/No\s+plugins\s+match/i.test(html)) {
    fail('index.html has no empty-result prompt')
  } else {
    ok('empty-result prompt present')
  }

  if (!/\bid=["']group-filter["']/.test(html)) fail('index.html has no group filter')
  else ok('group filter present')

  if (!/\bid=["']status-filter["']/.test(html)) fail('index.html has no status filter')
  else ok('status filter present')

  if (!/\bid=["']count["']/.test(html) || !/\bid=["']total["']/.test(html)) {
    fail('index.html has no result counter (count/total)')
  } else {
    ok('result counter present (count/total)')
  }

  if (!/SEARCH_DEBOUNCE_MS\s*=\s*300/.test(html)) {
    fail('index.html does not define the 300 ms search debounce')
  } else {
    ok('300 ms search debounce defined')
  }
}

const catalogPath = join(ROOT, 'data', 'catalog.json')
if (!existsSync(catalogPath)) {
  warn('data/catalog.json is missing - index.html falls back to data/repos.json; catalog fields were not checked')
} else {
  let catalog = null
  try {
    catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  } catch (error) {
    fail(`data/catalog.json does not parse: ${error.message}`)
  }
  if (catalog !== null) {
    const rows = Array.isArray(catalog.plugins)
      ? catalog.plugins
      : Array.isArray(catalog.repos)
        ? catalog.repos
        : null
    if (rows === null) {
      fail('data/catalog.json has neither a plugins nor a repos array')
    } else {
      let missingSummary = 0
      let missingTags = 0
      for (const [index, row] of rows.entries()) {
        const id = row && (row.id || row.name) ? String(row.id || row.name) : `entries[${index}]`
        const summary = row && [row.summary_zh, row.summary_en].some((value) => typeof value === 'string' && value.trim().length > 0)
        if (!summary) {
          missingSummary += 1
          warn(`${id}: missing summary_zh/summary_en`)
        }
        if (!row || !Array.isArray(row.tags) || row.tags.length === 0) {
          missingTags += 1
          warn(`${id}: missing non-empty tags[]`)
        }
      }
      ok(`catalog entries checked (${rows.length} entries, ${missingSummary} without summary, ${missingTags} without tags)`)
    }
  }
}

for (const message of warnings) console.log(`warn ${message}`)
if (failures.length > 0) {
  console.error(`\ncheck-search: FAIL (${failures.length})`)
  for (const message of failures) console.error(`  - ${message}`)
  process.exit(1)
}
console.log(`\ncheck-search: PASS (${passed} checks, ${warnings.length} warning(s))`)
