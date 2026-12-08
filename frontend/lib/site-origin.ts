export function siteOrigin() {
    try {
        const value = process.env.CV_SITE_ORIGIN;
        if (!value) return null;
        const url = new URL(value);
        return url.origin === value && url.protocol === "https:" ? url.origin : null;
    } catch {
        return null;
    }
}
