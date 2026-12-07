"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import PazzaNavBar from "./components/PazzaNavBar";
import { useAccountContext } from "../../../account/AccountContext";
import { useCoursesStore } from "../../../store/coursesStore";
import * as coursesClient from "../../client";
import { loadPazza, usePazzaStore } from "./pazzaStore";
import { errorMessage } from "./client";

export default function PazzaLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const { currentUser } = useAccountContext();
  const courses = useCoursesStore((s) => s.courses);
  const setCourses = useCoursesStore((s) => s.setCourses);
  const loaded = usePazzaStore((s) => s.loaded);
  const [failure, setFailure] = useState<{ cid: string; msg: string } | null>(null);
  const error = failure?.cid === courseId ? failure.msg : "";
  const course = courses.find((c) => c._id === courseId);

  // Deep links skip the Dashboard, so make sure the course is in the store.
  useEffect(() => {
    if (currentUser && courses.length === 0) {
      coursesClient.findMyCourses().then(setCourses).catch(() => {});
    }
  }, [currentUser, courses.length, setCourses]);

  useEffect(() => {
    if (!courseId || !currentUser) return;
    usePazzaStore.getState().reset(courseId);
    loadPazza(courseId).catch((e) =>
      setFailure({ cid: courseId, msg: errorMessage(e, "Unable to load Pazza") }),
    );
  }, [courseId, currentUser]);

  if (!currentUser) {
    return <div className="p-4">Please sign in to use Pazza.</div>;
  }
  return (
    <div id="wd-pazza" className="min-h-[70vh] border border-neutral-300">
      <PazzaNavBar cid={courseId} courseNumber={course?.number ?? ""} />
      {error ? (
        <div className="p-4 text-red-600">{error}</div>
      ) : loaded ? (
        children
      ) : (
        <div className="p-4 text-neutral-500">Loading Pazza…</div>
      )}
    </div>
  );
}
