"use client";

import { useMemo, useState } from "react";
import * as client from "../client";
import type { Followup } from "../client";
import { formatDateTime, isInstructor } from "../utils";
import ActionsMenu from "./ActionsMenu";
import RoleBadge from "./RoleBadge";

type U = { _id: string; role: string };
type Ctx = { postId: string; user: U; all: Followup[]; onChanged: () => void };

function ReplyBox({ placeholder, onSubmit }: { placeholder: string; onSubmit: (text: string) => Promise<void> }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await onSubmit(text.trim());
      setText("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-2 flex gap-2">
      <input type="text" value={text} placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") send(); }}
        className="min-w-0 flex-1 rounded border border-neutral-300 bg-white px-2 py-1 text-sm" />
      <button type="button" disabled={busy || !text.trim()} onClick={send}
        className="rounded bg-[#3a6b9b] px-3 py-1 text-sm text-white disabled:opacity-50">Reply</button>
    </div>
  );
}

function Node({ node, depth, ctx }: { node: Followup; depth: number; ctx: Ctx }) {
  const { postId, user, all, onChanged } = ctx;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.text);
  const children = all.filter((f) => f.parent === node._id);
  const canEdit = isInstructor(user) || node.author === user._id;
  const top = node.parent === null;

  const remove = async () => {
    if (!window.confirm(children.length ? "Delete this and all its replies?" : "Delete this?")) return;
    await client.deleteFollowup(node._id);
    onChanged();
  };
  const saveEdit = async () => {
    if (!draft.trim()) return;
    await client.updateFollowup(node._id, { text: draft.trim() });
    setEditing(false);
    onChanged();
  };

  return (
    <div className={depth > 0 ? "mt-3 border-l-2 border-neutral-300 pl-3" : "mt-3 rounded border border-neutral-300 bg-white p-3"}
      id={`wd-pazza-followup-${node._id}`}>
      {top ? (
        <div className="mb-1 inline-flex overflow-hidden rounded border border-neutral-400 text-xs">
          <button type="button" aria-pressed={node.resolved}
            className={`px-2 py-0.5 ${node.resolved ? "bg-neutral-700 text-white" : "bg-white"}`}
            onClick={async () => { await client.updateFollowup(node._id, { resolved: true }); onChanged(); }}>
            Resolved
          </button>
          <button type="button" aria-pressed={!node.resolved}
            className={`px-2 py-0.5 ${!node.resolved ? "bg-neutral-700 text-white" : "bg-white"}`}
            onClick={async () => { await client.updateFollowup(node._id, { resolved: false }); onChanged(); }}>
            Unresolved
          </button>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <RoleBadge role={node.authorRole} />
          <span className="font-semibold">{node.authorName}</span>
          <span className="text-neutral-500">{formatDateTime(node.createdAt)}</span>
        </div>
        {canEdit && !editing ? (
          <ActionsMenu onEdit={() => { setDraft(node.text); setEditing(true); }} onDelete={remove} />
        ) : null}
      </div>
      {editing ? (
        <div className="mt-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3}
            className="w-full rounded border border-neutral-300 p-2 text-sm" />
          <div className="mt-1 flex gap-2">
            <button type="button" onClick={saveEdit} className="rounded bg-[#3a6b9b] px-3 py-1 text-sm text-white">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="rounded border border-neutral-300 bg-white px-3 py-1 text-sm">Cancel</button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-wrap break-words text-sm">{node.text}</p>
      )}
      {children.map((c) => (
        <Node key={c._id} node={c} depth={depth + 1} ctx={ctx} />
      ))}
      <ReplyBox
        placeholder={top ? "Reply to this followup discussion" : "Reply to this reply"}
        onSubmit={async (text) => {
          await client.createFollowup(postId, text, node._id);
          onChanged();
        }}
      />
    </div>
  );
}

export default function FollowupSection({ postId, user, followups, onChanged }: {
  postId: string;
  user: U;
  followups: Followup[];
  onChanged: () => void;
}) {
  const roots = useMemo(() => followups.filter((f) => f.parent === null), [followups]);
  const ctx: Ctx = { postId, user, all: followups, onChanged };
  const [text, setText] = useState("");
  const start = async () => {
    if (!text.trim()) return;
    await client.createFollowup(postId, text.trim(), null);
    setText("");
    onChanged();
  };
  return (
    <section id="wd-pazza-followups" className="border-t-4 border-neutral-300 bg-neutral-100 px-4 py-3">
      <h4 className="font-bold">
        followup discussions <span className="text-xs font-normal italic text-neutral-500">for lingering questions and comments</span>
      </h4>
      {roots.map((r) => (
        <Node key={r._id} node={r} depth={0} ctx={ctx} />
      ))}
      <div className="mt-4 text-sm font-semibold">Start a new followup discussion</div>
      <textarea id="wd-pazza-new-followup" rows={2} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Compose a new followup discussion"
        className="mt-1 w-full rounded border border-neutral-300 bg-white p-2 text-sm" />
      <button type="button" disabled={!text.trim()} onClick={start}
        className="mt-1 rounded bg-[#3a6b9b] px-3 py-1 text-sm text-white disabled:opacity-50">
        Post
      </button>
    </section>
  );
}
