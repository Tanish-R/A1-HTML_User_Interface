"use client";

import { useState } from "react";
import * as client from "../client";
import type { Answer } from "../client";
import { formatDateTime, isInstructor, stripHtml } from "../utils";
import HtmlContent from "./HtmlContent";
import RichTextEditor from "./RichTextEditor";
import ActionsMenu from "./ActionsMenu";
import RoleBadge from "./RoleBadge";

type U = { _id: string; role: string };

function AnswerEditor({ initial = "", submitLabel = "Submit", onSubmit, onCancel }: {
  initial?: string;
  submitLabel?: string;
  onSubmit: (html: string) => Promise<void>;
  onCancel?: () => void;
}) {
  const [html, setHtml] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!stripHtml(html)) return setError("Answer cannot be empty");
    setBusy(true);
    try {
      await onSubmit(html);
      setHtml("");
      setError("");
    } catch {
      setError("Unable to save the answer.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-2">
      <RichTextEditor value={html} onChange={setHtml} placeholder="Write your answer…" />
      {error ? <div className="mt-1 text-sm text-red-600" role="alert">{error}</div> : null}
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={busy} onClick={save}
          className="rounded bg-[#3a6b9b] px-3 py-1 text-white disabled:opacity-60">{submitLabel}</button>
        {onCancel ? (
          <button type="button" onClick={onCancel}
            className="rounded border border-neutral-300 bg-white px-3 py-1">Cancel</button>
        ) : null}
      </div>
    </div>
  );
}

function AnswerCard({ answer, user, onChanged }: { answer: Answer; user: U; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const canEdit = isInstructor(user) || answer.author === user._id;
  const remove = async () => {
    if (!window.confirm("Delete this answer?")) return;
    await client.deleteAnswer(answer._id);
    onChanged();
  };
  return (
    <div className="border-t border-neutral-200 py-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <RoleBadge role={answer.authorRole} />
          <span className="font-semibold">{answer.authorName}</span>
          <span className="text-neutral-500">{formatDateTime(answer.createdAt)}</span>
        </div>
        {canEdit && !editing ? (
          <div className="flex items-center gap-2">
            <button type="button" className="rounded bg-[#3a6b9b] px-2 py-0.5 text-white"
              onClick={() => setEditing(true)}>Edit</button>
            <ActionsMenu onEdit={() => setEditing(true)} onDelete={remove} />
          </div>
        ) : null}
      </div>
      {editing ? (
        <AnswerEditor initial={answer.content} submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (html) => {
            await client.updateAnswer(answer._id, html);
            setEditing(false);
            onChanged();
          }} />
      ) : (
        <HtmlContent html={answer.content} className="mt-2" />
      )}
    </div>
  );
}

export default function AnswersSection({ postId, user, answers, onChanged }: {
  postId: string;
  user: U;
  answers: Answer[];
  onChanged: () => void;
}) {
  const myRole = isInstructor(user) ? "instructor" : "student";
  const sections = [
    { role: "student" as const, title: "Student's Answers", hint: "students collectively construct a single answer" },
    { role: "instructor" as const, title: "Instructor's Answers", hint: "where instructors collectively construct a single answer" },
  ];
  return (
    <div id="wd-pazza-answers">
      {sections.map(({ role, title, hint }) => {
        const list = answers.filter((a) => a.authorRole === role);
        const canAnswer = myRole === role && list.length === 0;
        return (
          <section key={role} id={`wd-pazza-${role}-answers`} className="border-t-4 border-neutral-300 bg-neutral-50 px-4 py-3">
            <h4 className="font-bold">
              {title} <span className="text-xs font-normal italic text-neutral-500">{hint}</span>
            </h4>
            {list.map((a) => (
              <AnswerCard key={a._id} answer={a} user={user} onChanged={onChanged} />
            ))}
            {list.length === 0 && !canAnswer ? (
              <div className="py-2 text-sm text-neutral-500">No {role} answers yet.</div>
            ) : null}
            {canAnswer ? (
              <AnswerEditor
                onSubmit={async (html) => {
                  await client.createAnswer(postId, html);
                  onChanged();
                }}
              />
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
