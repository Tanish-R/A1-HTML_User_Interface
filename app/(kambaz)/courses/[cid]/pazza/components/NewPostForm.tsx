"use client";

import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { usePazzaStore } from "../pazzaStore";
import type { PostInput, PostSummary } from "../client";
import { stripHtml, isInstructor } from "../utils";
import { useAccountContext } from "../../../../account/AccountContext";
import RichTextEditor from "./RichTextEditor";

type Errors = Partial<Record<"summary" | "details" | "folders" | "visibleTo" | "form", string>>;

type Props = {
  cid: string;
  initial?: PostSummary;
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel: () => void;
};

export default function NewPostForm({ cid, initial, onSubmit, onCancel }: Props) {
  const folders = usePazzaStore((s) => s.folders);
  const roster = usePazzaStore((s) => s.roster);
  const { currentUser } = useAccountContext();
  const editing = !!initial;

  const [type, setType] = useState<"question" | "note">(initial?.type ?? "question");
  const [visibility, setVisibility] = useState<"class" | "users">(initial?.visibility ?? "class");
  const [visibleTo, setVisibleTo] = useState<string[]>(initial?.visibleTo ?? []);
  const [selectedFolders, setSelectedFolders] = useState<string[]>(initial?.folders ?? []);
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const validate = (): Errors => {
    const e: Errors = {};
    if (visibility === "users" && visibleTo.length === 0)
      e.visibleTo = "Select at least one user or Instructors";
    if (selectedFolders.length === 0) e.folders = "Select at least one folder";
    if (!summary.trim()) e.summary = "Summary is required";
    else if (summary.length > 100) e.summary = "Summary must be 100 characters or less";
    if (!stripHtml(details)) e.details = "Details are required";
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await onSubmit({
        type,
        summary: summary.trim(),
        details,
        folders: selectedFolders,
        visibility,
        visibleTo: visibility === "users" ? visibleTo : [],
      });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.errors) setErrors(err.response.data.errors);
      else setErrors({ form: "Unable to save the post. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const err = (msg?: string) =>
    msg ? <div className="mt-1 text-sm text-red-600" role="alert">{msg}</div> : null;
  const row = "grid gap-2 py-3 sm:grid-cols-[130px_1fr] sm:items-start";
  const label = "text-sm font-semibold text-neutral-600 sm:text-right";

  return (
    <form
      id="wd-pazza-new-post-form"
      className="max-w-4xl p-4"
      onSubmit={(ev) => { ev.preventDefault(); submit(); }}
    >
      <h3 className="mb-2 text-xl font-bold">{editing ? "Edit Post" : "New Post"}</h3>

      <div className={row}>
        <span className={label}>Post Type*</span>
        <div className="flex flex-wrap gap-6">
          {([
            ["question", "Question", "If you need an answer"],
            ["note", "Note", "If you don't need an answer"],
          ] as const).map(([value, title, hint]) => (
            <label key={value} className="flex cursor-pointer items-start gap-2">
              <input type="radio" name="postType" id={`wd-pazza-type-${value}`}
                checked={type === value} onChange={() => setType(value)} className="mt-1" />
              <span><span className="font-semibold">{title}</span><br />
                <span className="text-xs italic text-neutral-500">{hint}</span></span>
            </label>
          ))}
        </div>
      </div>

      <div className={row}>
        <span className={label}>Post To*</span>
        <div>
          <div className="flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="radio" name="postTo" id="wd-pazza-post-to-class"
                checked={visibility === "class"} onChange={() => setVisibility("class")} />
              Entire Class
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="radio" name="postTo" id="wd-pazza-post-to-users"
                checked={visibility === "users"} onChange={() => setVisibility("users")} />
              Individual Students(s) / Instructor(s)
            </label>
          </div>
          {visibility === "users" ? (
            <div id="wd-pazza-user-select" className="mt-2 max-h-44 overflow-y-auto rounded border border-neutral-300 p-2">
              <label className="flex items-center gap-2 py-0.5 font-semibold">
                <input type="checkbox" checked={visibleTo.includes("INSTRUCTORS")}
                  onChange={() => setVisibleTo(toggle(visibleTo, "INSTRUCTORS"))} />
                Instructors
              </label>
              {roster.map((u) => (
                <label key={u._id} className="flex items-center gap-2 py-0.5">
                  <input type="checkbox" checked={visibleTo.includes(u._id)}
                    onChange={() => setVisibleTo(toggle(visibleTo, u._id))} />
                  {u.firstName} {u.lastName}
                  <span className="text-xs text-neutral-500">
                    ({isInstructor(u) ? "instructor" : "student"})
                  </span>
                </label>
              ))}
            </div>
          ) : null}
          {err(errors.visibleTo)}
        </div>
      </div>

      <div className={row}>
        <span className={label}>Select Folder(s)*</span>
        <div>
          <div className="flex flex-wrap gap-1">
            {folders.map((f) => {
              const on = selectedFolders.includes(f._id);
              return (
                <button type="button" key={f._id} aria-pressed={on}
                  onClick={() => setSelectedFolders(toggle(selectedFolders, f._id))}
                  className={`rounded border px-2 py-0.5 text-sm ${
                    on ? "border-[#3a6b9b] bg-[#3a6b9b] text-white" : "border-neutral-300 bg-neutral-100 text-[#3a6b9b]"
                  }`}>
                  {f.name}
                </button>
              );
            })}
          </div>
          {isInstructor(currentUser) ? (
            <Link href={`/courses/${cid}/pazza/manage/folders`} className="mt-1 inline-block text-sm text-blue-600">
              Manage and reorder folders
            </Link>
          ) : null}
          {err(errors.folders)}
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-pazza-summary" className={label}>Summary*</label>
        <div>
          <input id="wd-pazza-summary" type="text" maxLength={100} value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Enter a one line summary, 100 characters or less"
            className="w-full rounded border border-neutral-300 px-3 py-1.5" />
          <div className="text-right text-xs text-neutral-400">{summary.length}/100</div>
          {err(errors.summary)}
        </div>
      </div>

      <div className={row}>
        <span className={label}>Details*</span>
        <div>
          <RichTextEditor id="wd-pazza-details" value={details} onChange={setDetails}
            placeholder="Describe your question or note…" />
          {err(errors.details)}
        </div>
      </div>

      {err(errors.form)}
      <div className="flex gap-2 pt-2 sm:pl-[138px]">
        <button type="submit" id="wd-pazza-submit-post" disabled={busy}
          className="rounded bg-[#3a6b9b] px-4 py-1.5 font-semibold text-white disabled:opacity-60">
          {editing ? "Save Changes" : `Post My ${type === "question" ? "Question" : "Note"}`}
        </button>
        <button type="button" id="wd-pazza-cancel-post" onClick={onCancel}
          className="rounded border border-neutral-300 bg-white px-4 py-1.5">
          Cancel
        </button>
      </div>
    </form>
  );
}
