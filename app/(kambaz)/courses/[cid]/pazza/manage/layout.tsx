"use client";

import { useEffect, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import ManageClassTabs from "../components/ManageClassTabs";
import { useAccountContext } from "../../../../account/AccountContext";
import { isInstructor } from "../utils";

// Only instructors may see the Manage Class screens; the server enforces it too.
export default function ManageLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const allowed = isInstructor(currentUser);

  useEffect(() => {
    if (!allowed) router.replace(`/courses/${courseId}/pazza`);
  }, [allowed, courseId, router]);

  if (!allowed) return null;
  return (
    <>
      <ManageClassTabs cid={courseId} />
      {children}
    </>
  );
}
