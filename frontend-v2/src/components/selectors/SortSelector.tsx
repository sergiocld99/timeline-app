"use client";

import { ArrowUpDown } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SortSelectorOption<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: Array<SortSelectorOption<T>>;
  triggerClassName?: string;
};

const SortSelector = <T extends string,>({ value, onValueChange, options, triggerClassName }: Props<T>) => {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
      <ArrowUpDown className="h-4 w-4" />
      <Select value={value} onValueChange={(v) => onValueChange(v as T)}>
        <SelectTrigger className={cn("bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white", triggerClassName)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
};

export default SortSelector;
