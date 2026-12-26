import type { MarkdownRenderer } from 'vitepress'

/**
 * Render `- [ ] item` / `- [x] item` as interactive checkboxes.
 * Disables VitePress 2's built-in `task_list` rule (which emits disabled boxes
 * and would otherwise slice 3 chars off our leading `<input>` token because it
 * checks `inline.content`). The theme persists ticked items per page
 * (`theme/task-checks.ts`).
 */
export function taskLists(md: MarkdownRenderer): void {
  // Prevent VitePress 2's built-in @mdit/plugin-tasklist from double-processing
  // checklist items into disabled inputs and mangling our injected `<input>`.
  md.core.ruler.disable('task_list', true)

  md.core.ruler.after('inline', 'ms-task-lists', (state) => {
    const tokens = state.tokens
    for (let i = 2; i < tokens.length; i++) {
      const inline = tokens[i]
      if (
        inline.type !== 'inline' ||
        tokens[i - 1].type !== 'paragraph_open' ||
        tokens[i - 2].type !== 'list_item_open'
      ) {
        continue
      }
      const first = inline.children?.[0]
      if (!first) continue

      // Fallback if another plugin already converted `[ ] ` into checkbox_input.
      if (first.type === 'checkbox_input') {
        if (first.attrs) {
          first.attrs = first.attrs.filter(([k]) => k !== 'disabled')
        }
        first.attrJoin('class', 'ms-task-check')
        tokens[i - 2].attrJoin('class', 'ms-task')
        continue
      }

      if (first.type !== 'text') continue
      const marker = /^\[([ xX])\] /.exec(first.content)
      if (!marker) continue

      first.content = first.content.slice(marker[0].length)
      if (/^\[([ xX])\] /.test(inline.content)) {
        inline.content = inline.content.slice(marker[0].length)
      }
      const label = inline.content
        .replace(/\]\([^)]*\)/g, '')
        .replace(/[`*[\]{}]/g, '')
        .slice(0, 80)
      const box = new state.Token('html_inline', '', 0)
      box.content =
        `<input class="ms-task-check" type="checkbox" aria-label="${md.utils.escapeHtml(label)}"` +
        `${marker[1] === ' ' ? '' : ' checked'}>`
      inline.children!.unshift(box)
      tokens[i - 2].attrJoin('class', 'ms-task')
    }
  })
}
