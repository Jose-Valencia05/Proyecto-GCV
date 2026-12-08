import { sanitizeCvRichText } from "@/lib/cv-rich-text";

export function CvRichText({ html, className }: { html: string; className: string }) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeCvRichText(html) }} />;
}
