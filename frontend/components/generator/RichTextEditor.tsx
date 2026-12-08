import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import UnderlineExtension from '@tiptap/extension-underline'
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { sanitizeCvRichText } from '@/lib/cv-rich-text'

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
}

const MenuBar = ({ editor }: { editor: Editor | null }) => {
    if (!editor) return null;

    return (
        <div className="flex flex-wrap gap-2 p-2 border-b border-outline-variant bg-surface-container-low rounded-t-md">
            <Button
                variant="outline"
                size="icon"
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={!editor.can().chain().focus().toggleBold().run()}
                className={editor.isActive('bold') ? 'bg-primary text-on-primary' : ''}
            >
                <Bold className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={!editor.can().chain().focus().toggleItalic().run()}
                className={editor.isActive('italic') ? 'bg-primary text-on-primary' : ''}
            >
                <Italic className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={editor.isActive('underline') ? 'bg-primary text-on-primary' : ''}
            >
                <Underline className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={editor.isActive('bulletList') ? 'bg-primary text-on-primary' : ''}
            >
                <List className="w-4 h-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={editor.isActive('orderedList') ? 'bg-primary text-on-primary' : ''}
            >
                <ListOrdered className="w-4 h-4" />
            </Button>
        </div>
    );
};

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({ underline: false }),
            UnderlineExtension,
        ],
        content: sanitizeCvRichText(value),
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            transformPastedHTML: sanitizeCvRichText,
            attributes: {
                class: 'prose prose-sm prose-a:text-primary prose-p:my-1 prose-li:my-0 focus:outline-none min-h-[150px] p-4 bg-surface rounded-b-md text-on-surface'
            }
        }
    });

    return (
        <div className="border border-outline rounded-md">
            <MenuBar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    );
}
