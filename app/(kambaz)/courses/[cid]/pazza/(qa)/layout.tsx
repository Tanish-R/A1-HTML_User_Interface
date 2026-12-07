"use client";

import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import FolderFilters from "../components/FolderFilters";
import PostListSidebar from "../components/PostListSidebar";

export default function QaLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  return (
    <>
      <FolderFilters />
      <div className="flex items-start">
        <PostListSidebar cid={courseId} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
