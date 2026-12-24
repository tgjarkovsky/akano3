import test from "node:test"
import assert from "node:assert/strict"
import { spread } from "./spread.ts"

test("volné pozice se nehnou", () => assert.deepEqual(spread([10, 50, 90], 20, 0, 100), [10, 50, 90]))
test("blízké se rozestoupí dolů", () => assert.deepEqual(spread([10, 12, 90], 20, 0, 100), [10, 30, 90]))
test("dole se posunou nahoru", () => assert.deepEqual(spread([100, 100, 100], 20, 0, 100), [60, 80, 100]))
