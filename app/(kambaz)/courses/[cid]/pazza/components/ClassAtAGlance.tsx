"use client";

import Link from "next/link";
import { usePazzaStore } from "../pazzaStore";

export default function ClassAtAGlance({ cid }: { cid: string }) {
  const stats = usePazzaStore((s) => s.stats);
  if (!stats) return null;
  const flag = (n: number, none: string, some: string) => (
    <div className="flex items-center gap-2">
      <span className={`flex h-5 w-5 items-center justify-center rounded text-xs text-white ${n === 0 ? "bg-green-600" : "bg-red-600"}`}>
        {n === 0 ? "✓" : "!"}
      </span>
      <span className="font-bold">{n === 0 ? none : `${n} ${some}`}</span>
    </div>
  );
  return (
    <div id="wd-pazza-glance" className="p-4">
      <div className="flex items-baseline justify-between border-b border-neutral-300 pb-2">
        <h3 className="text-2xl font-bold text-neutral-600">Class at a Glance</h3>
        <Link href={`/courses/${cid}/pazza`} className="text-sm text-blue-600">Reload</Link>
      </div>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          {flag(stats.unreadPosts, "no unread posts", "unread posts")}
          {flag(stats.unansweredQuestions, "no unanswered questions", "unanswered questions")}
        </div>
        <dl className="space-y-1 text-sm">
          {[
            ["total posts", stats.totalPosts],
            ["instructors' responses", stats.instructorResponses],
            ["students' responses", stats.studentResponses],
            ["students enrolled", stats.studentsEnrolled],
          ].map(([label, n]) => (
            <div key={label} className="flex gap-3">
              <dt className="w-10 text-right font-bold">{n}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
