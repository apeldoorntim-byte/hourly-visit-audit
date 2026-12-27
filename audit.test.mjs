import { test } from 'node:test'
import assert from 'node:assert/strict'
import { audit } from './audit.mjs'
import { readFileSync } from 'node:fs'

const sample = JSON.parse(readFileSync(new URL('./sample.json', import.meta.url)))
const at = '2026-10-25T00:00:00Z'
const starts = [{id:'synthetic',at}]
test('sample shows a gap then two matching hours', () => {
  assert.deepEqual(audit(sample).map(r => r.difference), [1,0,0])
})
test('missing counter differs from explicit zero', () => {
  assert.equal(audit({totals:{},starts})[0].difference,null)
  assert.equal(audit({totals:{[at]:0},starts})[0].difference,-1)
})
test('first start wins even across hours and out of order', () => {
  const rows = audit({totals:{},starts:[{id:'synthetic',at:'2026-10-25T01:15:00Z'},...starts]})
  assert.equal(rows.length,1)
  assert.equal(rows[0].utc,at)
  assert.equal(rows[0].observed,1)
})
test('the repeated Amsterdam hour retains its offset', () => {
  const [a,b] = audit(sample,'Europe/Amsterdam')
  assert.match(a.local,/02:00:00/)
  assert.match(b.local,/02:00:00/)
  assert.notEqual(a.local,b.local)
})
test('invalid input fails without echoing session keys', () => {
  assert.throws(() => audit({totals:{[at]:-1},starts}),TypeError)
  assert.throws(() => audit({totals:{},starts:[{id:'test',at:'2026-02-31T00:00:00Z'}]}),TypeError)
  assert.ok(!JSON.stringify(audit({totals:{},starts})).includes('synthetic'))
})
