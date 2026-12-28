<template>
    <ClientOnly>
        <div class="border border-prim-100 rounded-lg overflow-hidden bg-white">
            <div v-if="editor" class="flex flex-wrap items-center gap-1 p-2 bg-prim-50 border-b border-prim-100">
                <button type="button" :class="btnClass(editor.isActive('heading', { level: 2 }))" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()">H2</button>
                <button type="button" :class="btnClass(editor.isActive('heading', { level: 3 }))" @click="editor.chain().focus().toggleHeading({ level: 3 }).run()">H3</button>
                <span class="w-px h-5 bg-prim-100 mx-1"></span>
                <button type="button" :class="btnClass(editor.isActive('bold'))" @click="editor.chain().focus().toggleBold().run()"><strong>B</strong></button>
                <button type="button" :class="btnClass(editor.isActive('italic'))" @click="editor.chain().focus().toggleItalic().run()"><em>I</em></button>
                <span class="w-px h-5 bg-prim-100 mx-1"></span>
                <button type="button" :class="btnClass(editor.isActive('bulletList'))" @click="editor.chain().focus().toggleBulletList().run()">&bull; List</button>
                <button type="button" :class="btnClass(editor.isActive('orderedList'))" @click="editor.chain().focus().toggleOrderedList().run()">1. List</button>
                <button type="button" :class="btnClass(editor.isActive('blockquote'))" @click="editor.chain().focus().toggleBlockquote().run()">Quote</button>
                <span class="w-px h-5 bg-prim-100 mx-1"></span>
                <button type="button" :class="btnClass(editor.isActive('link'))" @click="setLink">Link</button>
                <button v-if="editor.isActive('link')" type="button" :class="btnClass(false)" @click="editor.chain().focus().unsetLink().run()">Unlink</button>
                <span class="w-px h-5 bg-prim-100 mx-1"></span>
                <button type="button" :class="btnClass(false)" @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()">Undo</button>
                <button type="button" :class="btnClass(false)" @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()">Redo</button>
            </div>
            <EditorContent :editor="editor" class="tiptap-editor p-4 min-h-[280px] focus:outline-none" />
        </div>
        <template #fallback>
            <div class="border border-prim-100 rounded-lg p-4 min-h-[280px] bg-white text-sm text-gray-500">
                Loading editor...
            </div>
        </template>
    </ClientOnly>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';

const props = defineProps<{
    modelValue: string;
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
}>();

const editor = useEditor({
    content: props.modelValue || '',
    extensions: [
        StarterKit.configure({
            heading: {
                levels: [2, 3],
            },
        }),
        Link.configure({
            openOnClick: false,
            HTMLAttributes: {
                rel: 'ugc nofollow noopener noreferrer',
                target: '_blank',
            },
        }),
    ],
    editorProps: {
        attributes: {
            class: 'outline-none min-h-[240px] max-w-none',
        },
    },
    onUpdate: ({ editor: ed }) => {
        emit('update:modelValue', ed.getHTML());
    },
});

watch(
    () => props.modelValue,
    (next) => {
        if (editor.value && next !== editor.value.getHTML()) {
            editor.value.commands.setContent(next || '', false);
        }
    }
);

const btnClass = (active: boolean) => [
    'px-2.5 py-1 rounded text-xs font-semibold transition-colors',
    active ? 'bg-prim-700 text-white' : 'bg-white text-prim-950 hover:bg-prim-100 border border-prim-100',
];

const setLink = () => {
    if (!editor.value) return;
    const prev = editor.value.getAttributes('link').href || '';
    const url = window.prompt('Enter URL (https://...)', prev);
    if (url === null) return;
    const trimmed = url.trim();
    if (trimmed === '') {
        editor.value.chain().focus().extendMarkRange('link').unsetLink().run();
        return;
    }
    if (!/^https?:\/\//i.test(trimmed) && !/^mailto:/i.test(trimmed)) {
        window.alert('Please enter a valid http://, https://, or mailto: URL.');
        return;
    }
    editor.value.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
};

onBeforeUnmount(() => {
    editor.value?.destroy();
});
</script>

<style>
.tiptap-editor .ProseMirror {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    line-height: 1.7;
    color: #1f2937;
}
.tiptap-editor .ProseMirror * {
    font-family: inherit;
}
.tiptap-editor .ProseMirror h2 {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 1.25rem 0 0.5rem;
    color: #703e00;
}
.tiptap-editor .ProseMirror h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 1rem 0 0.4rem;
    color: #703e00;
}
.tiptap-editor .ProseMirror p {
    margin: 0.5rem 0;
}
.tiptap-editor .ProseMirror ul {
    list-style: disc;
    padding-left: 1.5rem;
    margin: 0.5rem 0;
}
.tiptap-editor .ProseMirror ol {
    list-style: decimal;
    padding-left: 1.5rem;
    margin: 0.5rem 0;
}
.tiptap-editor .ProseMirror blockquote {
    border-left: 3px solid #ee8e15;
    padding-left: 1rem;
    color: #4b5563;
    font-style: italic;
    margin: 0.75rem 0;
}
.tiptap-editor .ProseMirror a {
    color: #d17b0d;
    text-decoration: underline;
}
</style>
