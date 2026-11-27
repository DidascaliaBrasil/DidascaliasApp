<template>
  <div class="timeline-chart-wrapper">
    <div v-if="series.length > 0" class="timeline-container">
      <!-- Controles de Métrica + Tooltip Estável -->
      <div class="timeline-summary-bar">
        <div class="tl-metric-tabs">
          <button
            type="button"
            :class="['tl-tab', { active: metrica === 'sessoes' }]"
            @click="metrica = 'sessoes'"
          >
            Sessões
          </button>
          <button
            type="button"
            :class="['tl-tab', { active: metrica === 'acoes' }]"
            @click="metrica = 'acoes'"
          >
            Intervenções
          </button>
          <button
            type="button"
            :class="['tl-tab', { active: metrica === 'tempo' }]"
            @click="metrica = 'tempo'"
          >
            Tempo (min)
          </button>
        </div>

        <div class="timeline-tooltip-slot">
          <span class="timeline-tooltip-badge" :class="{ 'is-visible': !!hoveredPoint }">
            <template v-if="hoveredPoint">
              📅 {{ hoveredPoint.data }}:
              <strong>{{ hoveredPoint.sessoes }}</strong> {{ pluralizar(hoveredPoint.sessoes, 'sessão', 'sessões') }}
              &bull; {{ hoveredPoint.totalIntents }} ações
            </template>
          </span>
        </div>
      </div>

      <!-- SVG Proporcional (sem preserveAspectRatio="none" -> zero distorção) -->
      <div class="svg-timeline-box">
        <svg viewBox="0 0 600 185" class="timeline-svg" @mouseleave="hoveredIndex = null">
          <defs>
            <linearGradient id="tl-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0071e3" stop-opacity="0.3" />
              <stop offset="100%" stop-color="#0071e3" stop-opacity="0.01" />
            </linearGradient>
            <linearGradient id="tl-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#0071e3" />
              <stop offset="50%" stop-color="#10b981" />
              <stop offset="100%" stop-color="#8b5cf6" />
            </linearGradient>
          </defs>

          <!-- Linhas horizontais -->
          <line x1="36" y1="30" x2="564" y2="30" stroke="rgba(226, 232, 240, 0.7)" stroke-dasharray="4 4" />
          <line x1="36" y1="84" x2="564" y2="84" stroke="rgba(226, 232, 240, 0.7)" stroke-dasharray="4 4" />
          <line x1="36" y1="138" x2="564" y2="138" stroke="rgba(203, 213, 225, 0.9)" />

          <path :d="areaPathD" fill="url(#tl-area-grad)" />
          <path
            :d="linePathD"
            fill="none"
            stroke="url(#tl-line-grad)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <!-- Pontos, Labels X e Hitbox Vertical Larga (zero flicker no hover) -->
          <g v-for="(pt, idx) in points" :key="pt.data">
            <line
              v-if="hoveredIndex === idx"
              :x1="pt.x"
              y1="14"
              :x2="pt.x"
              y2="138"
              stroke="#0071e3"
              stroke-width="1.5"
              stroke-dasharray="3 3"
              pointer-events="none"
            />

            <text
              :x="pt.x"
              :y="Math.max(14, pt.y - 11)"
              text-anchor="middle"
              class="point-val-label"
              :class="{ 'is-active': hoveredIndex === idx }"
              pointer-events="none"
            >
              {{ pt.valorDisplay }}
            </text>

            <circle
              :cx="pt.x"
              :cy="pt.y"
              :r="hoveredIndex === idx ? 6.5 : 5"
              fill="#ffffff"
              :stroke="hoveredIndex === idx ? '#10b981' : '#0071e3'"
              stroke-width="2.5"
              pointer-events="none"
            />

            <text
              v-if="pt.mostrarLabel"
              :x="pt.x"
              y="164"
              :text-anchor="pt.textAnchor"
              class="axis-svg-label"
              :class="{ 'is-highlight': hoveredIndex === idx }"
              pointer-events="none"
            >
              {{ pt.data }}
            </text>

            <!-- Retângulo invisível cobrindo toda a coluna do ponto -->
            <rect
              :x="pt.hitX"
              y="0"
              :width="pt.hitW"
              height="185"
              fill="transparent"
              class="hit-column"
              @mouseenter="hoveredIndex = idx"
            />
          </g>
        </svg>
      </div>

      <!-- Mini-métricas analíticas no rodapé -->
      <div class="timeline-metrics-footer">
        <div class="tl-metric-pill">
          <span class="tl-m-label">Pico diário</span>
          <span class="tl-m-val">
            {{ picoDiario.valorDisplay }} {{ unidadeMetrica }} ({{ picoDiario.data }})
          </span>
        </div>
        <div class="tl-metric-pill">
          <span class="tl-m-label">Média por dia</span>
          <span class="tl-m-val">{{ mediaPorDia }} {{ unidadeMetrica }}</span>
        </div>
        <div class="tl-metric-pill">
          <span class="tl-m-label">Tempo acumulado</span>
          <span class="tl-m-val">{{ tempoAcumuladoFormatado }}</span>
        </div>
      </div>
    </div>

    <div v-else class="empty-timeline-state">
      <span class="empty-icon">📅</span>
      <p>Ainda não há dados suficientes para gerar a série temporal.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { formatarDuracao, pluralizar } from '../../../services/resultadosService'

const props = defineProps({
  series: {
    type: Array,
    default: () => []
  }
})

const metrica = ref('sessoes')
const hoveredIndex = ref(null)

const getValorItem = (item) => {
  if (metrica.value === 'acoes') return item.totalIntents || 0
  if (metrica.value === 'tempo') return Math.round((item.tempoTotalSegundos || 0) / 60)
  return item.sessoes || 0
}

const unidadeMetrica = computed(() => {
  if (metrica.value === 'acoes') return 'ações'
  if (metrica.value === 'tempo') return 'min'
  return 'sessões'
})

const hoveredPoint = computed(() => {
  if (hoveredIndex.value === null || !props.series[hoveredIndex.value]) return null
  return props.series[hoveredIndex.value]
})

const maxValor = computed(() => Math.max(...props.series.map(getValorItem), 1))

const points = computed(() => {
  const len = props.series.length
  if (len === 0) return []

  const paddingX = 48
  const widthUsable = 600 - paddingX * 2
  const max = maxValor.value
  const labelStep = len <= 6 ? 1 : Math.ceil(len / 5)

  if (len === 1) {
    const val = getValorItem(props.series[0])
    return [
      {
        ...props.series[0],
        valor: val,
        valorDisplay: val,
        x: 300,
        y: 78,
        hitX: 0,
        hitW: 600,
        textAnchor: 'middle',
        mostrarLabel: true
      }
    ]
  }

  const stepX = widthUsable / (len - 1)
  return props.series.map((item, idx) => {
    const val = getValorItem(item)
    const ratio = val / max
    const y = 128 - ratio * 88
    const x = paddingX + idx * stepX
    const hitX = idx === 0 ? 0 : x - stepX / 2
    const hitW = idx === 0 || idx === len - 1 ? stepX / 2 + paddingX : stepX
    const textAnchor = idx === 0 ? 'start' : idx === len - 1 ? 'end' : 'middle'
    const mostrarLabel = idx === 0 || idx === len - 1 || idx % labelStep === 0

    return {
      ...item,
      valor: val,
      valorDisplay: val,
      x,
      y,
      hitX,
      hitW,
      textAnchor,
      mostrarLabel
    }
  })
})

const picoDiario = computed(() => {
  if (points.value.length === 0) return { data: '-', valorDisplay: 0 }
  return points.value.reduce((best, cur) => (cur.valor >= best.valor ? cur : best), points.value[0])
})

const mediaPorDia = computed(() => {
  if (points.value.length === 0) return '0'
  const total = points.value.reduce((acc, cur) => acc + cur.valor, 0)
  return (total / points.value.length).toFixed(1)
})

const tempoAcumuladoFormatado = computed(() => {
  const seg = props.series.reduce((acc, cur) => acc + (cur.tempoTotalSegundos || 0), 0)
  return formatarDuracao(seg)
})

const linePathD = computed(() => {
  const pts = points.value
  if (pts.length === 0) return ''
  if (pts.length === 1) {
    return `M ${pts[0].x - 55} ${pts[0].y} L ${pts[0].x + 55} ${pts[0].y}`
  }

  return pts.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`
    const prev = pts[idx - 1]
    const cpX1 = prev.x + (pt.x - prev.x) / 2
    const cpX2 = prev.x + (pt.x - prev.x) / 2
    return `${acc} C ${cpX1} ${prev.y}, ${cpX2} ${pt.y}, ${pt.x} ${pt.y}`
  }, '')
})

const areaPathD = computed(() => {
  const pts = points.value
  if (pts.length === 0) return ''
  const lineD = linePathD.value
  const first = pts[0]
  const last = pts[pts.length - 1]

  if (pts.length === 1) {
    return `M ${first.x - 55} 138 L ${first.x - 55} ${first.y} L ${first.x + 55} ${first.y} L ${first.x + 55} 138 Z`
  }

  return `${lineD} L ${last.x} 138 L ${first.x} 138 Z`
})
</script>

<style scoped>
.timeline-chart-wrapper {
  width: 100%;
  overflow: hidden;
}

.timeline-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.timeline-summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 28px;
}

.tl-metric-tabs {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  gap: 2px;
}

.tl-tab {
  border: none;
  background: transparent;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.tl-tab.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}

.timeline-tooltip-slot {
  min-height: 24px;
  display: flex;
  align-items: center;
}

.timeline-tooltip-badge {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #0071e3;
  padding: 3px 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.73rem;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.timeline-tooltip-badge.is-visible {
  opacity: 1;
}

.svg-timeline-box {
  width: 100%;
}

.timeline-svg {
  width: 100%;
  height: auto;
  max-height: 195px;
  display: block;
}

.hit-column {
  cursor: pointer;
}

.point-val-label {
  font-size: 11px;
  font-weight: 700;
  fill: #64748b;
}

.point-val-label.is-active {
  fill: #0071e3;
  font-weight: 800;
}

.axis-svg-label {
  font-size: 11px;
  font-weight: 600;
  fill: #64748b;
}

.axis-svg-label.is-highlight {
  fill: #0071e3;
  font-weight: 800;
}

.timeline-metrics-footer {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(226, 232, 240, 0.75);
}

.tl-metric-pill {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(248, 250, 252, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.85);
  min-width: 0;
}

.tl-m-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
}

.tl-m-val {
  font-size: 0.79rem;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-timeline-state {
  text-align: center;
  padding: 32px 16px;
  color: #94a3b8;
}

.empty-icon {
  font-size: 2rem;
  display: block;
  margin-bottom: 8px;
}

@media (max-width: 640px) {
  .timeline-metrics-footer {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .tl-metric-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .tl-tab {
    padding: 5px 4px;
    font-size: 0.7rem;
    text-align: center;
  }
}
</style>
