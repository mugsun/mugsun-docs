<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'

interface IndexedEntry {
  id: string
  title: string
  category: string
  categoryId: string
  snippet: string
  searchText: string
}

const { lang } = useData()
const route = useRoute()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const query = ref('')
const activeCategory = ref('ALL')
const entries = ref<IndexedEntry[]>([])
const categories = ref<Array<{ id: string; label: string; count: number }>>([])

const copy = computed(() =>
  isEn.value
    ? {
        title: 'Quick Error Lookup',
        placeholder: 'Paste an error code (401, 40010, SM4, Flyway, CORS) or symptom...',
        all: 'All',
        matches: (n: number) => `${n} matching entries`,
        empty: 'No matching heading on this page. Try a shorter keyword or press Ctrl/Cmd+K for full-site search.',
        jump: 'Jump',
        clear: 'Clear',
      }
    : {
        title: '报错即时检索',
        placeholder: '粘贴报错码或关键词（如 401、40010、SM4、Flyway、openGauss、CORS）...',
        all: '全部',
        matches: (n: number) => `找到 ${n} 条相关报错`,
        empty: '当前页未匹配到对应条目，可缩短关键词或按 Ctrl/Cmd+K 全站检索。',
        jump: '跳转',
        clear: '清空',
      },
)

function cleanHeading(el: Element): string {
  return (el.textContent || '').replace(/[\u200B\uFEFF#]+/g, '').trim()
}

function cleanSnippet(el: Element): string {
  const clone = el.cloneNode(true) as Element
  clone.querySelectorAll('.lang, button.copy, .header-anchor').forEach((n) => n.remove())
  return (clone.textContent || '').replace(/\s+/g, ' ').trim()
}

function scanPageHeadings() {
  if (typeof document === 'undefined') return
  const doc = document.querySelector('.vp-doc')
  if (!doc) return

  const nodes = Array.from(doc.querySelectorAll('h2[id], h3[id]'))
  const list: IndexedEntry[] = []
  const catCount = new Map<string, { id: string; label: string; count: number }>()
  let currentCat = { id: 'general', label: isEn.value ? 'General' : '通用' }

  for (const el of nodes) {
    if (el.closest('.ms-err-lookup')) continue
    const title = cleanHeading(el)
    if (!title) continue
    if (el.tagName === 'H2') {
      currentCat = { id: el.id, label: title }
      catCount.set(el.id, { id: el.id, label: title, count: 0 })
      // Also index H2 tables/direct sections if no H3 follows immediately
      const nextEl = el.nextElementSibling
      if (nextEl && !nextEl.matches('h3')) {
        const snippet = cleanSnippet(nextEl).slice(0, 140)
        list.push({
          id: el.id,
          title,
          category: currentCat.label,
          categoryId: currentCat.id,
          snippet,
          searchText: `${title} ${snippet}`.toLowerCase(),
        })
        const c = catCount.get(el.id)
        if (c) c.count += 1
      }
    } else if (el.tagName === 'H3') {
      let snippet = ''
      let sib = el.nextElementSibling
      let collected = 0
      while (sib && !sib.matches('h2, h3') && collected < 2) {
        const txt = cleanSnippet(sib)
        if (txt) {
          snippet += (snippet ? ' ' : '') + txt
          collected += 1
        }
        sib = sib.nextElementSibling
      }
      const trimmed = snippet.slice(0, 160)
      list.push({
        id: el.id,
        title,
        category: currentCat.label,
        categoryId: currentCat.id,
        snippet: trimmed,
        searchText: `${currentCat.label} ${title} ${trimmed}`.toLowerCase(),
      })
      const c = catCount.get(currentCat.id)
      if (c) c.count += 1
    }
  }

  entries.value = list
  categories.value = Array.from(catCount.values()).filter((c) => c.count > 0)
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  const tokens = q ? q.split(/\s+/).filter(Boolean) : []
  return entries.value.filter((item) => {
    if (activeCategory.value !== 'ALL' && item.categoryId !== activeCategory.value) return false
    if (!tokens.length) return true
    return tokens.every((tk) => item.searchText.includes(tk))
  })
})

const showResults = computed(() => query.value.trim().length > 0 || activeCategory.value !== 'ALL')

function syncUrlQuery(val: string) {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  if (val.trim()) url.searchParams.set('q', val.trim())
  else url.searchParams.delete('q')
  window.history.replaceState(window.history.state, '', url.toString())
}

watch(query, (val) => syncUrlQuery(val))

function jumpTo(id: string) {
  if (typeof document === 'undefined') return
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`)
  target.classList.remove('ms-err-flash')
  void target.offsetWidth
  target.classList.add('ms-err-flash')
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) query.value = q
  }
  nextTick(() => {
    scanPageHeadings()
    setTimeout(scanPageHeadings, 120)
  })
})

watch(
  () => route.path,
  () => {
    activeCategory.value = 'ALL'
    nextTick(() => scanPageHeadings())
  },
)
</script>

<template>
  <div class="ms-err-lookup" role="search" :aria-label="copy.title">
    <div class="ms-err-bar">
      <svg class="ms-err-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
      </svg>
      <input
        v-model="query"
        type="search"
        class="ms-err-input"
        :placeholder="copy.placeholder"
        :aria-label="copy.title"
      />
      <button v-if="query" type="button" class="ms-err-clear" @click="query = ''">{{ copy.clear }}</button>
    </div>

    <div v-if="categories.length" class="ms-err-chips" role="tablist">
      <button
        type="button"
        role="tab"
        :aria-selected="activeCategory === 'ALL'"
        :class="['ms-err-chip', { active: activeCategory === 'ALL' }]"
        @click="activeCategory = 'ALL'"
      >
        {{ copy.all }} <span>{{ entries.length }}</span>
      </button>
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        role="tab"
        :aria-selected="activeCategory === cat.id"
        :class="['ms-err-chip', { active: activeCategory === cat.id }]"
        @click="activeCategory = cat.id"
      >
        {{ cat.label }} <span>{{ cat.count }}</span>
      </button>
    </div>

    <div v-if="showResults" class="ms-err-results">
      <div class="ms-err-count">{{ copy.matches(filtered.length) }}</div>
      <ul v-if="filtered.length" class="ms-err-list">
        <li v-for="item in filtered.slice(0, 14)" :key="item.id">
          <button type="button" class="ms-err-item" @click="jumpTo(item.id)">
            <span class="ms-err-item-top">
              <span class="ms-err-cat">{{ item.category }}</span>
              <strong>{{ item.title }}</strong>
              <span class="ms-err-go">{{ copy.jump }} →</span>
            </span>
            <span v-if="item.snippet" class="ms-err-snip">{{ item.snippet }}</span>
          </button>
        </li>
      </ul>
      <p v-else class="ms-err-empty">{{ copy.empty }}</p>
    </div>
  </div>
</template>

<style scoped>
.ms-err-lookup {
  margin: 18px 0 24px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.ms-err-bar {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 0 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  transition: border-color 0.2s;
}

.ms-err-bar:focus-within {
  border-color: var(--vp-c-brand-1);
}

.ms-err-icon {
  flex: none;
  color: var(--vp-c-text-3);
}

.ms-err-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  border: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 14px;
  outline: none;
}

.ms-err-clear {
  padding: 2px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  cursor: pointer;
}

.ms-err-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.ms-err-chip {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s,
    background-color 0.15s;
}

.ms-err-chip span {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  opacity: 0.7;
}

.ms-err-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.ms-err-chip.active {
  border-color: var(--vp-button-brand-bg);
  background: var(--vp-button-brand-bg);
  color: #fff;
}

.ms-err-results {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}

.ms-err-count {
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.ms-err-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.ms-err-list li {
  margin: 0 !important;
}

.ms-err-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s;
}

.ms-err-item:hover {
  border-color: var(--vp-c-brand-1);
}

.ms-err-item-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.ms-err-cat {
  padding: 1px 7px;
  border-radius: 4px;
  font-size: 11px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ms-err-go {
  margin-left: auto;
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.ms-err-snip {
  font-size: 12px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ms-err-empty {
  margin: 4px 0 0 !important;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>

<style>
.ms-err-flash {
  border-radius: 6px;
  animation: ms-err-pulse 1.4s ease;
}

@keyframes ms-err-pulse {
  0% {
    background: var(--vp-c-brand-soft);
  }
  100% {
    background: transparent;
  }
}
</style>
