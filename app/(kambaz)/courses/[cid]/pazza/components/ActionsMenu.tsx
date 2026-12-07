"use client";

import { useEffect, useRef, useState } from "react";

export default function ActionsMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block text-sm">
      <button
        type="button"
        className="rounded border border-neutral-300 bg-white px-2 py-0.5 hover:bg-neutral-100"
        onClick={() => setOpen(!open)}
      >
        Actions ▾
      </button>
      {open ? (
        <div className="absolute right-0 z-20 mt-1 w-28 rounded border border-neutral-300 bg-white shadow">
          <button
            type="button"
            className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
            onClick={() => { setOpen(false); onEdit(); }}
          >
            Edit
          </button>
          <button
            type="button"
            className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-neutral-100"
            onClick={() => { setOpen(false); onDelete(); }}
          >
            Delete
          </button>
        </div>
      ) : null}
    </div>
  );
}
