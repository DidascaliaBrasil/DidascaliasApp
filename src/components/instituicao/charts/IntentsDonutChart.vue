<template>
  <div class="donut-chart-glass-wrapper">
    <!-- Barra empilhada das 4 Dimensões Pedagógicas -->
    <div v-if="categoriasVisiveis.length > 0" class="pedagogical-strip">
      <div class="pedagogical-stacked-bar" aria-label="Distribuição por dimensão pedagógica">
        <div
          v-for="cat in categoriasVisiveis"
          :key="cat.id"
          class="ped-bar-seg"
          :style="{ width: `${cat.percentual}%`, backgroundColor: cat.color }"
          :title="`${cat.label}: ${cat.quantidade} (${cat.percentual}%)`"
        ></div>
      </div>
      <div class="pedagogical-legend-row">
        <span v-for="cat in categoriasVisiveis" :key="cat.id" class="ped-legend-item">
          <span class="ped-dot" :style="{ backgroundColor: cat.color }"></span>
          <span class="ped-name">{{ cat.shortLabel }}</span>
          <strong class="ped-pct">{{ cat.percentual }}%</strong>
        </span>
      </div>
    </div>

    <div v-if="items.length > 0" class="donut-content-layout">
      <!-- SVG Donut Chart (stroke-linecap="butt" elimina sobreposição de hitbox e flicker) -->
      <div class="donut-svg-container">
        <svg viewBox="0 0 220 220" class="donut-svg" @mouseleave="hoveredSliceKey = null">
          <circle
            cx="110"
            cy="110"
            r="70"
            fill="transparent"
            stroke="rgba(226, 232, 240, 0.6)"
            stroke-width="22"
          />

          <circle
            v-for="slice in slices"
            :key="slice.key"
            cx="110"
            cy="110"
            r="70"
            fill="transparent"
            :stroke="slice.color"
            :stroke-width="activeSliceKey === slice.key ? 25 : 22"
            :stroke-dasharray="`${slice.strokeLength} ${circumference}`"
            :stroke-dashoffset="-slice.strokeOffset"
            stroke-linecap="butt"
            class="donut-slice"
            :class="{
              'is-hovered': activeSliceKey === slice.key,
              'has-dimmed': activeSliceKey !== null && activeSliceKey !== slice.key
            }"
            @mouseenter="hoveredSliceKey = slice.key"
            @click="onSliceClick(slice)"
          />

          <g class="donut-center-group" pointer-events="none">
            <text x="110" y="99" text-anchor="middle" class="donut-center-val">
              {{ centerDisplay.value }}
            </text>
            <text x="110" y="119" text-anchor="middle" class="donut-center-lbl">
              {{ centerDisplay.label }}
            </text>
            <text
              x="110"
              y="136"
              text-anchor="middle"
              class="donut-center-pct"
              :fill="centerDisplay.color"
            >
              {{ centerDisplay.sub }}
            </text>
          </g>
        </svg>
      </div>

      <!-- Lista lateral com altura controlada e click-to-filter -->
      <div class="donut-legend-panel">
        <div class="donut-legend-toolbar">
          <span class="legend-toolbar-hint">
            {{ selectedIntent ? `Filtro: ${selectedIntent}` : 'Clique em uma ação para filtrar' }}
          </span>
          <div v-if="items.length > TOP_LIMIT" class="legend-toggle-pills">
            <button
              type="button"
              :class="['legend-toggle-btn', { active: !mostrarTodas }]"
              @click="mostrarTodas = false"
            >
              Top {{ TOP_LIMIT }}
            </button>
            <button
              type="button"
              :class="['legend-toggle-btn', { active: mostrarTodas }]"
              @click="mostrarTodas = true"
            >
              Todas ({{ items.length }})
            </button>
          </div>
        </div>

        <div class="donut-legend-list" @mouseleave="hoveredItemLabel = null">
          <button
            v-for="(item, idx) in visibleItems"
            :key="item.label"
            type="button"
            :class="[
              'donut-legend-row',
              {
                'is-active': hoveredItemLabel === item.label,
                'is-selected': selectedIntent === item.label
              }
            ]"
            @mouseenter="hoveredItemLabel = item.label"
            @click="emit('select-intent', item.label)"
          >
            <div class="legend-left">
              <span class="legend-rank">{{ idx + 1 }}</span>
              <span class="legend-icon-badge" :style="{ backgroundColor: item.bg, color: item.color }">
                {{ item.icon }}
              </span>
              <div class="legend-texts">
                <span class="legend-name" :title="item.label">{{ item.label }}</span>
                <div class="legend-bar-track">
                  <div
                    class="legend-bar-fill"
                    :style="{
                      width: `${item.percentual}%`,
                      backgroundColor: item.color
                    }"
                  ></div>
                </div>
              </div>
            </div>

            <div class="legend-right">
              <span class="legend-count" :style="{ color: item.color }">{{ item.quantidade }}x</span>
              <span class="legend-pct">{{ item.percentual }}%</span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <div v-else class="donut-empty-state">
      <span class="empty-icon">📊</span>
      <p>Nenhuma intervenção foi registrada nas simulações deste recorte.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CATEGORIAS_PEDAGOGICAS, pluralizar } from '../../../services/resultadosService'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  categorias: {
    type: Array,
    default: () => []
  },
  total: {
    type: Number,
    default: 0
  },
  selectedIntent: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['select-intent'])

const TOP_LIMIT = 6
const OTHER_SLICE_KEY = '__OUTRAS__'

const mostrarTodas = ref(false)
const hoveredSliceKey = ref(null)
const hoveredItemLabel = ref(null)

const radius = 70
const circumference = 2 * Math.PI * radius

const totalAcoes = computed(() => {
  if (props.total > 0) return props.total
  return props.items.reduce((acc, cur) => acc + (cur.quantidade || 0), 0)
})

const categoriasVisiveis = computed(() => {
  if (props.categorias && props.categorias.length > 0) {
    return props.categorias.filter((c) => c.quantidade > 0)
  }
  const counts = { acolhimento: 0, mediacao: 0, gestao: 0, contencao: 0 }
  for (const item of props.items) {
    const cat = item.categoria || 'mediacao'
    counts[cat] = (counts[cat] || 0) + (item.quantidade || 0)
  }
  const tot = totalAcoes.value
  return Object.values(CATEGORIAS_PEDAGOGICAS)
    .map((cat) => ({
      ...cat,
      quantidade: counts[cat.id] || 0,
      percentual: tot > 0 ? Math.round(((counts[cat.id] || 0) / tot) * 100) : 0
    }))
    .filter((c) => c.quantidade > 0)
})

const topItems = computed(() => props.items.slice(0, TOP_LIMIT))
const topLabelsSet = computed(() => new Set(topItems.value.map((i) => i.label)))
const visibleItems = computed(() => (mostrarTodas.value ? props.items : topItems.value))

const sliceGroups = computed(() => {
  if (props.items.length <= TOP_LIMIT) {
    return props.items.map((item) => ({
      key: item.label,
      label: item.label,
      quantidade: item.quantidade || 0,
      percentual: item.percentual,
      color: item.color
    }))
  }

  const head = topItems.value.map((item) => ({
    key: item.label,
    label: item.label,
    quantidade: item.quantidade || 0,
    percentual: item.percentual,
    color: item.color
  }))

  const tail = props.items.slice(TOP_LIMIT)
  const tailQty = tail.reduce((acc, cur) => acc + (cur.quantidade || 0), 0)
  const tailPct = totalAcoes.value > 0 ? ((tailQty / totalAcoes.value) * 100).toFixed(1) : '0'

  return [
    ...head,
    {
      key: OTHER_SLICE_KEY,
      label: `Outras (${tail.length} ${pluralizar(tail.length, 'tipo', 'tipos')})`,
      quantidade: tailQty,
      percentual: tailPct,
      color: '#94a3b8'
    }
  ]
})

const slices = computed(() => {
  const tot = totalAcoes.value
  if (tot <= 0) return []

  const gap = sliceGroups.value.length > 1 ? 3 : 0
  let accumulatedOffset = 0

  return sliceGroups.value.map((group) => {
    const ratio = (group.quantidade || 0) / tot
    const rawLen = ratio * circumference
    const strokeLength = rawLen > gap ? rawLen - gap : rawLen
    const sliceData = {
      ...group,
      strokeLength: Math.max(0, strokeLength),
      strokeOffset: accumulatedOffset
    }
    accumulatedOffset += rawLen
    return sliceData
  })
})

const activeSliceKey = computed(() => {
  if (hoveredItemLabel.value) {
    return topLabelsSet.value.has(hoveredItemLabel.value) ? hoveredItemLabel.value : OTHER_SLICE_KEY
  }
  if (hoveredSliceKey.value) return hoveredSliceKey.value
  if (props.selectedIntent) {
    return topLabelsSet.value.has(props.selectedIntent) ? props.selectedIntent : OTHER_SLICE_KEY
  }
  return null
})

const onSliceClick = (slice) => {
  if (slice.key === OTHER_SLICE_KEY) {
    mostrarTodas.value = !mostrarTodas.value
    return
  }
  emit('select-intent', slice.key)
}

const centerDisplay = computed(() => {
  const focusLabel = hoveredItemLabel.value || (hoveredSliceKey.value && hoveredSliceKey.value !== OTHER_SLICE_KEY ? hoveredSliceKey.value : null) || props.selectedIntent
  if (focusLabel) {
    const found = props.items.find((i) => i.label === focusLabel)
    if (found) {
      return {
        value: found.quantidade,
        label: found.label.length > 15 ? `${found.label.slice(0, 14)}…` : found.label,
        sub: `${found.percentual}% do total`,
        color: found.color
      }
    }
  }
  if (hoveredSliceKey.value === OTHER_SLICE_KEY) {
    const group = sliceGroups.value.find((g) => g.key === OTHER_SLICE_KEY)
    if (group) {
      return {
        value: group.quantidade,
        label: 'Outras ações',
        sub: `${group.percentual}% do total`,
        color: '#475569'
      }
    }
  }
  return {
    value: totalAcoes.value,
    label: 'Ações no VR',
    sub: `${props.items.length} ${pluralizar(props.items.length, 'tipo de ação', 'tipos de ação')}`,
    color: '#0071e3'
  }
})
</script>

<style scoped>
.donut-chart-glass-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pedagogical-strip {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.75);
}

.pedagogical-stacked-bar {
  display: flex;
  width: 100%;
  height: 8px;
  border-radius: 9999px;
  overflow: hidden;
  background: rgba(226, 232, 240, 0.65);
  gap: 2px;
}

.ped-bar-seg {
  height: 100%;
  transition: width 0.45s ease;
}

.pedagogical-legend-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.ped-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  color: #475569;
}

.ped-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.ped-pct {
  color: #0f172a;
}

.donut-content-layout {
  display: grid;
  grid-template-columns: 184px 1fr;
  align-items: center;
  gap: 18px;
}

@media (max-width: 768px) {
  .donut-content-layout {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 14px;
  }
}

.donut-svg-container {
  width: 180px;
  height: 180px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.donut-slice {
  cursor: pointer;
  transition: opacity 0.16s ease, stroke-width 0.16s ease;
}

.donut-slice.has-dimmed {
  opacity: 0.3;
}

.donut-center-group {
  transform: rotate(90deg);
  transform-origin: 110px 110px;
}

.donut-center-val {
  font-size: 1.6rem;
  font-weight: 800;
  fill: #0f172a;
  letter-spacing: -0.5px;
}

.donut-center-lbl {
  font-size: 0.68rem;
  font-weight: 700;
  fill: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.donut-center-pct {
  font-size: 0.7rem;
  font-weight: 800;
}

.donut-legend-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  width: 100%;
}

.donut-legend-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.legend-toolbar-hint {
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
}

.legend-toggle-pills {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  gap: 2px;
}

.legend-toggle-btn {
  border: none;
  background: transparent;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 0.71rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.legend-toggle-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}

.donut-legend-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 236px;
  overflow-y: auto;
  padding-right: 4px;
}

.donut-legend-list::-webkit-scrollbar {
  width: 5px;
}
.donut-legend-list::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.45);
  border-radius: 9999px;
}

.donut-legend-row {
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 10px;
  border-radius: 11px;
  background: rgba(248, 250, 252, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.85);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.donut-legend-row:hover,
.donut-legend-row.is-active {
  background: #ffffff;
  border-color: #93c5fd;
}

.donut-legend-row.is-selected {
  background: #eff6ff;
  border-color: #0071e3;
}

.legend-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.legend-rank {
  font-size: 0.7rem;
  font-weight: 700;
  color: #94a3b8;
  width: 14px;
  text-align: center;
  flex-shrink: 0;
}

.legend-icon-badge {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.legend-texts {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.legend-name {
  font-size: 0.81rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.legend-bar-track {
  width: 100%;
  max-width: 170px;
  height: 4px;
  background: rgba(226, 232, 240, 0.8);
  border-radius: 9999px;
  overflow: hidden;
}

.legend-bar-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.45s ease;
}

.legend-right {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-left: 10px;
  flex-shrink: 0;
}

.legend-count {
  font-size: 0.83rem;
  font-weight: 800;
}

.legend-pct {
  font-size: 0.7rem;
  font-weight: 600;
  color: #64748b;
  min-width: 34px;
  text-align: right;
}

.donut-empty-state {
  text-align: center;
  padding: 32px 16px;
  color: #94a3b8;
}

.empty-icon {
  font-size: 2rem;
  display: block;
  margin-bottom: 8px;
}

@media (max-width: 480px) {
  .donut-svg-container {
    width: 156px;
    height: 156px;
  }
  .donut-legend-row {
    padding: 6px 8px;
  }
  .legend-right {
    margin-left: 6px;
    gap: 4px;
  }
}
</style>
