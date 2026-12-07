"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../client";
import { usePazzaStore, refreshPosts } from "../../pazzaStore";

export default function ManageFoldersPage() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const folders = usePazzaStore((s) => s.folders);
  const selectedFolderId = usePazzaStore((s) => s.selectedFolderId);
  const patch = usePazzaStore((s) => s.patch);

  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const addFolder = async () => {
    const name = newName.trim();
    if (!name) return setError("Enter a folder name");
    try {
      const created = await client.createFolder(courseId, name);
      patch({ folders: [...usePazzaStore.getState().folders, created] });
      setNewName("");
      setError("");
    } catch (e) {
      setError(client.errorMessage(e, "Unable to add folder"));
    }
  };

  const saveEdit = async (id: string) => {
    const name = editName.trim();
    if (!name) return setError("Folder name cannot be empty");
    try {
      const updated = await client.renameFolder(id, name);
      patch({ folders: usePazzaStore.getState().folders.map((f) => (f._id === id ? updated : f)) });
      setEditingId(null);
      setError("");
    } catch (e) {
      setError(client.errorMessage(e, "Unable to rename folder"));
    }
  };

  const deleteSelected = async () => {
    if (checked.length === 0) return;
    if (!window.confirm(`Delete ${checked.length} folder(s)? Posts will be removed from them.`)) return;
    await client.deleteFolders(courseId, checked);
    patch({
      folders: usePazzaStore.getState().folders.filter((f) => !checked.includes(f._id)),
      selectedFolderId: selectedFolderId && checked.includes(selectedFolderId) ? null : selectedFolderId,
    });
    setChecked([]);
    refreshPosts(courseId);
  };

  return (
    <div id="wd-pazza-manage-folders" className="max-w-3xl p-4">
      <h3 className="border-b border-neutral-300 pb-1 text-2xl font-bold">Manage Folders</h3>
      <p className="mt-2 text-sm text-neutral-600">
        Folders keep class content organized. Students and instructors choose at least one folder for every post.
      </p>

      <h4 className="mt-5 font-bold">Create new folder:</h4>
      <div className="mt-1 flex gap-2">
        <input id="wd-pazza-new-folder" type="text" value={newName} placeholder="Add a folder"
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") addFolder(); }}
          className="min-w-0 flex-1 rounded border border-neutral-300 px-3 py-1.5" />
        <button type="button" id="wd-pazza-add-folder" onClick={addFolder}
          className="rounded bg-[#3a6b9b] px-4 py-1.5 font-semibold text-white">Add Folder</button>
      </div>
      {error ? <div className="mt-1 text-sm text-red-600" role="alert">{error}</div> : null}

      <h4 className="mt-6 font-bold">Manage folders:</h4>
      <button type="button" id="wd-pazza-delete-folders" disabled={checked.length === 0} onClick={deleteSelected}
        className="mt-1 rounded border border-neutral-400 bg-white px-3 py-1 text-sm disabled:opacity-50">
        Delete selected folders
      </button>
      <ul className="mt-2 divide-y divide-neutral-200 border border-neutral-300">
        {folders.map((f) => (
          <li key={f._id} className="flex items-center gap-3 px-3 py-2">
            <input type="checkbox" aria-label={`Select ${f.name}`} checked={checked.includes(f._id)}
              onChange={() => setChecked(checked.includes(f._id) ? checked.filter((i) => i !== f._id) : [...checked, f._id])} />
            {editingId === f._id ? (
              <>
                <input type="text" value={editName} autoFocus onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") saveEdit(f._id); }}
                  className="min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1" />
                <button type="button" onClick={() => saveEdit(f._id)}
                  className="rounded bg-[#3a6b9b] px-3 py-1 text-sm text-white">Save</button>
                <button type="button" onClick={() => { setEditingId(null); setError(""); }}
                  className="rounded border border-neutral-300 bg-white px-3 py-1 text-sm">Cancel</button>
              </>
            ) : (
              <>
                <span className="flex-1 rounded bg-sky-100 px-2 py-0.5 text-[#3a6b9b]">{f.name}</span>
                <button type="button" onClick={() => { setEditingId(f._id); setEditName(f.name); setError(""); }}
                  className="rounded border border-neutral-300 bg-white px-3 py-1 text-sm">Edit</button>
              </>
            )}
          </li>
        ))}
        {folders.length === 0 ? <li className="px-3 py-2 text-neutral-500">No folders yet.</li> : null}
      </ul>
    </div>
  );
}
