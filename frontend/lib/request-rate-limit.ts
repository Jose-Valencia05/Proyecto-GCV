export class RequestRateLimit<Key> {
    private readonly maxRequests: number;
    private readonly windowMs: number;
    private readonly requests = new Map<Key, number[]>();
    private nextCleanup = 0;

    constructor(maxRequests: number, windowMs: number) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
    }

    retryAfter(key: Key, now: number): number {
        const cutoff = now - this.windowMs;
        if (now >= this.nextCleanup) {
            for (const [savedKey, times] of this.requests) {
                if (times[times.length - 1] <= cutoff) this.requests.delete(savedKey);
            }
            this.nextCleanup = now + this.windowMs;
        }

        const times = this.requests.get(key);
        if (!times) return 0;

        const recent = times.filter((time) => time > cutoff);
        if (recent.length === 0) this.requests.delete(key);
        else if (recent.length < times.length) this.requests.set(key, recent);

        return recent.length >= this.maxRequests
            ? Math.ceil((recent[0] + this.windowMs - now) / 1000)
            : 0;
    }

    record(key: Key, now: number) {
        const times = this.requests.get(key);
        if (times) times.push(now);
        else this.requests.set(key, [now]);
    }
}

export function tooManyRequests(message: string, retryAfter: number) {
    return Response.json({ error: message }, {
        status: 429,
        headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" },
    });
}
