"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  "General Settings", "Customize Q&A", "Manage Folders", "Manage Enrollment",
  "Create Groups", "Customize Course Page", "Pazza Network Settings",
];

export default function ManageClassTabs({ cid }: { cid: string }) {
  const pathname = usePathname() ?? "";
  const foldersHref = `/courses/${cid}/pazza/manage/folders`;
  return (
    <nav id="wd-pazza-manage-tabs" className="flex flex-wrap justify-center gap-1 border-b border-neutral-300 bg-neutral-50 px-2 text-sm">
      {TABS.map((t) =>
        t === "Manage Folders" ? (
          <Link key={t} href={foldersHref} id="wd-pazza-manage-folders-tab"
            className={`px-3 py-2 no-underline ${pathname.startsWith(foldersHref) ? "border-b-2 border-[#3a6b9b] font-bold text-[#3a6b9b]" : "text-[#3a6b9b]"}`}>
            {t}
          </Link>
        ) : (
          <span key={t} title="Not implemented" className="cursor-not-allowed px-3 py-2 text-neutral-400">{t}</span>
        ),
      )}
    </nav>
  );
}
