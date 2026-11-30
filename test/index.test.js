import { test } from "node:test";
import assert from "node:assert/strict";

// Lightweight smoke tests against the TypeScript source compiled to dist/.
// Run `npm run build` first, or point this file at a bundler of your choice.
import {
  paceToSpeedKmh,
  speedKmhToPace,
  predictRaceTime,
  buildSplits,
  formatTime,
  formatPace,
} from "../dist/index.js";

test("pace <-> speed round trip", () => {
  assert.equal(paceToSpeedKmh(300), 12); // 5:00/km = 12 km/h
  assert.equal(speedKmhToPace(12), 300);
});

test("Riegel prediction: 10km in 40:00 -> marathon", () => {
  const predicted = predictRaceTime(2400, 10, 42.195);
  // Known ballpark: ~2:57-2:58
  assert.ok(predicted > 10500 && predicted < 10800, `got ${predicted}`);
});

test("even splits add up to the target time", () => {
  const splits = buildSplits(42.195, 10800);
  const last = splits[splits.length - 1];
  assert.equal(last.cumulativeSec, 10800);
  assert.equal(last.km, 42.195);
});

test("formatting", () => {
  assert.equal(formatTime(3661), "1:01:01");
  assert.equal(formatTime(300), "5:00");
  assert.equal(formatPace(300), "5:00/km");
});
