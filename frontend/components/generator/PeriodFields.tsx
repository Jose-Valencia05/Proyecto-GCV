import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MONTHS, currentCvMonth, type CvPeriod } from "@/lib/cv-fields";
import { useState, type ReactNode } from "react";

const unset = "__unset__";
function YearField({ label, value = "", onChange }: {
    label: string;
    value?: string;
    onChange: (year: string) => void;
}) {
    const [error, setError] = useState(false);
    const currentYear = currentCvMonth().slice(0, 4);
    return (
        <div>
            <input type="text" inputMode="numeric" maxLength={4} aria-label={label}
                aria-invalid={error} placeholder="Año" defaultValue={value}
                onChange={() => setError(false)}
                onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                onBlur={(event) => {
                    const year = event.target.value.trim();
                    if (year && (!/^\d{4}$/.test(year) || year === "0000" || year > currentYear)) {
                        setError(true);
                        return;
                    }
                    onChange(year);
                }}
                className="min-h-10 w-full rounded-md bg-surface-container-highest px-2 text-sm focus-visible:ring-1 focus-visible:ring-primary" />
            {error && <p role="alert" className="mt-1 text-xs text-error">Escribe un año válido hasta {currentYear}.</p>}
        </div>
    );
}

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
    const [currentYear, currentMonth] = currentCvMonth().split("-");
    const monthsFor = (year?: string) => year === currentYear ? MONTHS.slice(0, Number(currentMonth)) : MONTHS;
    const future = (year?: string, month?: string) => year && (
        year > currentYear || (year === currentYear && !!month && MONTHS.indexOf(month) >= Number(currentMonth))
    );
    const invalid = !hideEnd && startYear && endYear && (
        endYear < startYear || (endYear === startYear && startMonth && endMonth
            && MONTHS.indexOf(endMonth) < MONTHS.indexOf(startMonth))
    );

    return (
        <div className="space-y-3">
            <fieldset className="min-w-0 space-y-2">
                <legend className="text-xs uppercase text-on-surface-variant">Fecha de inicio</legend>
                <div className="grid grid-cols-2 gap-2">
                    <DateSelect label="Mes de inicio" placeholder="Mes" value={startMonth} options={monthsFor(startYear)}
                        onChange={(value) => onChange({ startMonth: value })} />
                    <YearField key={startYear} label="Año de inicio" value={startYear}
                        onChange={(value) => onChange({ startYear: value })} />
                </div>
            </fieldset>
            {!hideEnd && <fieldset className="min-w-0 space-y-2">
                <legend className="text-xs uppercase text-on-surface-variant">Fecha de fin</legend>
                <div className="grid grid-cols-2 gap-2">
                    <DateSelect label="Mes de fin" placeholder="Mes" value={endMonth} options={monthsFor(endYear)}
                        onChange={(value) => onChange({ endMonth: value })} />
                    <YearField key={endYear} label="Año de fin" value={endYear}
                        onChange={(value) => onChange({ endYear: value })} />
                </div>
            </fieldset>}
            {children}
            {invalid && <p className="text-xs font-bold text-error">La fecha de fin no puede ser anterior a la de inicio.</p>}
            {(future(startYear, startMonth) || (!hideEnd && future(endYear, endMonth))) && (
                <p role="alert" className="text-xs font-bold text-error">La fecha debe ser de este mes o anterior.</p>
            )}
        </div>
    );
}
