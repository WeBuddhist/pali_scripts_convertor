# Contributing

This project converts Unicode Roman Pāli into documented Vietnamese reading aids. Contributions should keep pronunciation choices explicit and preserve the original source text.

## Development

Use Node 20 or newer. The recorded release tests ran on Node 24.22.3. There are no runtime dependencies, and no installation step is required to run the library or tests.

```bash
npm test
npm run build:vietnamese
```

Commit the rebuilt `demo.html` whenever an engine or demo-template change affects it. This file is intentionally included so readers can use the converter offline.

## Mapping changes

For a change to a pronunciation rule, include:

1. The exact Pāli input, the affected profile, and the current and proposed output.
2. A primary source or a clearly attributed teacher review supporting the change.
3. An explanation of whether the proposal fixes a bug or represents a different teaching convention.
4. Updated mapping documentation and representative expected-output cases.

Keep distinct teaching conventions in named profiles. Do not silently replace a source word with its dictionary lemma or change the original text. When output rules change, update the relevant engine/profile versions and the changelog so downstream users can identify affected readings.

## Validation

Read `docs/VALIDATION.md` before interpreting test or dictionary-comparison results. Implementation tests and agreement with a reference spelling convention do not establish expert pronunciation approval.

The optional larger evaluation uses Python 3 to prepare a separate reference-data cache. Follow the commands in the validation document. Keep downloaded reference data outside the repository; the project distributes original code, documentation, small test cases, and aggregate results.

For a bug report, provide a minimal input, API options or CLI command, observed and expected output, and Node/browser version. Include the issue codes returned by the converter when relevant. For an uncertain reading, state the uncertainty and identify the convention being used.

## License

Original project code and documentation use the MIT license in `LICENSE`. Ensure that any contribution can be distributed under those terms. External texts, databases and recordings retain their own terms.
