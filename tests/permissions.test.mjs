import assert from 'node:assert/strict'
import test from 'node:test'
import { canAccessModule, ROLE_ORDER, getModuleLabel } from '../src/lib/permissions.ts'

const modules = ['dashboard', 'projects', 'clients', 'finance', 'hiring', 'sales', 'design-system', 'settings']
const expected = {
  ADMIN: modules,
  EDITOR: ['dashboard', 'projects', 'clients', 'design-system', 'settings'],
  FINANCE: ['dashboard', 'projects', 'clients', 'finance', 'design-system', 'settings'],
  RECRUITER: ['dashboard', 'projects', 'hiring', 'design-system', 'settings'],
}

for (const role of ROLE_ORDER) {
  test(`role ${role} has exactly its documented module access`, () => {
    assert.deepEqual(modules.filter(module => canAccessModule(role, module)), expected[role])
  })
}
test('editor cannot navigate to finance, hiring or sales', () => {
  for (const module of ['finance', 'hiring', 'sales']) {
    assert.equal(canAccessModule('EDITOR', module), false)
  }
})
test('all module labels are meaningful', () => {
  for (const module of modules) assert.ok(getModuleLabel(module)?.length)
})
