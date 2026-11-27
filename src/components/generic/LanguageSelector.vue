<template>
  <div
    :class="['lang-selector-root', `variant-${variant}`, { 'is-open': isOpen, 'is-translating': isTranslating }]"
    ref="rootRef"
  >
    <!-- VARIANTES NAVBAR E FLOATING (Trigger Capsule Glass + Dropdown com Bandeiras SVG) -->
    <template v-if="variant === 'navbar' || variant === 'floating'">
      <button
        type="button"
        class="lang-trigger-btn"
        @click="toggleDropdown"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        title="Alterar idioma do sistema"
      >
        <span class="flag-circle" aria-hidden="true">
          <!-- Bandeira Brasil SVG -->
          <svg v-if="activeLangInfo.code === 'pt'" viewBox="0 0 24 24" class="flag-svg">
            <rect width="24" height="24" fill="#16a34a" />
            <polygon points="12,3 22,12 12,21 2,12" fill="#facc15" />
            <circle cx="12" cy="12" r="4.3" fill="#1d4ed8" />
            <path d="M8.1 11.4c2.4-.9 5.4-.6 7.8.8" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" />
          </svg>
          <!-- Bandeira Espanha SVG -->
          <svg v-else-if="activeLangInfo.code === 'es'" viewBox="0 0 24 24" class="flag-svg">
            <rect width="24" height="24" fill="#dc2626" />
            <rect y="6" width="24" height="12" fill="#facc15" />
            <circle cx="8.5" cy="12" r="2.1" fill="#b91c1c" />
          </svg>
          <!-- Bandeira EUA SVG -->
          <svg v-else viewBox="0 0 24 24" class="flag-svg">
            <rect width="24" height="24" fill="#ffffff" />
            <rect y="0" width="24" height="2.4" fill="#dc2626" />
            <rect y="4.8" width="24" height="2.4" fill="#dc2626" />
            <rect y="9.6" width="24" height="2.4" fill="#dc2626" />
            <rect y="14.4" width="24" height="2.4" fill="#dc2626" />
            <rect y="19.2" width="24" height="2.4" fill="#dc2626" />
            <rect width="12" height="12" fill="#1d4ed8" />
            <circle cx="3.5" cy="3.5" r="0.8" fill="#ffffff" />
            <circle cx="8.5" cy="3.5" r="0.8" fill="#ffffff" />
            <circle cx="6" cy="6" r="0.8" fill="#ffffff" />
            <circle cx="3.5" cy="8.5" r="0.8" fill="#ffffff" />
            <circle cx="8.5" cy="8.5" r="0.8" fill="#ffffff" />
          </svg>
        </span>

        <span class="lang-code notranslate" translate="no">{{ activeLangInfo.label }}</span>

        <svg
          class="chevron-icon"
          :class="{ rotated: isOpen }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>

        <span v-if="isTranslating" class="spinner-dot"></span>
      </button>

      <Transition name="lang-dropdown">
        <div v-if="isOpen" class="lang-dropdown-menu" role="listbox">
          <div class="dropdown-header">
            <span class="dropdown-title">Idioma da Interface</span>
          </div>

          <div class="dropdown-list">
            <button
              v-for="lang in SUPPORTED_LANGUAGES"
              :key="lang.code"
              type="button"
              :class="['lang-option', { active: currentLanguage === lang.code }]"
              @click="selectLanguage(lang.code)"
              role="option"
              :aria-selected="currentLanguage === lang.code"
            >
              <span class="option-flag-circle" aria-hidden="true">
                <svg v-if="lang.code === 'pt'" viewBox="0 0 24 24" class="flag-svg">
                  <rect width="24" height="24" fill="#16a34a" />
                  <polygon points="12,3 22,12 12,21 2,12" fill="#facc15" />
                  <circle cx="12" cy="12" r="4.3" fill="#1d4ed8" />
                  <path d="M8.1 11.4c2.4-.9 5.4-.6 7.8.8" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" />
                </svg>
                <svg v-else-if="lang.code === 'es'" viewBox="0 0 24 24" class="flag-svg">
                  <rect width="24" height="24" fill="#dc2626" />
                  <rect y="6" width="24" height="12" fill="#facc15" />
                  <circle cx="8.5" cy="12" r="2.1" fill="#b91c1c" />
                </svg>
                <svg v-else viewBox="0 0 24 24" class="flag-svg">
                  <rect width="24" height="24" fill="#ffffff" />
                  <rect y="0" width="24" height="2.4" fill="#dc2626" />
                  <rect y="4.8" width="24" height="2.4" fill="#dc2626" />
                  <rect y="9.6" width="24" height="2.4" fill="#dc2626" />
                  <rect y="14.4" width="24" height="2.4" fill="#dc2626" />
                  <rect y="19.2" width="24" height="2.4" fill="#dc2626" />
                  <rect width="12" height="12" fill="#1d4ed8" />
                  <circle cx="3.5" cy="3.5" r="0.8" fill="#ffffff" />
                  <circle cx="8.5" cy="3.5" r="0.8" fill="#ffffff" />
                  <circle cx="6" cy="6" r="0.8" fill="#ffffff" />
                  <circle cx="3.5" cy="8.5" r="0.8" fill="#ffffff" />
                  <circle cx="8.5" cy="8.5" r="0.8" fill="#ffffff" />
                </svg>
              </span>

              <div class="option-details">
                <span class="option-name notranslate" translate="no">{{ lang.name }}</span>
                <span class="option-country notranslate" translate="no">{{ lang.country }}</span>
              </div>

              <svg
                v-if="currentLanguage === lang.code"
                class="check-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </Transition>
    </template>

    <!-- VARIANTE INLINE (Menu Lateral) -->
    <template v-else-if="variant === 'inline'">
      <div class="inline-lang-container">
        <div class="inline-lang-label">
          <svg class="globe-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="2" y1="12" x2="22" y2="12"></line>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
          </svg>
          <span>Idioma</span>
        </div>

        <div class="segmented-control">
          <button
            v-for="lang in SUPPORTED_LANGUAGES"
            :key="lang.code"
            type="button"
            :class="['segment-btn', { active: currentLanguage === lang.code }]"
            @click="selectLanguage(lang.code)"
            :title="`${lang.name} (${lang.country})`"
          >
            <span class="seg-flag-circle" aria-hidden="true">
              <svg v-if="lang.code === 'pt'" viewBox="0 0 24 24" class="flag-svg">
                <rect width="24" height="24" fill="#16a34a" />
                <polygon points="12,3 22,12 12,21 2,12" fill="#facc15" />
                <circle cx="12" cy="12" r="4.3" fill="#1d4ed8" />
              </svg>
              <svg v-else-if="lang.code === 'es'" viewBox="0 0 24 24" class="flag-svg">
                <rect width="24" height="24" fill="#dc2626" />
                <rect y="6" width="24" height="12" fill="#facc15" />
              </svg>
              <svg v-else viewBox="0 0 24 24" class="flag-svg">
                <rect width="24" height="24" fill="#ffffff" />
                <rect y="0" width="24" height="3" fill="#dc2626" />
                <rect y="6" width="24" height="3" fill="#dc2626" />
                <rect y="12" width="24" height="3" fill="#dc2626" />
                <rect y="18" width="24" height="3" fill="#dc2626" />
                <rect width="12" height="12" fill="#1d4ed8" />
              </svg>
            </span>
            <span class="seg-code notranslate" translate="no">{{ lang.label }}</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { SUPPORTED_LANGUAGES, currentLanguage, isTranslating, changeLanguage } from '../../services/translator'

defineProps({
  variant: {
    type: String,
    default: 'navbar',
    validator: (v) => ['navbar', 'floating', 'inline'].includes(v)
  }
})

const isOpen = ref(false)
const rootRef = ref(null)

const activeLangInfo = computed(() =>
  SUPPORTED_LANGUAGES.find((item) => item.code === currentLanguage.value) || SUPPORTED_LANGUAGES[0]
)

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const selectLanguage = (code) => {
  changeLanguage(code)
  isOpen.value = false
}

const handleClickOutside = (event) => {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.lang-selector-root {
  position: relative;
  font-family: inherit;
  user-select: none;
}

.lang-selector-root.variant-floating {
  position: fixed;
  top: 16px;
  right: 20px;
  z-index: 10000;
}

.lang-trigger-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 10px 0 8px;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(203, 213, 225, 0.85);
  border-radius: 11px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  color: #1e293b;
  font-size: 0.8rem;
  font-weight: 700;
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  outline: none;
}

.variant-floating .lang-trigger-btn {
  height: 40px;
  padding: 0 12px 0 9px;
  border-radius: 13px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
}

.lang-trigger-btn:hover {
  background: #ffffff;
  border-color: #93c5fd;
  box-shadow: 0 4px 12px rgba(0, 113, 227, 0.12);
}

.flag-circle,
.option-flag-circle,
.seg-flag-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.1);
}

.flag-circle {
  width: 19px;
  height: 19px;
}

.option-flag-circle {
  width: 24px;
  height: 24px;
}

.seg-flag-circle {
  width: 15px;
  height: 15px;
}

.flag-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.lang-code {
  font-size: 0.78rem;
  letter-spacing: 0.4px;
  color: #1e293b;
}

.chevron-icon {
  width: 13px;
  height: 13px;
  color: #64748b;
  transition: transform 0.22s ease, color 0.16s ease;
}

.chevron-icon.rotated {
  transform: rotate(180deg);
  color: #0071e3;
}

.spinner-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0071e3;
  animation: pulseDot 0.9s infinite alternate;
}

@keyframes pulseDot {
  0% { opacity: 0.35; }
  100% { opacity: 1; }
}

.lang-dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 224px;
  max-width: calc(100vw - 24px);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(26px) saturate(200%);
  -webkit-backdrop-filter: blur(26px) saturate(200%);
  border: 1px solid rgba(226, 232, 240, 0.95);
  border-radius: 16px;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.15);
  padding: 7px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transform-origin: top right;
  z-index: 10050;
}

.dropdown-header {
  padding: 5px 10px 6px 10px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.75);
  margin-bottom: 2px;
}

.dropdown-title {
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: #64748b;
}

.dropdown-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.lang-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 11px;
  cursor: pointer;
  width: 100%;
  text-align: left;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.lang-option:hover {
  background: rgba(239, 246, 255, 0.85);
  border-color: rgba(191, 219, 254, 0.85);
}

.lang-option.active {
  background: #eff6ff;
  border-color: #93c5fd;
}

.option-details {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.option-name {
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

.lang-option.active .option-name {
  color: #0071e3;
}

.option-country {
  font-size: 0.69rem;
  color: #64748b;
  font-weight: 500;
}

.check-icon {
  width: 15px;
  height: 15px;
  color: #0071e3;
  flex-shrink: 0;
}

.lang-dropdown-enter-active,
.lang-dropdown-leave-active {
  transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.lang-dropdown-enter-from,
.lang-dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
}

/* Variante Inline (Menu Lateral) */
.inline-lang-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.inline-lang-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #94a3b8;
  padding: 0 4px;
}

.globe-icon {
  width: 14px;
  height: 14px;
  color: #94a3b8;
}

.segmented-control {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: rgba(241, 245, 249, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 12px;
  padding: 3px;
  gap: 3px;
}

.segment-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 4px;
  background: transparent;
  border: none;
  border-radius: 9px;
  cursor: pointer;
  font-family: inherit;
  color: #64748b;
  font-weight: 700;
  font-size: 0.76rem;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.segment-btn:hover {
  background: rgba(255, 255, 255, 0.65);
  color: #0f172a;
}

.segment-btn.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

@media (max-width: 640px) {
  .lang-selector-root.variant-floating {
    top: 12px;
    right: 12px;
  }
  .variant-floating .lang-trigger-btn {
    height: 36px;
    padding: 0 9px 0 7px;
  }
}

@media (max-width: 420px) {
  .variant-navbar .lang-code {
    display: none;
  }
  .variant-navbar .lang-trigger-btn {
    padding: 0 7px;
    gap: 4px;
  }
}
</style>
