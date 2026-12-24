'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading2, Italic, List } from 'lucide-react';
import { useEffect } from 'react';

export function RichTextEditor({
  value,
  onChange,
  dir = 'ltr',
}: {
  value: string;
  onChange: (html: string) => void;
  dir?: 'ltr' | 'rtl';
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || '',
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div
      dir={dir}
      className="overflow-hidden rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)]"
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--adm-border)] bg-[var(--adm-surface-2)] px-2 py-1.5">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded p-1.5 ${editor.isActive('bold') ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface)]'}`}
          aria-label="Bold"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded p-1.5 ${editor.isActive('italic') ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface)]'}`}
          aria-label="Italic"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`rounded p-1.5 ${editor.isActive('heading', { level: 2 }) ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface)]'}`}
          aria-label="Heading"
        >
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`rounded p-1.5 ${editor.isActive('bulletList') ? 'bg-[var(--adm-primary)] text-white' : 'text-[var(--adm-muted)] hover:bg-[var(--adm-surface)]'}`}
          aria-label="Bullet list"
        >
          <List className="h-3.5 w-3.5" />
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none px-3 py-2.5 text-sm text-[var(--adm-text)] [&_.ProseMirror]:min-h-[110px] [&_.ProseMirror]:outline-none"
      />
    </div>
  );
}
