import type { PostSummary } from "./client";

const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];
export const isInstructor = (user?: { role?: string } | null) =>
  !!user && INSTRUCTOR_ROLES.includes(user.role ?? "");

export const stripHtml = (html: string) =>
  html
    .replace(/<\/(p|div|li|h[1-6]|br)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{2,}/g, "\n")
    .trim();

export function filterPosts(
  posts: PostSummary[],
  folderId: string | null,
  search: string,
) {
  const q = search.trim().toLowerCase();
  return posts.filter((p) => {
    if (folderId && !p.folders.includes(folderId)) return false;
    if (!q) return true;
    return (
      p.summary.toLowerCase().includes(q) ||
      stripHtml(p.details).toLowerCase().includes(q)
    );
  });
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
const mondayOf = (d: Date) => addDays(startOfDay(d), -((d.getDay() + 6) % 7));
const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

// Posts must already be sorted newest first; groups come out in that order:
// Today, Yesterday, This Week, Last Week, then older weeks "M/D - M/D".
export function groupPostsByDate(posts: PostSummary[], now = new Date()) {
  const today = startOfDay(now);
  const yesterday = addDays(today, -1);
  const thisWeek = mondayOf(today);
  const lastWeek = addDays(thisWeek, -7);
  const groups: { label: string; posts: PostSummary[] }[] = [];
  const index = new Map<string, number>();
  for (const post of posts) {
    const day = startOfDay(new Date(post.createdAt));
    const monday = mondayOf(day);
    let label: string;
    if (day.getTime() === today.getTime()) label = "Today";
    else if (day.getTime() === yesterday.getTime()) label = "Yesterday";
    else if (monday.getTime() === thisWeek.getTime()) label = "This Week";
    else if (monday.getTime() === lastWeek.getTime()) label = "Last Week";
    else label = `${md(monday)} - ${md(addDays(monday, 6))}`;
    if (!index.has(label)) {
      index.set(label, groups.length);
      groups.push({ label, posts: [] });
    }
    groups[index.get(label)!].posts.push(post);
  }
  return groups;
}

export function formatPostTime(iso: string, now = new Date()) {
  const d = new Date(iso);
  const sameDay = startOfDay(d).getTime() === startOfDay(now).getTime();
  const yesterday = startOfDay(d).getTime() === addDays(startOfDay(now), -1).getTime();
  if (sameDay || yesterday)
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { weekday: "short", month: "numeric", day: "numeric" });
}

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
