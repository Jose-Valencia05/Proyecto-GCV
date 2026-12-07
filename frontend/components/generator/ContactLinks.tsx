import { contactLinks } from "@/lib/cv-contact";
import type { CVData } from "@/store/useCvStore";

export function ContactLinks({ header }: { header: CVData["header"] }) {
    return contactLinks(header).map(({ label, href, path }) => href && (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
            className="cv-contact-link">
            <svg width="1.15em" height="1.15em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={path} fillRule="evenodd" />
            </svg>
        </a>
    ));
}
