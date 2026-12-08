import assert from "node:assert/strict";
import test from "node:test";
import { untilAborted } from "../lib/until-aborted.ts";

test("releases a waiter when its operation remains pending after cancellation", async () => {
    const controller = new AbortController();
    const operation = new Promise(() => {});
    const waiting = untilAborted(operation, controller.signal);
    controller.abort();
    await assert.rejects(waiting, { name: "AbortError" });
    assert.equal(await untilAborted(Promise.resolve("ready"), new AbortController().signal), "ready");
});

test("an expired signal takes precedence over an already resolved operation", async () => {
    const controller = new AbortController();
    const timeout = new DOMException("Deadline exceeded", "TimeoutError");
    controller.abort(timeout);
    await assert.rejects(untilAborted(Promise.resolve("late"), controller.signal), { name: "TimeoutError" });
});
