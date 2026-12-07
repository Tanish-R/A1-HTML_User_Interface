"use client";

import { usePazzaStore } from "../pazzaStore";

export default function FolderFilters() {
  const folders = usePazzaStore((s) => s.folders);
  const selected = usePazzaStore((s) => s.selectedFolderId);
  const patch = usePazzaStore((s) => s.patch);

  return (
    <div id="wd-pazza-folder-filters" className="sticky top-[44px] z-20 flex flex-wrap items-center gap-1 border-b border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
      {folders.map((f) => {
        const active = selected === f._id;
        return (
          <button
            key={f._id}
            type="button"
            title={active ? "Click to clear filter" : `Show only ${f.name}`}
            onClick={() => patch({ selectedFolderId: active ? null : f._id })}
            className={`rounded px-2 py-0.5 ${
              active
                ? "bg-[#3a6b9b] font-bold text-white underline"
                : "text-[#3a6b9b] hover:bg-neutral-200"
            }`}
          >
            {f.name}
          </button>
        );
      })}
      {folders.length === 0 ? <span className="text-neutral-500">No folders</span> : null}
    </div>
  );
}
