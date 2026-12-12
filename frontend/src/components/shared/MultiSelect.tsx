"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/utils";

export interface MultiSelectOption {
    value: string;
    label: string;
}

interface MultiSelectProps {
    options: MultiSelectOption[];
    selected: string[];
    onChange: (selected: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function MultiSelect({ options, selected, onChange, placeholder = "Choisir…", disabled }: MultiSelectProps) {
    const toggle = (value: string) => {
        onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
    };

    const selectedOptions = selected
        .map((value) => options.find((option) => option.value === value))
        .filter((option): option is MultiSelectOption => !!option);

    return (
        <Popover>
            <PopoverAnchor asChild>
                <div
                    className={cn(
                        "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm focus-within:ring-1 focus-within:ring-ring",
                        disabled && "cursor-not-allowed opacity-50"
                    )}
                >
                    {selectedOptions.map((option) => (
                        <Badge key={option.value} variant="secondary" className="gap-1 pr-1 font-normal">
                            {option.label}
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => toggle(option.value)}
                                aria-label={`Retirer ${option.label}`}
                                className="rounded-sm opacity-60 hover:opacity-100 focus:outline-none focus:ring-1 focus:ring-ring disabled:pointer-events-none"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                    <PopoverTrigger asChild disabled={disabled}>
                        <button
                            type="button"
                            className="flex min-w-[2rem] flex-1 items-center justify-between gap-2 self-stretch text-left focus:outline-none disabled:cursor-not-allowed"
                        >
                            <span className="text-muted-foreground">{selectedOptions.length === 0 ? placeholder : ""}</span>
                            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                        </button>
                    </PopoverTrigger>
                </div>
            </PopoverAnchor>
            <PopoverContent align="start" className="w-[--radix-popover-trigger-width] p-1">
                <ul role="listbox" aria-multiselectable="true">
                    {options.map((option) => {
                        const isSelected = selected.includes(option.value);
                        return (
                            <li key={option.value} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    onClick={() => toggle(option.value)}
                                    className={cn(
                                        "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
                                        isSelected && "font-medium"
                                    )}
                                >
                                    <Check className={cn("h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                                    {option.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </PopoverContent>
        </Popover>
    );
}
