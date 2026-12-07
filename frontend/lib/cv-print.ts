export type CvPrintLayout = "normal" | "compact";

export interface CvPrintLink {
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface CvPrintPage {
    image: string;
    links: CvPrintLink[];
}

export function originalFooterStyles(name: string, year: string) {
    const cssString = (text: string) => `"${Array.from(text, character => `\\${character.codePointAt(0)?.toString(16)} `).join("")}"`;
    return `@page cv-original {
        @bottom-left { content: ${cssString(name)}; }
        @bottom-right { content: ${cssString(year)}; }
    }`;
}
