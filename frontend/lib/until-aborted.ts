export async function untilAborted<T>(operation: Promise<T>, signal: AbortSignal): Promise<T> {
    let cancel: (() => void) | undefined;
    const aborted = new Promise<never>((_, reject) => {
        cancel = () => reject(signal.reason);
        if (signal.aborted) cancel();
        else signal.addEventListener("abort", cancel, { once: true });
    });

    try {
        return await Promise.race([aborted, operation]);
    } finally {
        if (cancel) signal.removeEventListener("abort", cancel);
    }
}
