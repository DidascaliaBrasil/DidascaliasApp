<template>
  <Teleport to="body">
    <Transition name="hw-lock-modal">
      <div
        v-if="visible"
        class="hw-lock-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hw-lock-title"
        @click.self="$emit('fechar')"
      >
        <div class="hw-lock-card" @click.stop>
          <!-- Ícone com Glow -->
          <div class="hw-lock-icon-wrap" aria-hidden="true">
            <div class="hw-lock-icon-halo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="hw-lock-svg">
                <rect x="3" y="11" width="18" height="10" rx="3"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                <circle cx="12" cy="16" r="1.4" fill="currentColor"></circle>
              </svg>
            </div>
            <span class="hw-lock-live-dot" title="Sessão ativa"></span>
          </div>

          <span class="hw-lock-eyebrow">HARDWARE PROTEGIDO</span>
          <h3 id="hw-lock-title" class="hw-lock-title">{{ titulo }}</h3>
          <p class="hw-lock-message">{{ mensagem }}</p>

          <!-- Contexto do Hardware & Sala Ativa -->
          <div v-if="nomeOculos || nomeSala" class="hw-lock-context-box">
            <div v-if="nomeOculos" class="hw-context-row">
              <span class="hw-ctx-label">Óculos VR</span>
              <span class="hw-ctx-value notranslate" translate="no">🥽 {{ nomeOculos }}</span>
            </div>
            <div v-if="nomeSala" class="hw-context-row">
              <span class="hw-ctx-label">Sala Ativa</span>
              <span class="hw-ctx-value hw-ctx-live notranslate" translate="no">
                <span class="hw-green-pulse"></span>
                {{ nomeSala }}
              </span>
            </div>
          </div>

          <!-- Dica Orientativa -->
          <div class="hw-lock-tip-box">
            <span class="hw-tip-ico" aria-hidden="true">💡</span>
            <p class="hw-tip-text">{{ dica }}</p>
          </div>

          <button type="button" class="hw-lock-confirm-btn" @click="$emit('fechar')">
            Entendi
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { watch, onUnmounted } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  titulo: {
    type: String,
    default: 'Hardware VR em Uso'
  },
  mensagem: {
    type: String,
    default: 'Não é possível alterar ou remover o hardware (Óculos VR) enquanto a sala estiver ativa.'
  },
  nomeOculos: {
    type: String,
    default: ''
  },
  nomeSala: {
    type: String,
    default: ''
  },
  dica: {
    type: String,
    default: 'Encerre a sessão ativa no VR primeiro para trocar, editar ou desvincular o óculos com segurança.'
  }
})

const emit = defineEmits(['fechar'])

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.visible) {
    emit('fechar')
  }
}

watch(
  () => props.visible,
  (isOpen) => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeydown)
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.hw-lock-overlay {
  position: fixed;
  inset: 0;
  z-index: 250000;
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.hw-lock-card {
  width: min(430px, 100%);
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(32px) saturate(190%);
  -webkit-backdrop-filter: blur(32px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 26px;
  padding: 28px 24px 24px 24px;
  box-shadow:
    0 28px 65px -12px rgba(15, 23, 42, 0.28),
    0 0 0 1px rgba(245, 158, 11, 0.22);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.hw-lock-icon-wrap {
  position: relative;
  margin-bottom: 2px;
}

.hw-lock-icon-halo {
  width: 68px;
  height: 68px;
  border-radius: 22px;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 55%, #ffedd5 100%);
  border: 1.5px solid #fcd34d;
  color: #d97706;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 12px 28px rgba(245, 158, 11, 0.24),
    inset 0 2px 4px rgba(255, 255, 255, 0.9);
}

.hw-lock-svg {
  width: 30px;
  height: 30px;
}

.hw-lock-live-dot {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ef4444;
  border: 2.5px solid #ffffff;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.65);
  animation: hwPulse 1.6s ease-in-out infinite;
}

@keyframes hwPulse {
  0%, 100% {
    transform: scale(0.95);
    opacity: 0.9;
  }
  50% {
    transform: scale(1.18);
    opacity: 1;
  }
}

.hw-lock-eyebrow {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #fde68a;
  padding: 3px 10px;
  border-radius: 9999px;
}

.hw-lock-title {
  margin: 0;
  font-size: 1.28rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.4px;
  line-height: 1.2;
}

.hw-lock-message {
  margin: 0;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.5;
}

.hw-lock-context-box {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 11px 14px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  text-align: left;
  margin-top: 2px;
}

.hw-context-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.82rem;
}

.hw-ctx-label {
  color: #64748b;
  font-weight: 600;
  flex-shrink: 0;
}

.hw-ctx-value {
  color: #0f172a;
  font-weight: 700;
  text-align: right;
  word-break: break-word;
}

.hw-ctx-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #15803d;
}

.hw-green-pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 6px #16a34a;
  flex-shrink: 0;
}

.hw-lock-tip-box {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  text-align: left;
  padding: 10px 13px;
  border-radius: 13px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.hw-tip-ico {
  font-size: 0.95rem;
  line-height: 1.3;
  flex-shrink: 0;
}

.hw-tip-text {
  margin: 0;
  font-size: 0.78rem;
  color: #1e40af;
  font-weight: 600;
  line-height: 1.4;
}

.hw-lock-confirm-btn {
  width: 100%;
  margin-top: 4px;
  padding: 12px 18px;
  border-radius: 13px;
  border: none;
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  color: #ffffff;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(0, 113, 227, 0.28);
  transition: filter 0.16s ease, box-shadow 0.16s ease;
}

.hw-lock-confirm-btn:hover {
  filter: brightness(1.06);
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.36);
}

.hw-lock-confirm-btn:focus-visible {
  outline: 2px solid #0071e3;
  outline-offset: 2px;
}

.hw-lock-modal-enter-active,
.hw-lock-modal-leave-active {
  transition: opacity 0.22s ease;
}

.hw-lock-modal-enter-active .hw-lock-card,
.hw-lock-modal-leave-active .hw-lock-card {
  transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
}

.hw-lock-modal-enter-from,
.hw-lock-modal-leave-to {
  opacity: 0;
}

.hw-lock-modal-enter-from .hw-lock-card,
.hw-lock-modal-leave-to .hw-lock-card {
  transform: scale(0.94) translateY(10px);
}

@media (max-width: 480px) {
  .hw-lock-overlay {
    padding: 12px;
  }
  .hw-lock-card {
    padding: 22px 18px 18px 18px;
    border-radius: 22px;
  }
  .hw-context-row {
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hw-lock-live-dot {
    animation: none !important;
  }
  .hw-lock-modal-enter-active,
  .hw-lock-modal-leave-active,
  .hw-lock-modal-enter-active .hw-lock-card,
  .hw-lock-modal-leave-active .hw-lock-card {
    transition: none !important;
  }
}
</style>
