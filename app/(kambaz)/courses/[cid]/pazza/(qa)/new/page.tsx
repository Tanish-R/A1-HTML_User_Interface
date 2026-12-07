"use client";

import { useParams, useRouter } from "next/navigation";
import NewPostForm from "../../components/NewPostForm";
import * as client from "../../client";
import { refreshPosts } from "../../pazzaStore";

export default function NewPostPage() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  return (
    <NewPostForm
      cid={courseId}
      onCancel={() => router.push(`/courses/${courseId}/pazza`)}
      onSubmit={async (input) => {
        const post = await client.createPost(courseId, input);
        await refreshPosts(courseId);
        router.push(`/courses/${courseId}/pazza/post/${post._id}`);
      }}
    />
  );
}
