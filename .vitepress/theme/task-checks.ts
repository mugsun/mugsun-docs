import { useRoute } from 'vitepress'
import { nextTick, onMounted, watch } from 'vue'

const PREFIX = 'ms-task:'
const SELECTOR = '.vp-doc input.ms-task-check, .vp-doc input.task-list-item-checkbox'

/** Items are keyed by their text, so reordering a checklist keeps the ticks. */
function itemKey(box: HTMLInputElement): string {
  return (box.closest('li')?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
}

function load(path: string): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(PREFIX + path) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

function save(path: string, done: Set<string>): void {
  try {
    if (done.size) localStorage.setItem(PREFIX + path, JSON.stringify([...done]))
    else localStorage.removeItem(PREFIX + path)
  } catch {
    // Storage is unavailable (private mode): the boxes still work for this visit.
  }
}

/** Remember ticked `- [ ]` items per page, in this browser only. */
export function useTaskChecks(): void {
  const route = useRoute()

  const sync = () => {
    const boxes = document.querySelectorAll<HTMLInputElement>(SELECTOR)
    if (!boxes.length) return
    const path = route.path
    const done = load(path)
    boxes.forEach((box) => {
      box.disabled = false
      box.removeAttribute('disabled')
      box.classList.add('ms-task-check')
      box.closest('li')?.classList.add('ms-task')
      const key = itemKey(box)
      box.checked = done.has(key)
      box.onchange = () => {
        const current = load(path)
        if (box.checked) current.add(key)
        else current.delete(key)
        save(path, current)
      }
    })
  }

  const scheduleSync = () => {
    sync()
    nextTick(sync)
    if (typeof window !== 'undefined') setTimeout(sync, 60)
  }

  onMounted(scheduleSync)
  watch(() => route.path, scheduleSync)
}
