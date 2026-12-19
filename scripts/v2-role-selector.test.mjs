import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRolePresetPatch } from './v2-role-selector.mjs';

test('buildRolePresetPatch generates declarative cordis.patch.yml, diff, and rollback snapshot', () => {
  const res = buildRolePresetPatch({
    roles: ['secure-dev'],
    existingPlugins: ['dsh-mask', 'dsh-old-plugin'],
  });
  assert.ok(res.patchYaml.includes('dsh-permission-rules: {}'));
  assert.deepEqual(res.diff.unchanged, ['dsh-mask']);
  assert.deepEqual(res.diff.removed, ['dsh-old-plugin']);
  assert.ok(res.diff.added.includes('dsh-auto-review'));
  assert.deepEqual(res.rollbackSnapshot.plugins, ['dsh-mask', 'dsh-old-plugin']);
});
