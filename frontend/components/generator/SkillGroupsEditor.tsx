import { Trash2 } from "lucide-react";
import { getSkillGroups } from "@/lib/cv-fields";
import { useCvStore, type SkillGroup } from "@/store/useCvStore";
import TagSelector from "./TagSelector";

const inputStyle = "w-full rounded-md border-none bg-surface-container-highest px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary";

export function SkillGroupsEditor() {
    const profile = useCvStore((state) => state.data);
    const updateSkillGroups = useCvStore((state) => state.updateSkillGroups);
    const groups = getSkillGroups(profile);

    function updateGroup(id: string, fields: Partial<SkillGroup>) {
        updateSkillGroups(groups.map((group) => group.id === id ? { ...group, ...fields } : group));
    }

    return (
        <div className="space-y-4 p-4">
            <p className="text-sm text-on-surface-variant">Usa un título propio, como Stack o Materias, o déjalo vacío para mostrar solo las habilidades.</p>
            {groups.map((group, index) => (
                <div key={group.id} className="space-y-3 rounded-md border-l-2 border-primary bg-surface-container p-3">
                    <div className="flex items-start gap-2">
                        <label className="min-w-0 flex-1 space-y-1 text-xs text-on-surface-variant">
                            Título del grupo (opcional)
                            <input value={group.title ?? ""} className={inputStyle}
                                onChange={(event) => updateGroup(group.id, { title: event.target.value })} />
                        </label>
                        <button type="button" aria-label={`Eliminar grupo de habilidades ${index + 1}`}
                            className="mt-4 rounded-md p-2 text-on-surface-variant hover:text-error"
                            onClick={() => updateSkillGroups(groups.filter(({ id }) => id !== group.id))}>
                            <Trash2 size={16} aria-hidden="true" />
                        </button>
                    </div>
                    <label className="block space-y-1 text-xs text-on-surface-variant">
                        Habilidades
                        <textarea rows={2} value={group.content ?? ""} className={inputStyle}
                            onChange={(event) => updateGroup(group.id, { content: event.target.value })} />
                    </label>
                    <TagSelector label="Etiquetas del grupo" selectedTags={group.tags ?? []}
                        onChange={(tags) => updateGroup(group.id, { tags })} />
                </div>
            ))}
            <button type="button" className="w-full rounded-md bg-surface-container-highest py-2 text-sm font-bold hover:bg-primary hover:text-on-primary"
                onClick={() => updateSkillGroups([...groups, { id: crypto.randomUUID(), title: "", content: "" }])}>
                Agregar grupo
            </button>
        </div>
    );
}
