"use client";

import { create } from "zustand";
import * as client from "./client";
import type { Folder, PostSummary, RosterUser, Stats } from "./client";

type PazzaStore = {
  cid: string;
  loaded: boolean;
  folders: Folder[];
  posts: PostSummary[];
  roster: RosterUser[];
  stats: Stats | null;
  sidebarOpen: boolean;
  selectedFolderId: string | null;
  search: string;
  patch: (p: Partial<PazzaStore>) => void;
  reset: (cid: string) => void;
};

const initial = {
  loaded: false,
  folders: [] as Folder[],
  posts: [] as PostSummary[],
  roster: [] as RosterUser[],
  stats: null as Stats | null,
  sidebarOpen: true,
  selectedFolderId: null as string | null,
  search: "",
};

export const usePazzaStore = create<PazzaStore>((set) => ({
  cid: "",
  ...initial,
  patch: (p) => set(p),
  reset: (cid) => set({ cid, ...initial }),
}));

// Each course is its own Pazza instance: reload everything on course change.
export async function loadPazza(cid: string) {
  const { patch } = usePazzaStore.getState();
  const [folders, posts, roster, stats] = await Promise.all([
    client.listFolders(cid),
    client.listPosts(cid),
    client.getRoster(cid),
    client.getStats(cid),
  ]);
  if (usePazzaStore.getState().cid !== cid) return; // course changed meanwhile
  patch({ folders, posts, roster, stats, loaded: true });
}

// Refresh the post list + Class at a Glance numbers after any mutation.
export async function refreshPosts(cid: string) {
  const [posts, stats] = await Promise.all([client.listPosts(cid), client.getStats(cid)]);
  if (usePazzaStore.getState().cid !== cid) return;
  usePazzaStore.getState().patch({ posts, stats });
}
