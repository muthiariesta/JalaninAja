"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "@/components/ui/icons";
import StatusIcon from "@/components/ui/StatusIcon";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";

export type Option<T extends string> = { value: T; label: string; hint?: string; tone?: Tone };
type Props<T extends string> = { label: string; hideLabel?: boolean; value: T; onChange: (value: T) => void; options: Array<Option<T>>; placeholder?: string; className?: string };

/** Pilihan tunggal. Daftarnya memakai popover bawaan browser, jadi tidak terpotong kartu dan tertutup sendiri saat klik di luar. */
export default function Select<T extends string>({ label, hideLabel, value, onChange, options, placeholder = "Pilih", className }: Props<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.find((option) => option.value === value);

  const place = () => {
    const box = trigger.current?.getBoundingClientRect();
    if (!box || !list.current) return;
    const below = window.innerHeight - box.bottom - 16;
    const above = box.top - 16;
    const up = below < Math.min(list.current.scrollHeight, 220) && above > below;
    Object.assign(list.current.style, { left: `${box.left}px`, minWidth: `${box.width}px`, maxHeight: `${Math.min(320, up ? above : below)}px`, top: up ? "auto" : `${box.bottom + 6}px`, bottom: up ? `${window.innerHeight - box.top + 6}px` : "auto" });
  };
  const show = () => {
    setActive(Math.max(0, options.findIndex((option) => option.value === value)));
    list.current?.showPopover();
    place();
  };
  const hide = () => list.current?.hidePopover();
  const choose = (index: number) => { const option = options[index]; if (option) onChange(option.value); hide(); trigger.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => { if (!(event.target instanceof Node && list.current?.contains(event.target))) list.current?.hidePopover(); };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => { window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); };
  }, [open]);
  useEffect(() => { if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [open, active]);

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) { event.preventDefault(); show(); }
      return;
    }
    const move: Record<string, number> = { ArrowDown: Math.min(active + 1, options.length - 1), ArrowUp: Math.max(active - 1, 0), Home: 0, End: options.length - 1 };
    if (key in move) { event.preventDefault(); setActive(move[key]); }
    else if (key === "Enter" || key === " ") { event.preventDefault(); choose(active); }
    else if (key === "Tab" || key === "Escape") { if (key === "Escape") event.preventDefault(); hide(); }
    else if (key.length === 1) {
      const fresh = event.timeStamp - typed.current.at > 700;
      typed.current = { text: (fresh ? "" : typed.current.text) + key.toLowerCase(), at: event.timeStamp };
      const found = options.findIndex((option) => option.label.toLowerCase().startsWith(typed.current.text));
      if (found >= 0) setActive(found);
    }
  };

  return (
    <div className={cn("min-w-0", className)}>
      <span id={`${id}-label`} className={hideLabel ? "sr-only" : "mb-1.5 block text-sm font-semibold"}>{label}</span>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        popoverTarget={`${id}-list`}
        onClick={(event) => { event.preventDefault(); if (open) hide(); else show(); }}
        onKeyDown={onKeyDown}
        className={cn("control flex items-center gap-2 text-left hover:border-[#a9c4ea]", open && "border-brand shadow-[0_0_0_4px_var(--color-brand-soft)]")}
      >
        <StatusIcon tone={selected?.tone} />
        <span id={`${id}-value`} className={cn("min-w-0 flex-1 truncate", !selected && "text-ink-3")}>{selected?.label || placeholder}</span>
        <ChevronDown size={18} className={cn("shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        popover="auto"
        onToggle={(event) => setOpen(event.newState === "open")}
        className="select-list fixed m-0 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-[1.35rem] bg-surface p-1.5 text-[0.9375rem] text-ink shadow-pop"
      >
        {options.map((option, index) => {
          const chosen = option.value === value;
          return (
            <li
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={chosen}
              onMouseMove={() => { if (active !== index) setActive(index); }}
              onClick={() => choose(index)}
              className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2", active === index && "bg-brand-soft", chosen && "font-semibold")}
            >
              <StatusIcon tone={option.tone} />
              <span className="min-w-0 flex-1"><span className="block truncate">{option.label}</span>{option.hint ? <span className="block text-xs font-normal text-ink-2">{option.hint}</span> : null}</span>
              <Check size={16} className={cn("shrink-0 text-brand", !chosen && "invisible")} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
