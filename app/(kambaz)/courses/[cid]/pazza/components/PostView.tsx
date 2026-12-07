"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../client";
import type { Answer, Followup, PostSummary } from "../client";
import { usePazzaStore, refreshPosts } from "../pazzaStore";
import { useAccountContext } from "../../../../account/AccountContext";
import { formatDateTime, isInstructor } from "../utils";
import HtmlContent from "./HtmlContent";
import ActionsMenu from "./ActionsMenu";
import RoleBadge from "./RoleBadge";
import NewPostForm from "./NewPostForm";
import AnswersSection from "./AnswersSection";
import FollowupSection from "./FollowupSection";

export default function PostView({ cid, postId }: { cid: string; postId: string }) {
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const folders = usePazzaStore((s) => s.folders);
  const [post, setPost] = useState<PostSummary | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await client.getPost(postId); // also records the view
        const [a, f] = await Promise.all([client.listAnswers(postId), client.listFollowups(postId)]);
        if (cancelled) return;
        setPost(p);
        setAnswers(a);
        setFollowups(f);
        refreshPosts(cid); // clears unread dot + updates counts
      } catch {
        if (!cancelled) setError("This post doesn't exist or you don't have access to it.");
      }
    })();
    return () => { cancelled = true; };
  }, [cid, postId]);

  const reloadReplies = useCallback(async () => {
    const [a, f] = await Promise.all([client.listAnswers(postId), client.listFollowups(postId)]);
    setAnswers(a);
    setFollowups(f);
    refreshPosts(cid);
  }, [cid, postId]);

  if (error) return <div className="p-4 text-red-600">{error}</div>;
  if (!post || !currentUser) return <div className="p-4 text-neutral-500">Loading post…</div>;

  const user = { _id: currentUser._id, role: currentUser.role };
  const canEdit = isInstructor(user) || post.author === user._id;
  const edited = new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 1500;

  if (editing) {
    return (
      <NewPostForm
        cid={cid}
        initial={post}
        onCancel={() => setEditing(false)}
        onSubmit={async (input) => {
          const updated = await client.updatePost(post._id, input);
          setPost(updated);
          setEditing(false);
          refreshPosts(cid);
        }}
      />
    );
  }

  const remove = async () => {
    if (!window.confirm("Delete this post and all its answers and discussions?")) return;
    await client.deletePost(post._id);
    await refreshPosts(cid);
    router.push(`/courses/${cid}/pazza`);
  };

  return (
    <div id="wd-pazza-post">
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-semibold uppercase text-neutral-600">{post.type}</span>
          <div className="flex items-center gap-2">
            <span id="wd-pazza-views" className="rounded bg-green-700 px-2 py-0.5 font-semibold text-white">
              {post.views} {post.views === 1 ? "view" : "views"}
            </span>
            {canEdit ? <ActionsMenu onEdit={() => setEditing(true)} onDelete={remove} /> : null}
          </div>
        </div>
        <h2 className="mt-2 text-3xl font-bold">{post.summary}</h2>
        <HtmlContent html={post.details} className="mt-3" />
        <div className="mt-3 flex flex-wrap gap-1">
          {post.folders.map((id) => (
            <span key={id} className="rounded bg-sky-100 px-2 py-0.5 text-sm text-[#3a6b9b]">
              {folders.find((f) => f._id === id)?.name ?? "(deleted folder)"}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
          {canEdit ? (
            <button type="button" id="wd-pazza-edit-post"
              className="rounded bg-[#3a6b9b] px-2 py-0.5 text-white" onClick={() => setEditing(true)}>
              Edit
            </button>
          ) : null}
          <RoleBadge role={post.authorRole} />
          <span>Posted by <b>{post.authorName}</b> · {formatDateTime(post.createdAt)}{edited ? " · edited" : ""}</span>
          {post.visibility === "users" ? <span className="italic">· private</span> : null}
        </div>
      </div>
      {post.type === "question" ? (
        <AnswersSection postId={post._id} user={user} answers={answers} onChanged={reloadReplies} />
      ) : null}
      <FollowupSection postId={post._id} user={user} followups={followups} onChanged={reloadReplies} />
    </div>
  );
}
