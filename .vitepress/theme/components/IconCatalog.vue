<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onBeforeUnmount, ref } from 'vue'
import { MS_UI_ICONS, type MsUiIconItem } from '../data/ms-ui-icons'

type FilterMode = 'all' | 'line' | 'fill'
type CopyMode = 'tag' | 'name'

const { lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const query = ref('')
const filterMode = ref<FilterMode>('all')
const copyMode = ref<CopyMode>('tag')
const copiedName = ref('')
let copyTimer: ReturnType<typeof setTimeout> | null = null

const labels = computed(() =>
  isEn.value
    ? {
        searchPlaceholder: 'Search icon name or alias (e.g. user, check, trash)…',
        all: 'All',
        line: 'Linear',
        fill: 'Solid (-fill)',
        copyTag: 'Copy <ms-icon>',
        copyName: 'Copy name',
        copied: 'Copied',
        empty: 'No icons match your filter.',
        count: (shown: number, total: number) => `${shown} / ${total} icons`,
      }
    : {
        searchPlaceholder: '搜索图标名或别名（如 user、check、trash、home）…',
        all: '全部',
        line: '线性',
        fill: '实心 (-fill)',
        copyTag: '复制标签',
        copyName: '复制名称',
        copied: '已复制',
        empty: '没有匹配的图标，换个关键词试试。',
        count: (shown: number, total: number) => `共 ${shown} / ${total} 个图标`,
      },
)

const filteredIcons = computed<MsUiIconItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  return MS_UI_ICONS.filter((item) => {
    if (filterMode.value === 'line' && item.fill) return false
    if (filterMode.value === 'fill' && !item.fill) return false
    if (!q) return true
    if (item.name.toLowerCase().includes(q)) return true
    return item.aliases.some((alias) => alias.toLowerCase().includes(q))
  })
})

function glyph(code: string): string {
  return String.fromCodePoint(parseInt(code, 16))
}

function copyText(name: string): string {
  return copyMode.value === 'tag' ? `<ms-icon name="${name}" />` : name
}

async function onCopy(item: MsUiIconItem): Promise<void> {
  const text = copyText(item.name)
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      throw new Error('clipboard unavailable')
    }
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copiedName.value = item.name
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedName.value = ''
    copyTimer = null
  }, 1400)
}

onBeforeUnmount(() => {
  if (copyTimer) {
    clearTimeout(copyTimer)
    copyTimer = null
  }
})
</script>

<template>
  <div class="ms-icon-catalog">
    <div class="ms-icon-catalog__controls">
      <input
        v-model="query"
        class="ms-icon-catalog__search"
        type="search"
        :placeholder="labels.searchPlaceholder"
        :aria-label="labels.searchPlaceholder"
      />
      <div class="ms-icon-catalog__toolbar">
        <div class="ms-icon-catalog__pills" role="tablist">
          <button
            type="button"
            class="ms-icon-catalog__pill"
            :class="{ 'is-active': filterMode === 'all' }"
            @click="filterMode = 'all'"
          >
            {{ labels.all }}
          </button>
          <button
            type="button"
            class="ms-icon-catalog__pill"
            :class="{ 'is-active': filterMode === 'line' }"
            @click="filterMode = 'line'"
          >
            {{ labels.line }}
          </button>
          <button
            type="button"
            class="ms-icon-catalog__pill"
            :class="{ 'is-active': filterMode === 'fill' }"
            @click="filterMode = 'fill'"
          >
            {{ labels.fill }}
          </button>
        </div>

        <div class="ms-icon-catalog__right">
          <div class="ms-icon-catalog__pills">
            <button
              type="button"
              class="ms-icon-catalog__pill"
              :class="{ 'is-active': copyMode === 'tag' }"
              @click="copyMode = 'tag'"
            >
              {{ labels.copyTag }}
            </button>
            <button
              type="button"
              class="ms-icon-catalog__pill"
              :class="{ 'is-active': copyMode === 'name' }"
              @click="copyMode = 'name'"
            >
              {{ labels.copyName }}
            </button>
          </div>
          <span class="ms-icon-catalog__count">
            {{ labels.count(filteredIcons.length, MS_UI_ICONS.length) }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="filteredIcons.length > 0" class="ms-icon-catalog__grid">
      <button
        v-for="item in filteredIcons"
        :key="item.name"
        type="button"
        class="ms-icon-catalog__tile"
        :class="{ 'is-copied': copiedName === item.name }"
        :title="copyText(item.name)"
        @click="onCopy(item)"
      >
        <span class="ms-icon-catalog__glyph" aria-hidden="true">{{ glyph(item.code) }}</span>
        <span class="ms-icon-catalog__name">{{ item.name }}</span>
        <span v-if="copiedName === item.name" class="ms-icon-catalog__badge">
          {{ labels.copied }}
        </span>
      </button>
    </div>
    <p v-else class="ms-icon-catalog__empty">{{ labels.empty }}</p>
  </div>
</template>

<style scoped>
@font-face {
  font-family: 'ms-ui-catalog-icons';
  src: url('/demo/uni_modules/ms-ui/static/web/fonts/ms-icons.woff2?v=2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.ms-icon-catalog {
  margin: 16px 0 24px;
}

.ms-icon-catalog__controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.ms-icon-catalog__search {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-1);
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s ease;
}

.ms-icon-catalog__search:focus {
  border-color: var(--vp-c-brand-1);
}

.ms-icon-catalog__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ms-icon-catalog__right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.ms-icon-catalog__pills {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 3px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.ms-icon-catalog__pill {
  padding: 4px 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ms-icon-catalog__pill:hover {
  color: var(--vp-c-text-1);
}

.ms-icon-catalog__pill.is-active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.ms-icon-catalog__count {
  font-size: 12px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.ms-icon-catalog__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
  gap: 8px;
}

.ms-icon-catalog__tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 76px;
  padding: 10px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
}

.ms-icon-catalog__tile:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}

.ms-icon-catalog__tile:active {
  transform: scale(0.97);
}

.ms-icon-catalog__tile.is-copied {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ms-icon-catalog__glyph {
  font-family: 'ms-ui-catalog-icons';
  font-size: 22px;
  line-height: 1;
  color: var(--vp-c-text-1);
}

.ms-icon-catalog__name {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  line-height: 1.25;
  color: var(--vp-c-text-2);
}

.ms-icon-catalog__badge {
  position: absolute;
  top: 4px;
  right: 4px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 10px;
  line-height: 1.3;
}

.ms-icon-catalog__empty {
  padding: 24px 0;
  text-align: center;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
</style>
