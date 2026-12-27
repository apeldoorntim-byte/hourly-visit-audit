# hourly-visit-audit

A dashboard says three people arrived, but you can open only two visit timelines. How big is the discrepancy, and when did it happen?

This dependency-free Node.js utility compares hourly counters with distinct recorded session starts. It runs locally on JSON, makes no network requests and emits no session keys.

## Try it

With Node.js 22 or newer, run these commands from the repository root.

```sh
node audit.mjs sample.json Europe/Amsterdam
node --test audit.test.mjs
```

The sample contains invented data for the day the clocks go back in Amsterdam. The two rows for 02:00 refer to different hours.

| UTC hour | Amsterdam | Counted | Observed | Difference |
| --- | --- | ---: | ---: | ---: |
| 00:00 | 02:00 CEST | 3 | 2 | +1 |
| 01:00 | 02:00 CET | 1 | 1 | 0 |
| 02:00 | 03:00 CET | 0 | 0 | 0 |

## Input and output

- `totals` maps whole UTC hours to non-negative integer counts.
- `starts` contains records with a temporary session key `id` and UTC timestamp `at`. Use a different key for every visit. The earliest start wins when a client retries.
- Timestamps use `YYYY-MM-DDTHH:mm:ssZ`. The time zone argument changes display labels only. The default is UTC.
- The CLI reads standard input if no file is supplied. For library use, import `audit` from `./audit.mjs` and call `audit(data, 'Europe/Amsterdam')`.

A positive difference means the counter exceeds the observed starts. A negative value means more starts were recorded. A missing counter produces `null`, even when starts exist. A gap alone cannot identify its cause. Compare inputs from the same time window and check filters, retries and timestamp conventions before drawing conclusions.

This is an in-memory tool for bounded datasets. Only synthetic examples belong in this repository. When reporting a bug, include a minimal invented input, time zone and expected result. Please add a regression test with fixes.

## License

MIT. See [LICENSE](LICENSE).
