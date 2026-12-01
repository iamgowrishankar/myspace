<script setup lang="ts">
import { ref } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Placeholder } from '@tiptap/extensions'
import { safeLink, type Tree } from '../domain'

const props = defineProps<{ content: Tree }>()
const emit = defineEmits<{ change: [content: Tree] }>()
const link = ref('')
const linkError = ref('')
const showLink = ref(false)
const editor = useEditor({
  content: props.content,
  extensions: [
    StarterKit.configure({
      code: false,
      codeBlock: false,
      horizontalRule: false,
      heading: { levels: [2, 3] },
      link: {
        openOnClick: false,
        autolink: false,
        linkOnPaste: false,
        isAllowedUri: (value) => safeLink(value),
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
        },
      },
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Placeholder.configure({ placeholder: 'Write something…' }),
  ],
  editorProps: {
    attributes: {
      'aria-label': 'Content',
      role: 'textbox',
      'aria-multiline': 'true',
    },
  },
  onUpdate: ({ editor }) => emit('change', editor.getJSON() as Tree),
})
const tools = [
  {
    name: 'Bold',
    label: 'B',
    active: 'bold',
    run: () => editor.value?.chain().focus().toggleBold().run(),
  },
  {
    name: 'Italic',
    label: 'I',
    active: 'italic',
    run: () => editor.value?.chain().focus().toggleItalic().run(),
  },
  {
    name: 'Underline',
    label: 'U',
    active: 'underline',
    run: () => editor.value?.chain().focus().toggleUnderline().run(),
  },
  {
    name: 'Strikethrough',
    label: 'S̶',
    active: 'strike',
    run: () => editor.value?.chain().focus().toggleStrike().run(),
  },
  {
    name: 'Heading 2',
    label: 'H2',
    active: 'heading',
    level: 2,
    run: () => editor.value?.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    name: 'Heading 3',
    label: 'H3',
    active: 'heading',
    level: 3,
    run: () => editor.value?.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    name: 'Bullet list',
    label: '• List',
    active: 'bulletList',
    run: () => editor.value?.chain().focus().toggleBulletList().run(),
  },
  {
    name: 'Numbered list',
    label: '1. List',
    active: 'orderedList',
    run: () => editor.value?.chain().focus().toggleOrderedList().run(),
  },
  {
    name: 'Checklist',
    label: '✓ List',
    active: 'taskList',
    run: () => editor.value?.chain().focus().toggleTaskList().run(),
  },
  {
    name: 'Blockquote',
    label: 'Quote',
    active: 'blockquote',
    run: () => editor.value?.chain().focus().toggleBlockquote().run(),
  },
  {
    name: 'Undo',
    label: 'Undo',
    run: () => editor.value?.chain().focus().undo().run(),
  },
  {
    name: 'Redo',
    label: 'Redo',
    run: () => editor.value?.chain().focus().redo().run(),
  },
]
function toggleLink() {
  link.value = editor.value?.getAttributes('link').href ?? ''
  linkError.value = ''
  showLink.value = !showLink.value
}
function applyLink() {
  if (!safeLink(link.value.trim())) {
    linkError.value = 'Enter an HTTP, HTTPS, or mailto URL.'
    return
  }
  const instance = editor.value
  if (!instance) return
  const href = link.value.trim()
  if (instance.state.selection.empty && !instance.isActive('link')) {
    instance
      .chain()
      .focus()
      .insertContent({
        type: 'text',
        text: href,
        marks: [{ type: 'link', attrs: { href } }],
      })
      .run()
  } else {
    instance.chain().focus().extendMarkRange('link').setLink({ href }).run()
  }
  showLink.value = false
}
function removeLink() {
  editor.value?.chain().focus().extendMarkRange('link').unsetLink().run()
  showLink.value = false
}
</script>

<template>
  <div class="editor-body stack">
    <div class="toolbar" role="group" aria-label="Formatting">
      <button
        v-for="tool in tools"
        :key="tool.name"
        type="button"
        :aria-label="tool.name"
        :title="tool.name"
        :aria-pressed="
          tool.active
            ? editor?.isActive(
                tool.active,
                tool.level ? { level: tool.level } : undefined,
              )
            : undefined
        "
        @mousedown.prevent
        @click="tool.run"
      >
        {{ tool.label }}
      </button>
      <button
        type="button"
        :aria-expanded="showLink"
        @mousedown.prevent
        @click="toggleLink"
      >
        Link
      </button>
    </div>
    <div v-if="showLink" class="stack">
      <label
        >Link URL
        <input
          v-model="link"
          type="text"
          inputmode="url"
          @keydown.enter.prevent="applyLink"
      /></label>
      <div class="row">
        <button type="button" @click="applyLink">Apply link</button>
        <button type="button" @click="removeLink">Remove link</button>
      </div>
      <p v-if="linkError" class="error" role="alert">{{ linkError }}</p>
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>
