"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../client";

const blank = { title: "", description: "", points: 100, due: "", available: "", until: "" };

export default function AssignmentEditor() {
  const { cid, aid } = useParams<{ cid: string; aid: string }>();
  const router = useRouter();
  const isNew = aid === "new";
  const [assignment, setAssignment] = useState<Partial<client.Assignment>>(blank);

  useEffect(() => {
    if (isNew) return;
    void client.findAssignmentById(aid).then(setAssignment);
  }, [aid, isNew]);

  const save = async () => {
    if (isNew) await client.createAssignmentForCourse(cid, assignment);
    else await client.updateAssignment({ ...assignment, _id: aid });
    router.push(`/courses/${cid}/assignments`);
  };
  const set = (patch: Partial<client.Assignment>) => setAssignment({ ...assignment, ...patch });

  return (
    <div id="wd-assignments-editor">
      <label htmlFor="wd-name">Assignment Name</label>
      <input id="wd-name" value={assignment.title ?? ""} onChange={(e) => set({ title: e.target.value })} /> <br />
      <span id="wd-assignment-id" className="text-sm text-neutral-500">
        Assignment id: {isNew ? "(new)" : aid}
      </span>
      <br /><br />
      <textarea
        id="wd-description"
        value={assignment.description ?? ""}
        onChange={(e) => set({ description: e.target.value })}
        rows={8}
        className="w-full"
      /> <br />
      <table>
        <tbody>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-points">Points</label>
            </td>
            <td>
              <input id="wd-points" type="number" value={assignment.points ?? 100} onChange={(e) => set({ points: Number(e.target.value) })} />
            </td>
          </tr>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-due-date">Due</label>
            </td>
            <td>
              <input
                type="date"
                id="wd-due-date"
                value={assignment.due ?? ""}
                onChange={(e) => set({ due: e.target.value })}
              />
            </td>
          </tr>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-available-from">Available from</label>
            </td>
            <td>
              <input
                type="date"
                id="wd-available-from"
                value={assignment.available ?? ""}
                onChange={(e) => set({ available: e.target.value })}
              />
            </td>
          </tr>
        </tbody>
      </table>
      
      <br />
        <label htmlFor="wd-display-grade-as" className="text-right">Display Grade as</label>
        <select id="wd-display-grade-as" defaultValue="PERCENTAGE" className="w-full rounded border px-3 py-2">
          <option value="PERCENTAGE">Percentage</option>
          <option value="POINTS">Points</option>
        </select>

        <label htmlFor="wd-submission-type" className="self-start pt-2 text-right">
          Submission Type
        </label>
        <div className="space-y-3 rounded border p-4">
          <select id="wd-submission-type" defaultValue="ONLINE" className="w-full rounded border px-3 py-2">
            <option value="ONLINE">Online</option>
            <option value="ON_PAPER">On Paper</option>
          </select>
          <div className="font-semibold">Online Entry Options</div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="wd-text-entry" />
            <label htmlFor="wd-text-entry">Text Entry</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="wd-website-url" />
            <label htmlFor="wd-website-url">Website URL</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="wd-media-recordings" />
            <label htmlFor="wd-media-recordings">Media Recordings</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="wd-student-annotation" />
            <label htmlFor="wd-student-annotation">Student Annotation</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="wd-file-upload" />
            <label htmlFor="wd-file-upload">File Uploads</label>
          </div>
        </div>

        <div className="self-start pt-2 text-right">Assign</div>
        <div className="space-y-3 rounded border p-4">
          <div>
            <label htmlFor="wd-assign-to" className="mb-1 block font-semibold">Assign to</label>
            <input id="wd-assign-to" defaultValue="Everyone" className="w-full rounded border px-3 py-2" />
          </div>
          <div>
            <label htmlFor="wd-due-date" className="mb-1 block font-semibold">Due</label>
            <input type="date" id="wd-due-date" value={assignment.due ?? ""} onChange={(e) => set({ due: e.target.value })} className="w-full rounded border px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="wd-available-from" className="mb-1 block font-semibold">Available from</label>
              <input type="date" id="wd-available-from" value={assignment.available ?? ""} onChange={(e) => set({ available: e.target.value })} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
              <label htmlFor="wd-available-until" className="mb-1 block font-semibold">Until</label>
              <input type="date" id="wd-available-until" value={assignment.until ?? ""} onChange={(e) => set({ until: e.target.value })} className="w-full rounded border px-3 py-2" />
            </div>
          </div>
        </div>
      <br />
      <Link href={`/courses/${cid}/assignments`} id="wd-cancel">
        Cancel
      </Link>{" "}
      <button type="button" id="wd-save" onClick={() => void save()}>
        Save
      </button>
    </div>
  );
}