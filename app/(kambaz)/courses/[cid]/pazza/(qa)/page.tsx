"use client";

import { useParams } from "next/navigation";
import ClassAtAGlance from "../components/ClassAtAGlance";

export default function PazzaHome() {
  const { cid } = useParams();
  return <ClassAtAGlance cid={typeof cid === "string" ? cid : ""} />;
}
