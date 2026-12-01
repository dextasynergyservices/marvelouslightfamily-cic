"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
	Bold,
	Heading2,
	Heading3,
	Italic,
	List,
	ListOrdered,
	Quote,
	Redo2,
	Undo2,
} from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export interface RichTextEditorProps {
	value: string;
	onChange: (html: string) => void;
	placeholderLabel?: string;
}

interface ToolbarBtnProps {
	active?: boolean;
	disabled?: boolean;
	label: string;
	onClick: () => void;
	children: React.ReactNode;
}

function ToolbarButton({ active, disabled, label, onClick, children }: ToolbarBtnProps) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			disabled={disabled}
			onClick={onClick}
			className={cn(
				"inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs transition-colors",
				active
					? "bg-brand-teal text-white shadow-2xs"
					: "text-ink/75 hover:bg-smoke hover:text-ink disabled:opacity-40",
			)}
		>
			{children}
		</button>
	);
}

/**
 * TipTap v3 rich-text editor configured with `immediatelyRender: false`
 * for safe SSR hydration under Next.js 16 App Router.
 */
export function RichTextEditor({ value, onChange, placeholderLabel }: RichTextEditorProps) {
	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				heading: { levels: [2, 3, 4] },
			}),
		],
		content: value || "<p></p>",
		immediatelyRender: false,
		editorProps: {
			attributes: {
				class:
					"min-h-[180px] max-w-none px-4 py-3 text-sm leading-relaxed text-ink focus:outline-none [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_p]:mb-2.5 [&_ul]:mb-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-teal [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-ink-muted",
				"aria-label": placeholderLabel ?? "Rich text content editor",
			},
		},
		onUpdate: ({ editor: instance }) => {
			onChange(instance.getHTML());
		},
	});

	useEffect(() => {
		if (!editor) {
			return;
		}
		if (value !== editor.getHTML()) {
			editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
		}
	}, [editor, value]);

	if (!editor) {
		return (
			<div className="min-h-[220px] rounded-[14px] border border-ink/15 bg-smoke/60 p-4 text-sm text-ink-muted">
				Loading editor...
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-[14px] border border-ink/15 bg-white">
			<div className="flex flex-wrap items-center gap-1 border-b border-ink/10 bg-smoke/50 px-2.5 py-2">
				<ToolbarButton
					label="Bold"
					active={editor.isActive("bold")}
					onClick={() => editor.chain().focus().toggleBold().run()}
				>
					<Bold className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<ToolbarButton
					label="Italic"
					active={editor.isActive("italic")}
					onClick={() => editor.chain().focus().toggleItalic().run()}
				>
					<Italic className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<span className="mx-1 h-4 w-px bg-ink/15" aria-hidden="true" />
				<ToolbarButton
					label="Heading 2"
					active={editor.isActive("heading", { level: 2 })}
					onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
				>
					<Heading2 className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<ToolbarButton
					label="Heading 3"
					active={editor.isActive("heading", { level: 3 })}
					onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
				>
					<Heading3 className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<span className="mx-1 h-4 w-px bg-ink/15" aria-hidden="true" />
				<ToolbarButton
					label="Bullet list"
					active={editor.isActive("bulletList")}
					onClick={() => editor.chain().focus().toggleBulletList().run()}
				>
					<List className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<ToolbarButton
					label="Ordered list"
					active={editor.isActive("orderedList")}
					onClick={() => editor.chain().focus().toggleOrderedList().run()}
				>
					<ListOrdered className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<ToolbarButton
					label="Blockquote"
					active={editor.isActive("blockquote")}
					onClick={() => editor.chain().focus().toggleBlockquote().run()}
				>
					<Quote className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<span className="mx-1 h-4 w-px bg-ink/15" aria-hidden="true" />
				<ToolbarButton
					label="Undo"
					disabled={!editor.can().undo()}
					onClick={() => editor.chain().focus().undo().run()}
				>
					<Undo2 className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
				<ToolbarButton
					label="Redo"
					disabled={!editor.can().redo()}
					onClick={() => editor.chain().focus().redo().run()}
				>
					<Redo2 className="size-3.5" aria-hidden="true" />
				</ToolbarButton>
			</div>

			<EditorContent editor={editor} />
		</div>
	);
}
