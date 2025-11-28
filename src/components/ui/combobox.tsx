
"use client"

import * as React from "react"
import { ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { LucideIcon } from "@/components/ui/lucide-icon"

export interface Option {
  value: string;
  label: string;
  iconName?: string;
  customLabel?: React.ReactNode;
}

interface MultiSelectProps {
  options: Option[];
  selected: string[];
  onChange: (_selected: string[]) => void;
  className?: string;
  placeholder?: string;
  hideSearch?: boolean;
}

function MultiSelect({ options, selected, onChange, className, placeholder = "Select...", hideSearch }: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (value: string) => {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  };

  const handleUnselect = (value: string) => {
    onChange(selected.filter(s => s !== value));
  };

  const selectedOptions = selected.map(value => options.find(option => option.value === value)).filter(Boolean) as Option[];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between h-auto min-h-10", className)}
        >
          <div className="flex flex-wrap gap-1">
            {selectedOptions.length > 0 ? selectedOptions.map(option => (
              <Badge
                variant="secondary"
                key={option.value}
                className="mr-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnselect(option.value);
                }}
              >
                {option.label}
                <LucideIcon name="X" className="ml-1 h-3 w-3 cursor-pointer" />
              </Badge>
            )) : (
              <span className="text-muted-foreground font-normal">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          {!hideSearch && <CommandInput placeholder="Search..." />}
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => handleSelect(option.value)}
                >
                  <LucideIcon
                    name="Check"
                    className={cn(
                      "mr-2 h-4 w-4",
                      selected.includes(option.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.iconName && <LucideIcon name={option.iconName} className="mr-2 h-4 w-4 text-muted-foreground" />}
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

interface SingleSelectProps {
  options: Option[];
  value?: string;
  onChange: (_value: string) => void;
  placeholder?: string;
  className?: string;
  hideSearch?: boolean;
}

function SingleSelect({ options, value, onChange, placeholder = "Select...", className, hideSearch }: SingleSelectProps) {
  const [open, setOpen] = React.useState(false);
  const selectedOption = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          <div className="flex items-center gap-2">
            {selectedOption?.iconName && <LucideIcon name={selectedOption.iconName} className="h-4 w-4 text-muted-foreground" />}
            {selectedOption ? (selectedOption.customLabel || selectedOption.label) : <span className="text-muted-foreground font-normal">{placeholder}</span>}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          {!hideSearch && <CommandInput placeholder="Search..." />}
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <LucideIcon
                    name="Check"
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.iconName && <LucideIcon name={option.iconName} className="mr-2 h-4 w-4 text-muted-foreground" />}
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// --- Unified Combobox ---
type ComboboxProps = (
  | (SingleSelectProps & {
    isMulti?: false;
  })
  | (MultiSelectProps & {
    isMulti: true;
  })
) & { className?: string; hideSearch?: boolean };

const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
  ({ isMulti, ...props }, _ref) => {
    if (isMulti) {
      return <MultiSelect {...props as MultiSelectProps} />;
    } else {
      return <SingleSelect {...props as SingleSelectProps} />
    }
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
