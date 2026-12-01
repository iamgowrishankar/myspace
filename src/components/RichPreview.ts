import { defineComponent, h, type PropType, type VNodeChild } from 'vue'
import { safeLink, type Tree } from '../domain'

const elements: Record<string, string> = {
  paragraph: 'p',
  heading: 'p',
  hardBreak: 'br',
  bulletList: 'ul',
  orderedList: 'ol',
  listItem: 'li',
  taskList: 'ul',
  taskItem: 'li',
  blockquote: 'blockquote',
}
const formatting: Record<string, string> = {
  bold: 'strong',
  italic: 'em',
  underline: 'u',
  strike: 's',
}

export default defineComponent({
  name: 'RichPreview',
  props: { content: { type: Object as PropType<Tree>, required: true } },
  setup(props) {
    return () => {
      let remaining = 280
      let nodes = 0
      function render(node: Tree): VNodeChild {
        if (remaining <= 0 || nodes++ >= 60) return null
        if (node.type === 'text' && node.text) {
          const characters = Array.from(node.text.slice(0, remaining * 2))
          let value: VNodeChild =
            characters.slice(0, remaining).join('') +
            (characters.length > remaining ? '…' : '')
          remaining -= characters.length
          for (const mark of node.marks ?? []) {
            const element = formatting[mark.type]
            if (element) value = h(element, [value])
            if (
              mark.type === 'link' &&
              typeof mark.attrs?.href === 'string' &&
              safeLink(mark.attrs.href)
            ) {
              value = h(
                'a',
                {
                  href: mark.attrs.href,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
                [value],
              )
            }
          }
          return value
        }
        const element = elements[node.type]
        if (!element) return null
        const children = []
        for (const child of node.content ?? []) {
          if (remaining <= 0 || nodes >= 60) break
          children.push(render(child))
        }
        if (node.type === 'taskItem')
          children.unshift(node.attrs?.checked === true ? '✓ ' : '○ ')
        return h(
          element,
          node.type === 'heading' ? { class: 'font-semibold' } : {},
          children,
        )
      }
      const children = []
      for (const child of props.content.content ?? []) {
        if (remaining <= 0 || nodes >= 60) break
        children.push(render(child))
      }
      return h('div', { class: 'entry-preview rich-preview' }, children)
    }
  },
})
