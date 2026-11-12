import { memo, useEffect, useRef, useState } from "react";
import { ArrowRight, Plus, X } from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getUnitPresets, LOCATION_PRESETS } from "@/data/tagPresets";
import { newId } from "@/lib/id";
import { cn } from "@/lib/utils";
import type { BuildStep, BuildTag } from "@/types/buildOrder";

type Props = {
  step: BuildStep;
  civId: string;
  onUpdate: (tags: BuildTag[]) => void;
};

const PILL_BASE =
  "inline-flex items-center gap-1.5 rounded-full border border-tag/40 bg-tag/10 px-2 py-1 text-sm text-tag";

function StepTagsImpl({ step, civId, onUpdate }: Props) {
  const tags = step.tags ?? [];
  const [autoFocusId, setAutoFocusId] = useState<string | null>(null);

  const update = (i: number, patch: Partial<BuildTag>) => {
    const next = tags.slice();
    next[i] = { ...next[i], ...patch };
    onUpdate(next);
  };

  const remove = (i: number) => {
    const next = tags.slice();
    next.splice(i, 1);
    onUpdate(next);
  };

  const add = () => {
    const fresh: BuildTag = { id: newId(), unit: "", location: "" };
    setAutoFocusId(fresh.id);
    onUpdate([...tags, fresh]);
  };

  const unitPresets = getUnitPresets(civId);

  return (
    <div className="mt-3">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <div key={tag.id} className={PILL_BASE}>
              <TagCombobox
                value={tag.unit}
                presets={unitPresets}
                placeholder="Unit…"
                ariaLabel="Unit"
                autoFocus={autoFocusId === tag.id}
                onCommit={(v) => update(i, { unit: v })}
              />
              <ArrowRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden />
              <TagCombobox
                value={tag.location}
                presets={LOCATION_PRESETS}
                placeholder="Location…"
                ariaLabel="Location"
                onCommit={(v) => update(i, { location: v })}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label="Delete tag"
                className="focus-ring ml-0.5 rounded p-1 text-tag/80 transition-colors hover:bg-tag/20 hover:text-tag"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={add}
        className="focus-ring mt-1.5 inline-flex items-center gap-1 rounded text-sm text-tag transition-colors hover:underline"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        Add tag
      </button>
    </div>
  );
}

export const StepTags = memo(StepTagsImpl);

type ComboboxProps = {
  value: string;
  presets: readonly string[];
  placeholder: string;
  ariaLabel: string;
  autoFocus?: boolean;
  onCommit: (next: string) => void;
};

function TagCombobox({
  value,
  presets,
  placeholder,
  ariaLabel,
  autoFocus = false,
  onCommit,
}: ComboboxProps) {
  const [open, setOpen] = useState(autoFocus);
  const [draft, setDraft] = useState(value);
  const didAutoOpen = useRef(false);

  useEffect(() => {
    if (autoFocus && !didAutoOpen.current) {
      didAutoOpen.current = true;
      setOpen(true);
    }
  }, [autoFocus]);

  useEffect(() => {
    if (!open) setDraft(value);
  }, [value, open]);

  const commit = (next: string) => {
    if (next !== value) onCommit(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={cn(
            "rounded px-1 text-sm outline-none transition-colors hover:bg-tag/15 focus-visible:ring-2 focus-visible:ring-ring",
            !value && "text-tag/80",
          )}
        >
          {value || placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-0" sideOffset={4}>
        <Command shouldFilter>
          <CommandInput
            value={draft}
            onValueChange={setDraft}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit(draft.trim());
              }
            }}
          />
          <CommandList>
            <CommandEmpty>
              {draft.trim() ? (
                <button
                  type="button"
                  onClick={() => commit(draft.trim())}
                  className="w-full rounded px-2 py-1 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  Use &quot;{draft.trim()}&quot;
                </button>
              ) : (
                <span className="text-sm text-muted-foreground">No suggestions.</span>
              )}
            </CommandEmpty>
            <CommandGroup>
              {presets.map((p) => (
                <CommandItem key={p} value={p} onSelect={() => commit(p)}>
                  {p}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
