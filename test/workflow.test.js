import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("deploy job waits for the test job", () => {
  const y = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");
  const deploy = y.slice(y.search(/^ {2}deploy:/m));
  assert.match(deploy, /^ {4}needs: test\s*$/m);
});
