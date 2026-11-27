<template>
  <div class="fac-bar-chart-wrapper">
    <div class="chart-controls-bar">
      <div class="metric-tabs">
        <button
          type="button"
          :class="['m-tab', { active: activeMetric === 'sessoes' }]"
          @click="activeMetric = 'sessoes'"
        >
          🎮 Sessões
        </button>
        <button
          type="button"
          :class="['m-tab', { active: activeMetric === 'salas' }]"
          @click="activeMetric = 'salas'"
        >
          🥽 Salas
        </button>
        <button
          type="button"
          :class="['m-tab', { active: activeMetric === 'tempo' }]"
          @click="activeMetric = 'tempo'"
        >
          ⏱️ Tempo
        </button>
        <button
          type="button"
          :class="['m-tab', { active: activeMetric === 'acoes' }]"
          @click="activeMetric = 'acoes'"
        >
          ⚡ Ações
        </button>
      </div>

      <div class="activity-filter-toggle">
        <button
          type="button"
          :class="['act-toggle-btn', { active: apenasAtivos }]"
          @click="apenasAtivos = true"
        >
          Só ativos
        </button>
        <button
          type="button"
          :class="['act-toggle-btn', { active: !apenasAtivos }]"
          @click="apenasAtivos = false"
        >
          Todos ({{ facilitadores.length }})
        </button>
      </div>
    </div>

    <div v-if="chartItems.length > 0" class="bars-container">
      <button
        v-for="fac in chartItems"
        :key="fac.id"
        type="button"
        class="bar-row-item"
        :class="{
          'is-zero': fac.rawValue === 0,
          'is-selected': selectedId && selectedId === fac.id
        }"
        @click="emit('select-facilitador', fac)"
      >
        <div class="bar-user-col">
          <div class="bar-avatar notranslate" translate="no">
            {{ (fac.nome || 'F').charAt(0).toUpperCase() }}
          </div>
          <div class="bar-user-meta">
            <span class="bar-user-name notranslate" translate="no" :title="fac.nome">{{ fac.nome }}</span>
            <span class="bar-user-sub">
              {{ fac.salasCriadas }} {{ pluralizar(fac.salasCriadas, 'sala', 'salas') }} &bull;
              {{ fac.sessoesExecutadas }} {{ pluralizar(fac.sessoesExecutadas, 'sessão', 'sessões') }}
            </span>
          </div>
        </div>

        <div class="bar-track-col">
          <div class="bar-track-bg">
            <div
              class="bar-fill-dynamic"
              :style="{
                width: `${fac.percentual}%`,
                background: getBarGradient(fac.index)
              }"
            ></div>
          </div>
        </div>

        <div class="bar-value-col">
          <span class="bar-final-val">{{ fac.displayValue }}</span>
          <span class="bar-drill-arrow">&rarr;</span>
        </div>
      </button>
    </div>

    <div v-else class="empty-chart-state">
      <span class="empty-icon">👨‍🏫</span>
      <p>
        {{ apenasAtivos ? 'Nenhum facilitador com atividade nesta métrica.' : 'Nenhum facilitador com salas ou sessões vinculadas.' }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { formatarDuracao, pluralizar } from '../../../services/resultadosService'

const props = defineProps({
  facilitadores: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['select-facilitador'])

const activeMetric = ref('sessoes')
const apenasAtivos = ref(false)

const chartItems = computed(() => {
  if (!props.facilitadores || props.facilitadores.length === 0) return []

  const rawList = [...props.facilitadores].map((f, idx) => {
    let rawValue = 0
    let displayValue = ''

    if (activeMetric.value === 'sessoes') {
      rawValue = f.sessoesExecutadas || 0
      displayValue = `${rawValue} ${pluralizar(rawValue, 'sessão', 'sessões')}`
    } else if (activeMetric.value === 'salas') {
      rawValue = f.salasCriadas || 0
      displayValue = `${rawValue} ${pluralizar(rawValue, 'sala', 'salas')}`
    } else if (activeMetric.value === 'tempo') {
      rawValue = f.tempoTotalSegundos || 0
      displayValue = formatarDuracao(rawValue)
    } else if (activeMetric.value === 'acoes') {
      rawValue = f.totalIntents || 0
      displayValue = `${rawValue} ${pluralizar(rawValue, 'ação', 'ações')}`
    }

    return {
      ...f,
      index: idx,
      rawValue,
      displayValue
    }
  })

  rawList.sort((a, b) => b.rawValue - a.rawValue)

  const filtered = apenasAtivos.value ? rawList.filter((r) => r.rawValue > 0) : rawList
  const maxVal = Math.max(...filtered.map((r) => r.rawValue), 1)

  return filtered.map((item) => ({
    ...item,
    percentual: item.rawValue === 0 ? 0 : Math.max(4, Math.round((item.rawValue / maxVal) * 100))
  }))
})

const getBarGradient = (idx) => {
  const gradients = [
    'linear-gradient(90deg, #0071e3 0%, #3b82f6 100%)',
    'linear-gradient(90deg, #059669 0%, #10b981 100%)',
    'linear-gradient(90deg, #7c3aed 0%, #8b5cf6 100%)',
    'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)',
    'linear-gradient(90deg, #0891b2 0%, #06b6d4 100%)'
  ]
  return gradients[idx % gradients.length]
}
</script>

<style scoped>
.fac-bar-chart-wrapper {
  width: 100%;
}

.chart-controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
}

.metric-tabs {
  display: flex;
  flex-wrap: wrap;
  background: rgba(241, 245, 249, 0.85);
  padding: 3px;
  border-radius: 10px;
  gap: 3px;
  border: 1px solid rgba(226, 232, 240, 0.85);
}

.m-tab {
  border: none;
  background: transparent;
  padding: 5px 10px;
  border-radius: 7px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
}

.m-tab.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.activity-filter-toggle {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  gap: 2px;
}

.act-toggle-btn {
  border: none;
  background: transparent;
  padding: 4px 9px;
  border-radius: 7px;
  font-size: 0.71rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.act-toggle-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}

.bars-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 256px;
  overflow-y: auto;
  padding-right: 4px;
}

.bars-container::-webkit-scrollbar {
  width: 5px;
}
.bars-container::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.45);
  border-radius: 9999px;
}

.bar-row-item {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: 185px 1fr 112px;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(248, 250, 252, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.85);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
}

.bar-row-item.is-zero {
  opacity: 0.68;
}

.bar-row-item:hover {
  opacity: 1;
  background: #ffffff;
  border-color: #93c5fd;
}

.bar-row-item.is-selected {
  opacity: 1;
  background: #eff6ff;
  border-color: #0071e3;
}

.bar-user-col {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.bar-avatar {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0071e3, #10b981);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.84rem;
  flex-shrink: 0;
}

.bar-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.bar-user-name {
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-user-sub {
  font-size: 0.7rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-track-col {
  width: 100%;
}

.bar-track-bg {
  width: 100%;
  height: 11px;
  background: rgba(226, 232, 240, 0.85);
  border-radius: 9999px;
  overflow: hidden;
}

.bar-fill-dynamic {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.bar-value-col {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.bar-final-val {
  font-size: 0.8rem;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
}

.bar-row-item.is-zero .bar-final-val {
  color: #64748b;
  font-weight: 600;
}

.bar-drill-arrow {
  color: #0071e3;
  font-weight: 800;
  font-size: 0.88rem;
}

@media (max-width: 768px) {
  .bar-row-item {
    grid-template-columns: 1fr auto;
    gap: 8px;
  }
  .bar-track-col {
    grid-column: 1 / -1;
  }
}

.empty-chart-state {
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
  .metric-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .m-tab {
    text-align: center;
    padding: 6px 4px;
  }
  .activity-filter-toggle {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
