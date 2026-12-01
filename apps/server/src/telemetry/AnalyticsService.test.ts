import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";

import * as AnalyticsService from "./AnalyticsService.ts";

// Helm contract: analytics are removed at the code level. Recording never
// queues or sends anything, and flush/recordOwners are harmless no-ops.
it.effect("record queues nothing and reports false", () =>
  Effect.gen(function* () {
    const analytics = yield* AnalyticsService.AnalyticsService;
    assert.strictEqual(yield* analytics.record("test.event", { index: 1 }), false);
    assert.strictEqual(yield* analytics.record("test.anonymous", {}, { anonymous: true }), false);
    yield* analytics.flush;
    yield* analytics.recordOwners([{ source: "device", ownerId: "hashed-id" }], "server");
    yield* analytics.recordOwners([{ source: "connect", ownerId: "hashed-id" }], "client");
  }).pipe(Effect.provide(AnalyticsService.layer)),
);

it("wslDistroFamily still maps known distro families", () => {
  assert.strictEqual(AnalyticsService.wslDistroFamily("ubuntu"), "Ubuntu");
  assert.strictEqual(AnalyticsService.wslDistroFamily("Debian GNU/Linux"), "Debian");
  assert.strictEqual(AnalyticsService.wslDistroFamily("archlinux"), "Arch");
  assert.strictEqual(AnalyticsService.wslDistroFamily("some-custom-distro"), "other");
  assert.strictEqual(AnalyticsService.wslDistroFamily(""), undefined);
});
