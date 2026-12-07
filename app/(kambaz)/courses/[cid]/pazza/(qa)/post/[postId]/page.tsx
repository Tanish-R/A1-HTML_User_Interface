"use client";

import { useParams } from "next/navigation";
import PostView from "../../../components/PostView";

export default function PostPage() {
  const { cid, postId } = useParams();
  if (typeof cid !== "string" || typeof postId !== "string") return null;
  return <PostView key={postId} cid={cid} postId={postId} />;
}
