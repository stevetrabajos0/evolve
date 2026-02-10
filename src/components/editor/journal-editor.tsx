"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

interface JournalEditorProps {
  content?: string;
  onChange?: (html: string) => void;
  editable?: boolean;
  autoFocus?: boolean;
}

export function JournalEditor({
  content = "",
  onChange,
  editable = true,
  autoFocus = false,
}: JournalEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: "Escribe lo que necesites...",
      }),
    ],
    content,
    editable,
    autofocus: autoFocus,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm dark:prose-invert max-w-none min-h-[200px] focus:outline-none",
      },
    },
  });

  return <EditorContent editor={editor} />;
}
