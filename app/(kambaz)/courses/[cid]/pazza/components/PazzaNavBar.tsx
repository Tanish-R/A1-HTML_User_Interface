"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import { isInstructor } from "../utils";

export default function PazzaNavBar({ cid, courseNumber }: { cid: string; courseNumber: string }) {
  const pathname = usePathname() ?? "";
  const { currentUser } = useAccountContext();
  const base = `/courses/${cid}/pazza`;
  const onManage = pathname.startsWith(`${base}/manage`);
  const tab = (active: boolean) =>
    `px-3 py-2 font-semibold text-white no-underline ${active ? "bg-[#2a537f] border-b-4 border-white" : "opacity-80 hover:opacity-100"}`;

  return (
    <div id="wd-pazza-nav" className="sticky top-0 z-30 flex items-center gap-4 bg-[#3a6b9b] px-4 text-white">
      <Link href={base} className="mr-6 text-2xl font-light text-white no-underline">pazza</Link>
      <span className="font-semibold">{courseNumber}</span>
      <Link href={base} id="wd-pazza-qa-tab" className={tab(!onManage)}>Q &amp; A</Link>
      {isInstructor(currentUser) ? (
        <Link href={`${base}/manage`} id="wd-pazza-manage-tab" className={tab(onManage)}>
          Manage Class
        </Link>
      ) : null}
      <span id="wd-pazza-user" className="ml-auto font-semibold">
        {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ""}
      </span>
    </div>
  );
}
