import process from "node:process";

// Each change runs the area's whole test command, and one test here takes about a
// second because it starts its own PGlite. So the source is split into areas, and
// each area runs only the tests that cover it. mutation.yml runs one job per area.
const areas = {
  commit: {
    mutate: [
      "src/postgres/commit/**/*.ts",
      "!src/postgres/commit/postgres-rebuild.ts",
      "src/postgres/quad-store/**/*.ts",
      "src/postgres/schema/**/*.ts",
      "src/postgres/sdk/**/*.ts",
      "src/postgres/sql/**/*.ts",
    ],
    tests: "src/postgres/commit/ src/postgres/schema/ src/postgres/testing/",
  },
  "rdfjs-store": {
    mutate: ["src/postgres/rdfjs-store/**/*.ts", "src/postgres/term/**/*.ts"],
    tests: "src/postgres/rdfjs-store/",
  },
  "search-index": {
    mutate: [
      "src/postgres/search-index/**/*.ts",
      "src/postgres/commit/postgres-rebuild.ts",
    ],
    tests: "src/postgres/search-index/",
  },
};

const area = areas[process.env.MUTATION_AREA];
if (!area) {
  throw new Error(
    `Set MUTATION_AREA to one of: ${Object.keys(areas).join(", ")}`,
  );
}

export default {
  testRunner: "command",
  commandRunner: {
    // The parity suite is one 35-second test, too slow to run for every change.
    command: `bun test --bail --timeout 120000 --path-ignore-patterns "**/parity-suite.test.ts" ${area.tests}`,
  },
  coverageAnalysis: "off",
  mutate: [...area.mutate, "!src/**/*.test.ts"],
  concurrency: 4,
  // Stryker times the tests alone, then runs four at once, which is slower. With the
  // usual limit (1.5 times), tests that were only slow counted as caught.
  timeoutFactor: 5,
  reporters: ["clear-text", "html", "json"],
  thresholds: { break: null },
};
