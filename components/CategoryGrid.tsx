"use client";

import { CATEGORIES } from "@/lib/categories";

interface CategoryGridProps {
  active: string | null;
  onSelect: (segment: string | null) => void;
}

export function CategoryGrid({ active, onSelect }: CategoryGridProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-7 md:gap-3">
      {CATEGORIES.map((c) => {
        const Icon = c.icon;
        const isActive = active === c.segment;
        return (
          <button
            key={c.segment}
            onClick={() => onSelect(isActive ? null : c.segment)}
            className="flex flex-col items-center gap-1.5 shrink-0 w-16 md:w-auto group"
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-transform group-hover:-translate-y-0.5 ${c.bg} ${
                isActive ? "ring-2 ring-offset-2 ring-offset-cream ring-ink" : ""
              }`}
            >
              <Icon size={20} />
            </div>
            <span
              className={`text-[11px] font-semibold text-center leading-tight ${
                isActive ? "text-ink" : "text-black/55"
              }`}
            >
              {c.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
