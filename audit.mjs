import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Counters are UTC hour buckets. Start events use UTC timestamps.
// A session can retry a start, so keep its earliest recorded time.
function timestamp(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s)
      || !Number.isFinite(Date.parse(s)) || new Date(s).toISOString() !== s.replace('Z', '.000Z'))
    throw new TypeError('Expected a valid UTC timestamp with second precision')
  return s
}

export function audit({ totals, starts }, zone = 'UTC') {
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, dateStyle: 'short', timeStyle: 'long', hourCycle: 'h23'
  })
  const buckets = new Map()
  for (const [key, count] of Object.entries(totals)) {
    if (!timestamp(key).endsWith(':00:00Z') || !Number.isSafeInteger(count) || count < 0)
      throw new TypeError('Expected a whole hour and non-negative integer total')
    buckets.set(key, 0)
  }
  const first = new Map()
  for (const { id, at } of starts) {
    if (typeof id !== 'string' || !id.trim()) throw new TypeError('Missing session key')
    timestamp(at)
    if (!first.has(id) || at < first.get(id)) first.set(id, at)
  }
  for (const at of first.values()) {
    const key = at.slice(0, 13) + ':00:00Z'
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
  }
  return [...buckets.keys()].sort().map(utc => {
    const observed = buckets.get(utc)
    const counted = Object.hasOwn(totals, utc) ? totals[utc] : null
    return { utc, local: local.format(Date.parse(utc)), counted, observed,
      difference: counted === null ? null : counted - observed }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const data = JSON.parse(readFileSync(process.argv[2] || 0, 'utf8'))
    console.log(JSON.stringify(audit(data, process.argv[3]), null, 2))
  } catch {
    console.error('Cannot audit input. Check file, JSON schema and time zone in README.md.')
    process.exitCode = 1
  }
}
