<template>
  <div class="engagement-list-wrapper">
    <div v-if="salas.length > 0" class="eng-filter-bar">
      <div class="eng-filter-pills">
        <button
          type="button"
          :class="['eng-filter-btn', { active: filtroStatus === 'com-sessoes' }]"
          @click="filtroStatus = 'com-sessoes'"
        >
          Com sessões ({{ comSessoesCount }})
        </button>
        <button
          type="button"
          :class="['eng-filter-btn', { active: filtroStatus === 'todas' }]"
          @click="filtroStatus = 'todas'"
        >
          Todas ({{ salas.length }})
        </button>
        <button
          type="button"
          :class="['eng-filter-btn', { active: filtroStatus === 'sem-sessoes' }]"
          @click="filtroStatus = 'sem-sessoes'"
        >
          Sem sessões ({{ salas.length - comSessoesCount }})
        </button>
      </div>
    </div>

    <div v-if="salasFiltradas.length > 0" class="engagement-rows-scroll">
      <button
        v-for="sala in salasFiltradas"
        :key="sala.id"
        type="button"
        class="engagement-row"
        @click="$emit('select-sala', sala)"
      >
        <div class="eng-row-main">
          <div class="eng-row-title-line">
            <span class="eng-badge-type">
              {{ sala.targetType === 'grupo' ? '👥 Turma' : '👤 Individual' }}
            </span>
            <h4 class="eng-room-name notranslate" translate="no" :title="sala.roomName">
              {{ sala.roomName }}
            </h4>
            <span v-if="sala.temTEA" class="eng-cond-badge tea">TEA</span>
            <span v-if="sala.temTDAH" class="eng-cond-badge tdah">TDAH</span>
          </div>
          <span class="eng-meta-sub">
            <span class="notranslate" translate="no">{{ sala.nomeAlvo }}</span>
            &middot;
            <span class="notranslate" translate="no">{{ sala.facilitadorNome }}</span>
          </span>
        </div>

        <div class="eng-row-progress">
          <div class="eng-progress-track">
            <div
              class="eng-progress-fill"
              :style="{
                width: `${sala.taxaConclusao}%`,
                background: getProgressGradient(sala.taxaConclusao)
              }"
            ></div>
          </div>
          <span class="eng-progress-sub">
            <strong>{{ sala.participantesUnicosIds.length }}</strong> de {{ sala.alunosVinculados.length }} concluíram
            &middot; {{ sala.totalSessoes }} {{ pluralizar(sala.totalSessoes, 'sessão', 'sessões') }}
          </span>
        </div>

        <div class="eng-row-right">
          <span class="eng-pct-pill" :class="getPctClass(sala.taxaConclusao)">
            {{ sala.taxaConclusao }}%
          </span>
          <span class="eng-arrow">&rarr;</span>
        </div>
      </button>
    </div>

    <div v-else class="empty-engagement-state">
      <span class="empty-icon">🥽</span>
      <p>
        {{ salas.length > 0 ? 'Nenhuma sala encontrada neste filtro.' : 'Nenhuma sala de aula VR configurada.' }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { pluralizar } from '../../../services/resultadosService'

const props = defineProps({
  salas: {
    type: Array,
    default: () => []
  }
})

defineEmits(['select-sala'])

const comSessoesCount = computed(() => props.salas.filter((s) => (s.totalSessoes || 0) > 0).length)
const filtroStatus = ref('com-sessoes')

watch(
  () => props.salas,
  (list) => {
    const hasSessions = list.some((s) => (s.totalSessoes || 0) > 0)
    if (!hasSessions && filtroStatus.value === 'com-sessoes') {
      filtroStatus.value = 'todas'
    }
  },
  { immediate: true }
)

const salasFiltradas = computed(() => {
  const base = props.salas.filter((s) => {
    if (filtroStatus.value === 'com-sessoes') return (s.totalSessoes || 0) > 0
    if (filtroStatus.value === 'sem-sessoes') return (s.totalSessoes || 0) === 0
    return true
  })

  return [...base].sort(
    (a, b) => (b.taxaConclusao || 0) - (a.taxaConclusao || 0) || b.totalSessoes - a.totalSessoes
  )
})

const getPctClass = (pct) => {
  if (pct >= 80) return 'pct-high'
  if (pct >= 40) return 'pct-medium'
  if (pct > 0) return 'pct-low'
  return 'pct-zero'
}

const getProgressGradient = (pct) => {
  if (pct >= 80) return 'linear-gradient(90deg, #10b981, #059669)'
  if (pct >= 40) return 'linear-gradient(90deg, #3b82f6, #0071e3)'
  if (pct > 0) return 'linear-gradient(90deg, #f59e0b, #d97706)'
  return 'rgba(203, 213, 225, 0.8)'
}
</script>

<style scoped>
.engagement-list-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.eng-filter-bar {
  display: flex;
  justify-content: flex-start;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.75);
}

.eng-filter-pills {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: rgba(241, 245, 249, 0.9);
  border: 1px solid rgba(226, 232, 240, 0.9);
  gap: 2px;
}

.eng-filter-btn {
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

.eng-filter-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}

.engagement-rows-scroll {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 232px;
  overflow-y: auto;
  padding-right: 4px;
}

.engagement-rows-scroll::-webkit-scrollbar {
  width: 5px;
}
.engagement-rows-scroll::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.45);
  border-radius: 9999px;
}

.engagement-row {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: 1.3fr 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 12px;
  background: rgba(248, 250, 252, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.85);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.engagement-row:hover {
  background: #ffffff;
  border-color: #93c5fd;
}

.eng-row-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.eng-row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.eng-badge-type {
  font-size: 0.66rem;
  font-weight: 700;
  color: #475569;
  background: #e2e8f0;
  padding: 2px 6px;
  border-radius: 5px;
  flex-shrink: 0;
}

.eng-room-name {
  margin: 0;
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.eng-cond-badge {
  font-size: 0.63rem;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 5px;
  flex-shrink: 0;
}

.eng-cond-badge.tea {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.eng-cond-badge.tdah {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.eng-meta-sub {
  font-size: 0.72rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.eng-row-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.eng-progress-track {
  width: 100%;
  height: 7px;
  background: rgba(226, 232, 240, 0.85);
  border-radius: 9999px;
  overflow: hidden;
}

.eng-progress-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.eng-progress-sub {
  font-size: 0.7rem;
  color: #64748b;
}

.eng-progress-sub strong {
  color: #0f172a;
}

.eng-row-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.eng-pct-pill {
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 800;
  min-width: 46px;
  text-align: center;
}

.pct-high { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.pct-medium { background: #eff6ff; color: #0071e3; border: 1px solid #bfdbfe; }
.pct-low { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
.pct-zero { background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; }

.eng-arrow {
  color: #0071e3;
  font-weight: 800;
  font-size: 0.88rem;
}

@media (max-width: 640px) {
  .engagement-row {
    grid-template-columns: 1fr auto;
  }
  .eng-row-progress {
    grid-column: 1 / -1;
  }
}

.empty-engagement-state {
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
  .eng-filter-pills {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
  }
  .eng-filter-btn {
    flex: 1;
    text-align: center;
  }
}
</style>
