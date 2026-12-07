"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePazzaStore } from "../pazzaStore";
import { filterPosts, formatPostTime, groupPostsByDate, stripHtml } from "../utils";
import RoleBadge from "./RoleBadge";

export default function PostListSidebar({ cid }: { cid: string }) {
  const { postId } = useParams();
  const posts = usePazzaStore((s) => s.posts);
  const sidebarOpen = usePazzaStore((s) => s.sidebarOpen);
  const selectedFolderId = usePazzaStore((s) => s.selectedFolderId);
  const search = usePazzaStore((s) => s.search);
  const patch = usePazzaStore((s) => s.patch);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});

  const groups = useMemo(
    () => groupPostsByDate(filterPosts(posts, selectedFolderId, search)),
    [posts, selectedFolderId, search],
  );

  return (
    <aside
      id="wd-pazza-sidebar"
      className={`shrink-0 border-r border-neutral-300 ${sidebarOpen ? "w-80" : "w-9"}`}
    >
      <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-2 py-1">
        <button
          type="button"
          id="wd-pazza-toggle-sidebar"
          title={sidebarOpen ? "Hide list of posts" : "Show list of posts"}
          className="px-1 text-lg text-neutral-600 hover:text-black"
          onClick={() => patch({ sidebarOpen: !sidebarOpen })}
        >
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </div>
      {sidebarOpen ? (
        <>
          <div className="flex items-center gap-2 p-2">
            <Link
              href={`/courses/${cid}/pazza/new`}
              id="wd-pazza-new-post"
              className="whitespace-nowrap rounded bg-[#3a6b9b] px-3 py-1.5 text-sm font-semibold text-white no-underline"
            >
              New Post
            </Link>
            <input
              id="wd-pazza-search"
              type="search"
              placeholder="Search or add a post..."
              className="min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
              value={search}
              onChange={(e) => patch({ search: e.target.value })}
            />
          </div>
          <div className="max-h-[calc(100vh-220px)] overflow-y-auto">
            {groups.length === 0 ? (
              <div className="p-3 text-sm text-neutral-500">No posts to show.</div>
            ) : null}
            {groups.map((g) => {
              const closed = closedGroups[g.label];
              return (
                <div key={g.label}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 bg-neutral-200 px-2 py-1 text-left text-xs font-bold uppercase text-neutral-600"
                    onClick={() => setClosedGroups({ ...closedGroups, [g.label]: !closed })}
                  >
                    <span>{closed ? "▸" : "▾"}</span> {g.label}
                  </button>
                  {closed
                    ? null
                    : g.posts.map((p) => {
                        const selected = postId === p._id;
                        return (
                          <Link
                            key={p._id}
                            href={`/courses/${cid}/pazza/post/${p._id}`}
                            className={`block border-b border-neutral-200 px-2 py-2 text-sm text-black no-underline ${
                              selected ? "bg-yellow-100" : "hover:bg-neutral-50"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1">
                                {p.unread ? (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" title="Unread" />
                                ) : null}
                                <RoleBadge role={p.authorRole} />
                                <span className="truncate font-bold">{p.summary}</span>
                              </div>
                              <span className="shrink-0 text-xs text-neutral-500">
                                {formatPostTime(p.createdAt)}
                              </span>
                            </div>
                            <div className="mt-0.5 line-clamp-4 whitespace-pre-line text-xs text-neutral-600">
                              {stripHtml(p.details)}
                            </div>
                          </Link>
                        );
                      })}
                </div>
              );
            })}
          </div>
        </>
      ) : null}
    </aside>
  );
}
