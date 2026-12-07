"use client";

import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  id?: string;
};

// Rich Text Editor (Tiptap). Emits "" when the document is empty so callers
// can treat empty details as a missing required field.
export default function RichTextEditor({ value, onChange, placeholder, id }: Props) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } })],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: id ?? "",
        class:
          "min-h-40 px-3 py-2 outline-none [&_ul]:ml-6 [&_ul]:list-disc [&_ol]:ml-6 [&_ol]:list-decimal [&_h2]:text-xl [&_h2]:font-bold [&_a]:text-blue-600 [&_a]:underline",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      h2: editor?.isActive("heading", { level: 2 }) ?? false,
      bullet: editor?.isActive("bulletList") ?? false,
      ordered: editor?.isActive("orderedList") ?? false,
      link: editor?.isActive("link") ?? false,
      empty: editor?.isEmpty ?? true,
    }),
  });

  if (!editor) return <div className="min-h-40 rounded border border-neutral-300" />;

  const btn = (active: boolean) =>
    `rounded px-2 py-1 text-sm hover:bg-neutral-200 ${active ? "bg-neutral-300 font-bold" : ""}`;
  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt("Link URL", prev ?? "https://");
    if (href === null) return;
    if (href === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  return (
    <div className="rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-neutral-300 bg-neutral-50 p-1">
        <button type="button" title="Bold" className={btn(state?.bold ?? false)}
          onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
        <button type="button" title="Italic" className={btn(state?.italic ?? false)}
          onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
        <button type="button" title="Heading" className={btn(state?.h2 ?? false)}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H</button>
        <button type="button" title="Bulleted list" className={btn(state?.bullet ?? false)}
          onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
        <button type="button" title="Numbered list" className={btn(state?.ordered ?? false)}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
        <button type="button" title="Link" className={btn(state?.link ?? false)}
          onClick={setLink}>Link</button>
        <button type="button" title="Undo" className={btn(false)}
          onClick={() => editor.chain().focus().undo().run()}>↶</button>
        <button type="button" title="Redo" className={btn(false)}
          onClick={() => editor.chain().focus().redo().run()}>↷</button>
      </div>
      <div className="relative">
        {state?.empty && placeholder ? (
          <div className="pointer-events-none absolute left-3 top-2 text-neutral-400">
            {placeholder}
          </div>
        ) : null}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
