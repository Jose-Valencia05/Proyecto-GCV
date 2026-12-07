import type { CVData } from "@/store/useCvStore";

export const CONTACT_ICONS = {
    linkedin: "M3 2h18a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM5.5 9v9.5h3V9h-3ZM7 4.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10.6 9v9.5h3v-5.1c0-1.1.6-1.8 1.6-1.8s1.4.7 1.4 1.8v5.1h3v-5.7c0-2.5-1.3-4.1-3.5-4.1-1.1 0-2 .5-2.5 1.2V9h-3Z",
    git: "M10.8 1.5a1.7 1.7 0 0 1 2.4 0l9.3 9.3a1.7 1.7 0 0 1 0 2.4l-9.3 9.3a1.7 1.7 0 0 1-2.4 0l-9.3-9.3a1.7 1.7 0 0 1 0-2.4L7.4 5 10 7.6a2 2 0 0 0 .8 2.8v3.2a2 2 0 1 0 1.6 0v-3.2l2.8 2.8a2 2 0 1 0 1.1-1.1l-3-3a2 2 0 0 0-2.2-2.5L8.6 3.9l2.2-2.4Z",
};

function contactUrl(value?: string) {
    const text = value?.trim();
    if (!text) return null;
    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(text);
    try {
        const url = new URL(hasScheme ? text : `https://${text}`);
        if (!["http:", "https:"].includes(url.protocol) || (!hasScheme && !url.hostname.includes(".")) || url.username || url.password) return null;
        return url.href;
    } catch {
        return null;
    }
}

export function contactLinks(header: CVData["header"]) {
    return [
        { label: "LinkedIn", href: contactUrl(header.linkedin), path: CONTACT_ICONS.linkedin },
        { label: "Git", href: contactUrl(header.gitUrl), path: CONTACT_ICONS.git },
    ];
}
