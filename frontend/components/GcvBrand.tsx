import Link from "next/link";
import { FileText } from "lucide-react";

export function GcvBrand({ descriptor = "Generador de CV" }: { descriptor?: string }) {
  return (
    <Link href="/" aria-label="GCV, inicio" className="inline-flex shrink-0 items-center gap-[9px] whitespace-nowrap rounded-md text-xl font-extrabold tracking-[-0.06em] text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
      <span className="grid h-[35px] w-[33px] place-items-center rounded-[9px] bg-primary text-on-primary">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      GCV
      <span className="hidden border-l border-border pl-[9px] text-[11px] font-semibold tracking-normal text-on-surface-variant md:inline">{descriptor}</span>
    </Link>
  );
}
