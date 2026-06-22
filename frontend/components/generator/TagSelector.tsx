"use client";

import { useState } from "react";
import { useCvStore, CvStore } from "../../store/useCvStore";

interface TagSelectorProps {
    selectedTags: string[];
    onChange: (tags: string[]) => void;
}

export default function TagSelector({ selectedTags, onChange }: TagSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const availableTags = useCvStore((state: CvStore) => state.tags);

    const toggleTag = (tagName: string) => {
        let newTags;
        if (selectedTags.includes(tagName)) {
            newTags = selectedTags.filter(t => t !== tagName);
        } else {
            newTags = [...selectedTags, tagName];
        }
        onChange(newTags);
    };

    return (
        <div className="relative">
            <div className="flex flex-wrap gap-2 mb-2">
                {selectedTags.map(tagName => {
                    const tagObj = availableTags.find((t: any) => t.name === tagName);
                    const bgColor = tagObj ? tagObj.colorCode : "#3b82f6";
                    return (
                        <span key={tagName} className="inline-flex items-center gap-1 px-2 py-1 text-on-primary text-xs font-bold rounded-md" style={{ backgroundColor: bgColor }}>
                            {tagName}
                            <button 
                                type="button" 
                                onClick={() => toggleTag(tagName)}
                                className="hover:text-error transition-colors ml-1"
                            >
                                ×
                            </button>
                        </span>
                    );
                })}
            </div>
            
            <button 
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center px-3 py-2 bg-surface-container-highest border-none rounded-md text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
                <span>Seleccionar etiquetas...</span>
                <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-surface-container-highest border border-surface-container-high rounded-md shadow-lg max-h-48 overflow-y-auto custom-scrollbar">
                    {availableTags.length === 0 && (
                        <div className="p-3 text-sm text-on-surface-variant text-center">No hay etiquetas creadas.</div>
                    )}
                    {availableTags.map((tag: any) => (
                        <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleTag(tag.name)}
                            className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-variant/50 flex justify-between items-center"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.colorCode }}></div>
                                {tag.name}
                            </div>
                            {selectedTags.includes(tag.name) && <span className="material-symbols-outlined text-primary text-sm">check</span>}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
