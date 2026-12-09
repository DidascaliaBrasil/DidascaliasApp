<template>
  <div class="top-navbar-shell">
    <MenuLateral
      ref="menuLateralRef"
      :user-data="userData"
      :hide-trigger="true"
    />

    <header :class="['top-navbar-glass', { 'is-scrolled': isScrolled }]">
      <div class="top-navbar-inner">
        <!-- ZONA ESQUERDA: Menu + Logo Clicável + Voltar -->
        <div class="nav-left-zone">
          <button
            type="button"
            class="nav-menu-btn"
            @click="abrirMenuDrawer"
            aria-label="Abrir menu lateral"
            title="Menu completo"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="4" y1="7" x2="20" y2="7"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="17" x2="20" y2="17"></line>
            </svg>
          </button>

          <router-link :to="userData?.isAdminOnly ? '/admin-instituicoes' : '/home'" class="brand-link" title="Ir para o início">
            <img src="../../assets/Didas_Logo.png" alt="Didascalias Logo" class="brand-logo" />
            <span class="brand-wordmark notranslate" translate="no">Didascalias</span>
          </router-link>

          <template v-if="showBack && route.path !== '/home'">
            <span class="nav-v-divider" aria-hidden="true"></span>
            <BotaoVoltar />
          </template>
        </div>

        <!-- ZONA CENTRAL: Slot de Status (ex: ConfigurarSalaView) ou Navegação Rápida por Perfil -->
        <div class="nav-center-zone">
          <slot name="status"></slot>

          <nav
            v-if="!hideNavPills && navLinks.length > 0"
            class="nav-pills-capsule"
            aria-label="Navegação rápida"
          >
            <template v-for="item in navLinks" :key="item.id">
              <router-link
                v-if="item.to"
                :to="item.to"
                :class="['nav-pill-item', { active: isRotaAtiva(item.to) }]"
              >
                <span class="pill-label">{{ item.label }}</span>
              </router-link>

              <button
                v-else
                type="button"
                class="nav-pill-item"
                @click="item.action()"
              >
                <span class="pill-label">{{ item.label }}</span>
                <span
                  v-if="item.badgeCount > 0"
                  class="pill-alert-badge"
                  :title="`${item.badgeCount} óculos aguardando aprovação`"
                >
                  {{ item.badgeCount }}
                </span>
              </button>
            </template>
          </nav>
        </div>

        <!-- ZONA DIREITA: Busca Rápida (Ctrl+K) + Tela Cheia + Idioma + Perfil -->
        <div class="nav-right-zone">
          <button
            type="button"
            class="cmd-search-btn"
            @click="abrirCommandPalette"
            title="Busca rápida e atalhos (Ctrl + K)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="cmd-search-icon">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span class="cmd-placeholder">Navegar...</span>
            <kbd class="cmd-kbd notranslate" translate="no">Ctrl K</kbd>
          </button>

          <button
            type="button"
            class="nav-icon-btn"
            @click="toggleFullscreen"
            :title="isFullscreen ? 'Sair da tela cheia' : 'Modo tela cheia'"
            :aria-label="isFullscreen ? 'Sair da tela cheia' : 'Modo tela cheia'"
          >
            <svg v-if="!isFullscreen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 3 21 3 21 9"></polyline>
              <polyline points="9 21 3 21 3 15"></polyline>
              <line x1="21" y1="3" x2="14" y2="10"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="4 14 10 14 10 20"></polyline>
              <polyline points="20 10 14 10 14 4"></polyline>
              <line x1="14" y1="10" x2="21" y2="3"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
          </button>

          <LanguageSelector variant="navbar" />

          <!-- Perfil / Conta Dropdown -->
          <div class="profile-menu-root" ref="profileMenuRef">
            <button
              type="button"
              class="profile-chip-btn"
              @click="profileMenuOpen = !profileMenuOpen"
              :aria-expanded="profileMenuOpen"
              title="Conta e sessão"
            >
              <span class="profile-avatar-dot notranslate" translate="no">{{ userInitial }}</span>
              <span class="profile-first-name notranslate" translate="no">{{ firstName }}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                :class="['profile-chevron', { rotated: profileMenuOpen }]"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>

            <Transition name="pop-menu">
              <div v-if="profileMenuOpen" class="profile-popover-glass">
                <div class="popover-user-head">
                  <div class="popover-avatar-lg notranslate" translate="no">{{ userInitial }}</div>
                  <div class="popover-user-meta">
                    <span class="popover-name notranslate" translate="no">{{ displayName }}</span>
                    <span class="popover-email notranslate" translate="no">{{ userData?.email || '' }}</span>
                    <span class="popover-role-tag">{{ roleLabel }}</span>
                  </div>
                </div>

                <div v-if="tipoConta === 'instituicao'" class="popover-quick-links">
                  <button type="button" class="popover-item-btn" @click="abrirSyncOculos">
                    <span>🥽 Sincronizar Óculos</span>
                    <span v-if="instStore.pedidosPendentesCount > 0" class="pop-pending-pill">
                      {{ instStore.pedidosPendentesCount }}
                    </span>
                  </button>
                  <button type="button" class="popover-item-btn" @click="abrirGerenciarOculos">
                    <span>⚙️ Gerenciar Óculos</span>
                  </button>
                </div>

                <div v-if="isSuperAdmin" class="popover-quick-links">
                  <button type="button" class="popover-item-btn popover-admin-btn" @click="abrirAdminInstituicoes">
                    <span>🛡️ Cadastrar Instituições</span>
                    <span class="pop-admin-pill">Admin</span>
                  </button>
                </div>

                <div class="popover-divider"></div>

                <button type="button" class="popover-logout-btn" @click="handleLogout">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  <span>Encerrar Sessão</span>
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </header>

    <!-- COMMAND PALETTE MODAL (Ctrl + K) -->
    <Teleport to="body">
      <Transition name="cmd-fade">
        <div v-if="cmdOpen" class="cmd-overlay" @click.self="fecharCommandPalette">
          <div class="cmd-dialog-glass" @click.stop role="dialog" aria-label="Navegação rápida">
            <div class="cmd-input-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" class="cmd-modal-icon">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                ref="cmdInputRef"
                v-model="cmdQuery"
                type="text"
                class="cmd-modal-input"
                placeholder="Ir para página, abrir óculos VR, mudar idioma..."
                @keydown="handleCmdKeydown"
              />
              <kbd class="cmd-esc-kbd">ESC</kbd>
            </div>

            <div class="cmd-results-list">
              <button
                v-for="(act, idx) in cmdFilteredActions"
                :key="act.id"
                type="button"
                :class="['cmd-result-row', { 'is-highlighted': idx === cmdActiveIndex }]"
                @mouseenter="cmdActiveIndex = idx"
                @click="executarCmdAction(act)"
              >
                <span class="cmd-res-icon">{{ act.icon }}</span>
                <div class="cmd-res-texts">
                  <span class="cmd-res-title">{{ act.title }}</span>
                  <span class="cmd-res-sub">{{ act.subtitle }}</span>
                </div>
                <span class="cmd-res-tag">{{ act.category }}</span>
              </button>

              <p v-if="cmdFilteredActions.length === 0" class="cmd-empty-hint">
                Nenhum atalho encontrado para "{{ cmdQuery }}".
              </p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../../firebase'
import { signOut } from 'firebase/auth'
import { useAuthStore } from '../../stores/auth'
import { useOculosModalStore } from '../../stores/oculosModal'
import { useInstituicaoHomeStore } from '../../stores/instituicaoHome'
import { changeLanguage } from '../../services/translator'

import MenuLateral from './MenuLateral.vue'
import BotaoVoltar from './BotaoVoltar.vue'
import LanguageSelector from './LanguageSelector.vue'

const props = defineProps({
  userData: {
    type: Object,
    default: () => ({})
  },
  showBack: {
    type: Boolean,
    default: true
  },
  hideNavPills: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const oculosModalStore = useOculosModalStore()
const instStore = useInstituicaoHomeStore()

const menuLateralRef = ref(null)
const profileMenuRef = ref(null)
const profileMenuOpen = ref(false)
const isScrolled = ref(false)
const isFullscreen = ref(false)

// Command Palette
const cmdOpen = ref(false)
const cmdQuery = ref('')
const cmdActiveIndex = ref(0)
const cmdInputRef = ref(null)

const tipoConta = computed(() => {
  if (!props.userData?.tipo) return 'indefinido'
  return String(props.userData.tipo)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
})

const displayName = computed(() =>
  props.userData?.nomeFaculdade || props.userData?.nomeInstituicao || props.userData?.nome || 'Usuário'
)

const firstName = computed(() => {
  const clean = String(displayName.value).trim()
  return clean.split(/\s+/)[0] || 'Conta'
})

const userInitial = computed(() => (displayName.value.charAt(0) || 'U').toUpperCase())

const roleLabel = computed(() => {
  if (props.userData?.FacilitadorPlus) return 'Facilitador Plus'
  if (tipoConta.value === 'admin') return 'Administrador Master'
  if (tipoConta.value === 'instituicao') return 'Instituição'
  if (tipoConta.value === 'facilitador') return 'Facilitador'
  if (tipoConta.value === 'usuario') return 'Professor / Usuário'
  return 'Conta Ativa'
})

const isSuperAdmin = computed(() =>
  Boolean(authStore.isSuperAdmin || props.userData?.isSuperAdmin)
)

const navLinks = computed(() => {
  if (tipoConta.value === 'admin') {
    return [
      { id: 'admin-inst', label: 'Cadastrar Instituições', to: '/admin-instituicoes' }
    ]
  }
  if (tipoConta.value === 'instituicao') {
    return [
      { id: 'home', label: 'Início', to: '/home' },
      { id: 'relatorios', label: 'Relatórios', to: '/resultados-instituicao' },
      { id: 'grupos', label: 'Grupos', to: '/gerenciar-grupos' },
      {
        id: 'oculos',
        label: 'Óculos VR',
        badgeCount: instStore.pedidosPendentesCount,
        action: () =>
          instStore.pedidosPendentesCount > 0
            ? oculosModalStore.abrirLinkar()
            : oculosModalStore.abrirGerenciar()
      }
    ]
  }
  if (tipoConta.value === 'facilitador') {
    return [
      { id: 'home', label: 'Início', to: '/home' },
      { id: 'criar-sala', label: 'Criar Sala VR', to: '/criar-sala' },
      { id: 'grupos', label: 'Novo Grupo', to: '/meus-grupos-facilitador' },
      { id: 'resultados', label: 'Resultados', to: '/resultados-facilitador' }
    ]
  }
  if (tipoConta.value === 'usuario') {
    return [
      { id: 'home', label: 'Início', to: '/home' },
      { id: 'grupos', label: 'Meus Grupos', to: '/meus-grupos-usuario' },
      { id: 'resultados', label: 'Meus Resultados', to: '/meus-resultados' }
    ]
  }
  return []
})

const isRotaAtiva = (toPath) => route.path === toPath

const abrirMenuDrawer = () => {
  menuLateralRef.value?.abrirMenu()
}

const abrirSyncOculos = () => {
  profileMenuOpen.value = false
  oculosModalStore.abrirLinkar()
}

const abrirGerenciarOculos = () => {
  profileMenuOpen.value = false
  oculosModalStore.abrirGerenciar()
}

const abrirAdminInstituicoes = () => {
  profileMenuOpen.value = false
  router.push('/admin-instituicoes')
}

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {})
  } else {
    document.exitFullscreen?.().catch(() => {})
  }
}

const handleLogout = async () => {
  profileMenuOpen.value = false
  try {
    authStore.clearProfile()
    instStore.reset()
    await signOut(auth)
    router.push('/')
  } catch (err) {
    console.error('Erro ao encerrar sessão:', err)
  }
}

// Command Palette actions
const cmdActions = computed(() => {
  const list = []

  if (!props.userData?.isAdminOnly) {
    list.push({
      id: 'nav-home',
      icon: '🏠',
      title: 'Ir para Visão Geral',
      subtitle: 'Página inicial do painel',
      category: 'Navegação',
      run: () => router.push('/home')
    })
  }

  if (isSuperAdmin.value) {
    list.push({
      id: 'nav-admin-inst',
      icon: '🛡️',
      title: 'Cadastrar Instituições (Admin)',
      subtitle: 'Painel restrito para registro de universidades',
      category: 'Administração',
      run: () => router.push('/admin-instituicoes')
    })
  }

  if (tipoConta.value === 'instituicao') {
    list.push(
      { id: 'nav-res', icon: '📊', title: 'Relatórios & Análise de Dados VR', subtitle: 'Métricas científicas, gráficos e CSV', category: 'Navegação', run: () => router.push('/resultados-instituicao') },
      { id: 'nav-grp', icon: '👥', title: 'Gerenciar Grupos da Instituição', subtitle: 'Criar, editar ou encerrar turmas', category: 'Navegação', run: () => router.push('/gerenciar-grupos') },
      { id: 'vr-sync', icon: '🥽', title: 'Sincronizar Novos Óculos VR', subtitle: 'Aprovar pedidos de pareamento', category: 'Dispositivos', run: () => oculosModalStore.abrirLinkar() },
      { id: 'vr-mgr', icon: '⚙️', title: 'Gerenciar Óculos VR', subtitle: 'Renomear ou desvincular headsets', category: 'Dispositivos', run: () => oculosModalStore.abrirGerenciar() }
    )
  }

  if (tipoConta.value === 'facilitador' || props.userData?.FacilitadorPlus) {
    list.push(
      { id: 'nav-csala', icon: '🥽', title: 'Criar Nova Sala VR', subtitle: 'Configurar geometria 3D e alunos TEA/TDAH', category: 'Facilitador', run: () => router.push('/criar-sala') },
      { id: 'nav-fgrup', icon: '➕', title: 'Criar Novo Grupo', subtitle: 'Vincular participantes da instituição', category: 'Facilitador', run: () => router.push('/meus-grupos-facilitador') },
      { id: 'nav-fres', icon: '📈', title: 'Resultados das Salas VR', subtitle: 'Métricas das salas que você conduz', category: 'Facilitador', run: () => router.push('/resultados-facilitador') }
    )
  }

  if (tipoConta.value === 'usuario') {
    list.push(
      { id: 'nav-ugrup', icon: '👥', title: 'Meus Grupos', subtitle: 'Turmas das quais você participa', category: 'Aprendizagem', run: () => router.push('/meus-grupos-usuario') },
      { id: 'nav-ures', icon: '⭐', title: 'Meus Resultados VR', subtitle: 'Histórico das suas simulações', category: 'Aprendizagem', run: () => router.push('/meus-resultados') }
    )
  }

  list.push(
    { id: 'act-fs', icon: '⛶', title: isFullscreen.value ? 'Sair da Tela Cheia' : 'Ativar Tela Cheia', subtitle: 'Alternar modo imersivo da janela', category: 'Sistema', run: toggleFullscreen },
    { id: 'lang-pt', icon: '🇧🇷', title: 'Mudar idioma para Português', subtitle: 'Português (Brasil)', category: 'Idioma', run: () => changeLanguage('pt') },
    { id: 'lang-es', icon: '🇪🇸', title: 'Mudar idioma para Español', subtitle: 'Español (España)', category: 'Idioma', run: () => changeLanguage('es') },
    { id: 'lang-en', icon: '🇺🇸', title: 'Mudar idioma para English', subtitle: 'English (USA)', category: 'Idioma', run: () => changeLanguage('en') },
    { id: 'act-out', icon: '🚪', title: 'Encerrar Sessão', subtitle: 'Sair da conta atual com segurança', category: 'Conta', run: handleLogout }
  )

  return list
})

const cmdFilteredActions = computed(() => {
  const q = cmdQuery.value.trim().toLowerCase()
  if (!q) return cmdActions.value
  return cmdActions.value.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.subtitle.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
  )
})

const abrirCommandPalette = async () => {
  cmdQuery.value = ''
  cmdActiveIndex.value = 0
  cmdOpen.value = true
  await nextTick()
  cmdInputRef.value?.focus()
}

const fecharCommandPalette = () => {
  cmdOpen.value = false
}

const executarCmdAction = (act) => {
  fecharCommandPalette()
  act.run()
}

const handleCmdKeydown = (e) => {
  const total = cmdFilteredActions.value.length
  if (e.key === 'Escape') {
    fecharCommandPalette()
    return
  }
  if (total === 0) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    cmdActiveIndex.value = (cmdActiveIndex.value + 1) % total
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    cmdActiveIndex.value = (cmdActiveIndex.value - 1 + total) % total
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const item = cmdFilteredActions.value[cmdActiveIndex.value]
    if (item) executarCmdAction(item)
  }
}

const handleGlobalKeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (cmdOpen.value) {
      fecharCommandPalette()
    } else {
      abrirCommandPalette()
    }
  } else if (e.key === 'Escape' && profileMenuOpen.value) {
    profileMenuOpen.value = false
  }
}

const handleClickOutsideProfile = (e) => {
  if (profileMenuRef.value && !profileMenuRef.value.contains(e.target)) {
    profileMenuOpen.value = false
  }
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 8
}

const handleFsChange = () => {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  document.addEventListener('keydown', handleGlobalKeydown)
  document.addEventListener('click', handleClickOutsideProfile)
  document.addEventListener('fullscreenchange', handleFsChange)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('keydown', handleGlobalKeydown)
  document.removeEventListener('click', handleClickOutsideProfile)
  document.removeEventListener('fullscreenchange', handleFsChange)
})
</script>

<style scoped>
.top-navbar-shell {
  position: sticky;
  top: 0;
  z-index: 80;
}

.top-navbar-glass {
  width: 100%;
  height: 64px;
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(24px) saturate(200%);
  -webkit-backdrop-filter: blur(24px) saturate(200%);
  border-bottom: 1px solid rgba(226, 232, 240, 0.85);
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.top-navbar-glass.is-scrolled {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}

.top-navbar-inner {
  max-width: 1500px;
  height: 100%;
  margin: 0 auto;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* Zona Esquerda */
.nav-left-zone {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex-shrink: 0;
}

.nav-menu-btn {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.86);
  color: #0071e3;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.nav-menu-btn svg {
  width: 18px;
  height: 18px;
}

.nav-menu-btn:hover {
  background: #ffffff;
  border-color: #93c5fd;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex-shrink: 0;
}

.brand-logo {
  height: 34px;
  width: auto;
  object-fit: contain;
  filter: drop-shadow(0 2px 6px rgba(0, 113, 227, 0.18));
}

.brand-wordmark {
  font-size: 1.24rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0071e3 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-v-divider {
  width: 1px;
  height: 20px;
  background: linear-gradient(180deg, transparent, rgba(148, 163, 184, 0.55), transparent);
  flex-shrink: 0;
}

/* Zona Central */
.nav-center-zone {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.nav-pills-capsule {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border-radius: 13px;
  background: rgba(241, 245, 249, 0.88);
  border: 1px solid rgba(226, 232, 240, 0.9);
}

.nav-pill-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-pill-item:hover {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.6);
}

.nav-pill-item.active {
  background: #ffffff;
  color: #0071e3;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.07);
}

.pill-alert-badge {
  font-size: 0.67rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 9999px;
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fcd34d;
}

/* Zona Direita */
.nav-right-zone {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.cmd-search-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 10px;
  border-radius: 11px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(248, 250, 252, 0.9);
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.cmd-search-btn:hover {
  background: #ffffff;
  border-color: #93c5fd;
  color: #0f172a;
}

.cmd-search-icon {
  width: 14px;
  height: 14px;
}

.cmd-kbd {
  font-family: inherit;
  font-size: 0.67rem;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #475569;
}

.nav-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.86);
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.nav-icon-btn svg {
  width: 16px;
  height: 16px;
}

.nav-icon-btn:hover {
  background: #ffffff;
  border-color: #93c5fd;
  color: #0071e3;
}

/* Perfil Popover */
.profile-menu-root {
  position: relative;
}

.profile-chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 10px 0 5px;
  border-radius: 11px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.86);
  color: #0f172a;
  font-size: 0.79rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.profile-chip-btn:hover {
  background: #ffffff;
  border-color: #93c5fd;
}

.profile-avatar-dot {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: linear-gradient(135deg, #0071e3 0%, #10b981 100%);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-chevron {
  width: 13px;
  height: 13px;
  color: #64748b;
  transition: transform 0.2s ease;
}

.profile-chevron.rotated {
  transform: rotate(180deg);
}

.profile-popover-glass {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 265px;
  max-width: calc(100vw - 24px);
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(26px);
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.15);
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 10050;
}

.popover-user-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.popover-avatar-lg {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0071e3, #10b981);
  color: #ffffff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.popover-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.popover-name {
  font-size: 0.86rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popover-email {
  font-size: 0.72rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popover-role-tag {
  margin-top: 3px;
  align-self: flex-start;
  font-size: 0.66rem;
  font-weight: 700;
  color: #0071e3;
  background: #eff6ff;
  padding: 1px 7px;
  border-radius: 9999px;
}

.popover-quick-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.popover-item-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-radius: 10px;
  border: none;
  background: #f8fafc;
  color: #334155;
  font-size: 0.79rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.popover-item-btn:hover {
  background: #eff6ff;
  color: #0071e3;
}

.pop-pending-pill {
  font-size: 0.68rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 9999px;
  background: #fef3c7;
  color: #b45309;
}

.popover-admin-btn {
  background: #eef2ff;
  color: #3730a3;
}

.popover-admin-btn:hover {
  background: #e0e7ff;
  color: #312e81;
}

.pop-admin-pill {
  font-size: 0.66rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 9999px;
  background: #4338ca;
  color: #ffffff;
}

.popover-divider {
  height: 1px;
  background: #e2e8f0;
}

.popover-logout-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #dc2626;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.popover-logout-btn svg {
  width: 15px;
  height: 15px;
}

.popover-logout-btn:hover {
  background: #fee2e2;
}

.pop-menu-enter-active,
.pop-menu-leave-active {
  transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}
.pop-menu-enter-from,
.pop-menu-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
}

/* Command Palette Modal */
.cmd-overlay {
  position: fixed;
  inset: 0;
  z-index: 12000;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 20px 20px 20px;
}

.cmd-dialog-glass {
  width: min(560px, 100%);
  background: rgba(255, 255, 255, 0.96);
  border-radius: 20px;
  border: 1px solid #ffffff;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.24);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.cmd-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid #e2e8f0;
}

.cmd-modal-icon {
  width: 18px;
  height: 18px;
  color: #0071e3;
  flex-shrink: 0;
}

.cmd-modal-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
  outline: none;
}

.cmd-esc-kbd {
  font-family: inherit;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 3px 6px;
  border-radius: 6px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #64748b;
}

.cmd-results-list {
  max-height: 340px;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cmd-result-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 12px;
  border-radius: 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  width: 100%;
}

.cmd-result-row.is-highlighted {
  background: #eff6ff;
}

.cmd-res-icon {
  font-size: 1.15rem;
  width: 26px;
  text-align: center;
  flex-shrink: 0;
}

.cmd-res-texts {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.cmd-res-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
}

.cmd-result-row.is-highlighted .cmd-res-title {
  color: #0071e3;
}

.cmd-res-sub {
  font-size: 0.72rem;
  color: #64748b;
}

.cmd-res-tag {
  font-size: 0.69rem;
  font-weight: 700;
  color: #475569;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 9999px;
}

.cmd-empty-hint {
  text-align: center;
  padding: 24px;
  margin: 0;
  font-size: 0.84rem;
  color: #64748b;
}

.cmd-fade-enter-active,
.cmd-fade-leave-active {
  transition: opacity 0.16s ease;
}
.cmd-fade-enter-from,
.cmd-fade-leave-to {
  opacity: 0;
}

/* Responsividade */
@media (max-width: 1120px) {
  .nav-pills-capsule {
    display: none;
  }
}

@media (max-width: 768px) {
  .top-navbar-inner {
    padding: 0 14px;
    gap: 8px;
  }
  .cmd-placeholder,
  .cmd-kbd,
  .profile-first-name {
    display: none;
  }
  .cmd-search-btn {
    padding: 0 10px;
  }
  .profile-chip-btn {
    padding: 0 6px 0 4px;
  }
  .brand-wordmark {
    font-size: 1.08rem;
  }
}

@media (max-width: 640px) {
  .top-navbar-glass {
    height: 56px;
  }
  .nav-center-zone {
    display: none;
  }
  .nav-icon-btn {
    display: none;
  }
  .cmd-overlay {
    padding: 16px 12px;
  }
  .cmd-results-list {
    max-height: 60vh;
  }
  .cmd-modal-input {
    font-size: 16px;
  }
  .nav-right-zone {
    gap: 6px;
  }
}

@media (max-width: 520px) {
  .brand-wordmark,
  .nav-v-divider {
    display: none;
  }
  .nav-left-zone {
    gap: 8px;
  }
  .top-navbar-inner {
    padding: 0 10px;
    gap: 6px;
  }
  .brand-logo {
    height: 30px;
  }
}
</style>
