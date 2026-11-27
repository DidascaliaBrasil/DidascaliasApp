<template>
  <button
    type="button"
    :class="['btn-voltar-glass', `variant-${variant}`]"
    @click="navegarVoltar"
    :title="label"
    :aria-label="label"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="back-arrow-svg"
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12"></line>
      <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
    <span class="back-label">{{ label }}</span>
  </button>
</template>

<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  label: {
    type: String,
    default: 'Voltar'
  },
  fallback: {
    type: String,
    default: '/home'
  },
  to: {
    type: String,
    default: ''
  },
  ignoreGuestRoutes: {
    type: Boolean,
    default: true
  },
  customAction: {
    type: Function,
    default: null
  },
  variant: {
    type: String,
    default: 'navbar',
    validator: (val) => ['navbar', 'inline'].includes(val)
  }
})

const router = useRouter()

const navegarVoltar = () => {
  if (typeof props.customAction === 'function') {
    props.customAction()
    return
  }

  if (props.to) {
    router.push(props.to)
    return
  }

  const previousPath = router.options.history.state?.back || window.history.state?.back || ''
  const isGuestRoute = previousPath === '/' || previousPath === '/cadastro'

  if (previousPath && (!props.ignoreGuestRoutes || !isGuestRoute)) {
    router.back()
    return
  }

  router.push(props.fallback || '/home')
}
</script>

<style scoped>
.btn-voltar-glass {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 13px 0 10px;
  border-radius: 12px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  color: #334155;
  font-size: 0.83rem;
  font-weight: 700;
  letter-spacing: -0.1px;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
  flex-shrink: 0;
}

.btn-voltar-glass:hover {
  background: rgba(255, 255, 255, 0.98);
  border-color: #93c5fd;
  color: #0071e3;
  box-shadow: 0 6px 16px rgba(0, 113, 227, 0.12);
  transform: translateY(-1px);
}

.btn-voltar-glass:active {
  transform: scale(0.97);
}

.btn-voltar-glass:focus-visible {
  outline: none;
  border-color: #0071e3;
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.18);
}

.back-arrow-svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-voltar-glass:hover .back-arrow-svg {
  transform: translateX(-3px);
}

.btn-voltar-glass.variant-inline {
  align-self: flex-start;
  height: 34px;
  padding: 0 12px 0 9px;
  margin-bottom: 14px;
  font-size: 0.8rem;
  border-radius: 10px;
}

@media (max-width: 640px) {
  .btn-voltar-glass.variant-navbar {
    height: 34px;
    padding: 0 10px 0 8px;
    font-size: 0.78rem;
  }
}

@media (max-width: 520px) {
  .btn-voltar-glass.variant-navbar {
    width: 36px;
    height: 36px;
    padding: 0;
    justify-content: center;
  }
  .btn-voltar-glass.variant-navbar .back-label {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .btn-voltar-glass,
  .back-arrow-svg {
    transition: none !important;
  }
}
</style>
