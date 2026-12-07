import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MONTHS, type CvPeriod } from "@/lib/cv-fields";
import type { ReactNode } from "react";

const unset = "__unset__";
const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear + 6 - 1920 }, (_, index) => String(currentYear + 5 - index));

function DateSelect({ label, placeholder, value = "", options, onChange }: {
    label: string;
    placeholder: string;
    value?: string;
    options: string[];
    onChange: (value: string) => void;
}) {
    const choices = value && !options.includes(value) ? [value, ...options] : options;
    return (
        <Select value={value} onValueChange={(choice) => onChange(choice === unset ? "" : choice)}>
            <SelectTrigger aria-label={label} className="min-w-0 border-none bg-surface-container-highest px-2">
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {value && <SelectItem value={unset}>Sin especificar</SelectItem>}
                {choices.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
            </SelectContent>
        </Select>
    );
}

export function PeriodFields({ period, hideEnd, onChange, children }: {
    period: CvPeriod;
    hideEnd: boolean;
    onChange: (period: Partial<CvPeriod>) => void;
    children?: ReactNode;
}) {
    const { startMonth, startYear, endMonth, endYear } = period;
    const invalid = !hideEnd && startYear && endYear && (
        endYear < startYear || (endYear === startYear && startMonth && endMonth
            && MONTHS.indexOf(endMonth) < MONTHS.indexOf(startMonth))
    );

    return (
        <div className="space-y-3">
            <fieldset className="min-w-0 space-y-2">
                <legend className="text-xs uppercase text-on-surface-variant">Fecha de inicio</legend>
                <div className="grid grid-cols-2 gap-2">
                    <DateSelect label="Mes de inicio" placeholder="Mes" value={startMonth} options={MONTHS}
                        onChange={(value) => onChange({ startMonth: value })} />
                    <DateSelect label="Año de inicio" placeholder="Año" value={startYear} options={years}
                        onChange={(value) => onChange({ startYear: value })} />
                </div>
            </fieldset>
            {!hideEnd && <fieldset className="min-w-0 space-y-2">
                <legend className="text-xs uppercase text-on-surface-variant">Fecha de fin</legend>
                <div className="grid grid-cols-2 gap-2">
                    <DateSelect label="Mes de fin" placeholder="Mes" value={endMonth} options={MONTHS}
                        onChange={(value) => onChange({ endMonth: value })} />
                    <DateSelect label="Año de fin" placeholder="Año" value={endYear} options={years}
                        onChange={(value) => onChange({ endYear: value })} />
                </div>
            </fieldset>}
            {children}
            {invalid && <p className="text-xs font-bold text-error">La fecha de fin no puede ser anterior a la de inicio.</p>}
        </div>
    );
}
