"use client";

import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";

interface ReorderHandleProps {
  name: string;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

const STEP_CLASS =
  "flex h-5 w-7 cursor-pointer items-center justify-center text-[var(--som-gray)] transition-colors hover:text-[var(--som-ink)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--som-primary)] disabled:cursor-not-allowed disabled:opacity-30";

export function ReorderHandle({
  name,
  position,
  isFirst,
  isLast,
  disabled,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragEnd,
}: ReorderHandleProps) {
  return (
    <div className="flex items-center gap-1">
      <span
        draggable={!disabled}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        title="Glissez pour changer la position sur le site"
        aria-hidden
        className={`flex h-10 w-8 items-center justify-center text-[var(--som-gray)] ${
          disabled ? "cursor-not-allowed opacity-40" : "cursor-grab active:cursor-grabbing hover:text-[var(--som-ink)]"
        }`}
      >
        <GripVertical size={16} strokeWidth={1.5} />
      </span>
      <span className="w-7 text-center text-[13px] tabular-nums text-[var(--som-ink)]">{position}</span>
      <span className="flex flex-col">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disabled || isFirst}
          aria-label={`Monter ${name}`}
          className={STEP_CLASS}
        >
          <ChevronUp size={14} strokeWidth={1.5} aria-hidden />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={disabled || isLast}
          aria-label={`Descendre ${name}`}
          className={STEP_CLASS}
        >
          <ChevronDown size={14} strokeWidth={1.5} aria-hidden />
        </button>
      </span>
    </div>
  );
}
