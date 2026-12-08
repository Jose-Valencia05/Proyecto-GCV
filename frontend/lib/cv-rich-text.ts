import sanitizeHtml from "sanitize-html";

export const cvTextTags = [
    "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "a", "blockquote",
    "hr", "code", "pre", "h1", "h2", "h3", "h4", "h5", "h6",
];

export function sanitizeCvRichText(html: string) {
    return sanitizeHtml(html, {
        allowedTags: cvTextTags,
        allowedAttributes: { a: ["href"], ol: ["start"], code: ["class"] },
        allowedClasses: { code: ["language-*"] },
        allowedSchemes: ["http", "https", "mailto", "tel"],
        allowProtocolRelative: false,
        parseStyleAttributes: false,
    });
}

export function hasCvRichText(html: string) {
    const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
    return /\S/.test(text.replace(/&nbsp;|[\u200b-\u200d\u2060\ufeff]/g, ""));
}
