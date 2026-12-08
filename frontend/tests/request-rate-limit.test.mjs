import assert from "node:assert/strict";
import test from "node:test";
import { RequestRateLimit, tooManyRequests } from "../lib/request-rate-limit.ts";

test("expires requests individually and counts accounts separately", () => {
    const limit = new RequestRateLimit(2, 60_000);
    limit.record(1, 0);
    limit.record(1, 10_000);
    assert.equal(limit.retryAfter(1, 10_001), 50);
    assert.equal(limit.retryAfter(2, 10_001), 0);
    assert.equal(limit.retryAfter(1, 60_000), 0);
    limit.record(1, 60_000);
    assert.equal(limit.retryAfter(1, 60_001), 10);
    assert.equal(limit.retryAfter(1, 120_000), 0);
});

test("returns a non-cacheable 429 with Retry-After", async () => {
    const response = tooManyRequests("Vuelve a intentarlo.", 12);
    assert.equal(response.status, 429);
    assert.equal(response.headers.get("Retry-After"), "12");
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { error: "Vuelve a intentarlo." });
});
