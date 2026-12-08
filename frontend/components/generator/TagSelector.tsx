"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useCvStore } from "../../store/useCvStore";

interface TagSelectorProps {
    selectedTags: readonly string[];
    onChange: (tags: string[]) => void;
    label?: string;
}

export default function TagSelector({ selectedTags, onChange, label = "Seleccionar etiquetas…" }: TagSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const optionsId = useId();
    const container = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const availableTags = useCvStore((state) => state.tags);

    useEffect(() => {
        if (!isOpen) return;
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !container.current?.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [isOpen]);

    const toggleTag = (tagName: string) => onChange(selectedTags.includes(tagName)
        ? selectedTags.filter((tag) => tag !== tagName)
        : [...selectedTags, tagName]);

    return (
        <div ref={container} onKeyDown={(event) => {
            if (isOpen && event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setIsOpen(false);
                trigger.current?.focus();
            }
        }}>
            <div className="flex min-h-10 items-center gap-2 rounded-md bg-surface-container-highest px-3 py-1.5 focus-within:ring-1 focus-within:ring-primary">
                <div className="flex min-w-0 flex-wrap gap-1.5">
                {selectedTags.map(tagName => {
                    const tagObj = availableTags.find((tag) => tag.name === tagName);
                    return (
                        <button key={tagName} type="button" aria-label={`Quitar etiqueta ${tagName}`}
                            onClick={() => toggleTag(tagName)}
                            className="inline-flex max-w-full items-center gap-1.5 rounded border border-surface-bright bg-surface-container px-2 py-1 text-xs font-semibold text-on-surface hover:text-error">
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: tagObj?.colorCode ?? "#3b82f6" }} />
                            <span className="truncate">{tagName}</span>
                            <span aria-hidden="true">×</span>
                        </button>
                    );
                })}
                </div>
                <button ref={trigger} type="button" aria-label={label} aria-expanded={isOpen} aria-controls={isOpen ? optionsId : undefined}
                    onClick={() => setIsOpen(!isOpen)}
                    className="ml-auto flex min-w-5 flex-1 items-center justify-between gap-2 self-stretch text-sm text-on-surface-variant hover:text-on-surface">
                    {selectedTags.length === 0 && <span>{label}</span>}
                    <ChevronDown size={16} className="ml-auto shrink-0" aria-hidden="true" />
                </button>
            </div>

            {isOpen && (
                <div id={optionsId} className="w-full mt-1 bg-surface-container-high border border-surface-bright rounded-md max-h-48 overflow-y-auto custom-scrollbar">
                    {availableTags.length === 0 && (
                        <div className="p-3 text-sm text-on-surface-variant text-center">No hay etiquetas creadas.</div>
                    )}
                    {availableTags.map((tag) => (
                        <button
                            key={tag.id}
                            type="button"
                            aria-pressed={selectedTags.includes(tag.name)}
                            onClick={() => toggleTag(tag.name)}
                            className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-variant/50 flex justify-between items-center"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.colorCode }}></div>
                                {tag.name}
                            </div>
                            {selectedTags.includes(tag.name) && <Check size={16} className="shrink-0 text-primary" aria-hidden="true" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
