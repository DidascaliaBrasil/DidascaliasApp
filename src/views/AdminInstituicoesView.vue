<style scoped src="../css/HomeView.css"></style>

<template>
  <div class="home-layout">
    <div class="animated-background"></div>

    <TopNavbar
      :user-data="userData"
      :show-back="!userData?.isAdminOnly"
      :hide-nav-pills="Boolean(userData?.isAdminOnly)"
    >
      <template #status>
        <span v-if="isAuthorized" class="admin-navbar-pill">
          <span class="admin-shield-dot"></span>
          <span>Acesso Restrito · Admin</span>
        </span>
      </template>
    </TopNavbar>

    <!-- Toast Flutuante Apple Glass -->
    <Transition name="toast-slide">
      <div v-if="toast.show" :class="['floating-toast-glass', toast.type]" role="status" aria-live="polite">
        <div class="toast-icon-circle">{{ toast.type === 'success' ? '✓' : '!' }}</div>
        <div class="toast-text-group">
          <strong class="toast-title">{{ toast.title }}</strong>
          <span class="toast-message">{{ toast.message }}</span>
        </div>
        <button type="button" class="toast-close-btn" @click="toast.show = false" aria-label="Fechar aviso">&times;</button>
      </div>
    </Transition>

    <main class="main-content">
      <!-- Estado de Verificação Server-Side -->
      <div v-if="isVerifying" class="loading-state stagger-in">
        <div class="spinner"></div>
        <p>Validando credenciais administrativas no Firebase...</p>
      </div>

      <!-- Conteúdo Principal Autorizado -->
      <div v-else-if="isAuthorized" class="admin-bento-page stagger-in-2">
        <!-- Cabeçalho Bento -->
        <section class="bento-header">
          <div class="bento-header-left">
            <div class="admin-shield-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <path d="M9 12l2 2 4-4"></path>
              </svg>
            </div>
            <div class="header-titles">
              <div class="header-badge-row">
                <span class="role-badge-glass">
                  <span class="pulse-dot"></span>
                  Painel Administrativo Restrito
                </span>
                <span class="security-pill">Validado pelas Regras do Firebase</span>
              </div>
              <h1 class="page-title">Cadastro de Instituições</h1>
              <p class="page-sub">
                Crie credenciais oficiais de universidades, defina campi, gere IDs únicos e habilite recursos Facilitador Plus sem interromper sua sessão.
              </p>
            </div>
          </div>

          <div class="bento-header-actions">
            <div class="header-stat-chip">
              <span class="stat-chip-val">{{ instituicoes.length }}</span>
              <span class="stat-chip-lbl">{{ instituicoes.length === 1 ? 'Instituição' : 'Instituições' }}</span>
            </div>
            <button
              type="button"
              :class="['btn-refresh-glass', { 'is-spinning': carregandoLista }]"
              @click="carregarDadosPainel"
              :disabled="carregandoLista"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" class="icon-svg">
                <polyline points="23 4 23 10 17 10"></polyline>
                <polyline points="1 20 1 14 7 14"></polyline>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
              </svg>
              <span>{{ carregandoLista ? 'Atualizando...' : 'Atualizar' }}</span>
            </button>
          </div>
        </section>

        <!-- Grade Bento 2 Colunas -->
        <div class="admin-bento-grid">
          <!-- COLUNA ESQUERDA: Formulário de Registro -->
          <section class="glass-panel">
            <div class="panel-head-row">
              <div>
                <h2 class="panel-title">Nova Instituição</h2>
                <p class="panel-sub">Preencha os dados da universidade e suas credenciais de acesso.</p>
              </div>
              <span class="type-lock-pill">Tipo: Instituição</span>
            </div>

            <form @submit.prevent="handleSubmit" class="admin-form">
              <div class="form-row-2col">
                <div class="field-group field-span-main">
                  <label for="faculdade" class="field-label">Nome da Faculdade / Instituição *</label>
                  <input
                    id="faculdade"
                    v-model="form.faculdade"
                    type="text"
                    class="glass-input"
                    placeholder="Ex: Universidade Federal de Minas Gerais"
                    required
                    :disabled="submitting"
                  />
                </div>

                <div class="field-group field-span-sigla">
                  <label for="sigla" class="field-label">
                    Sigla <span class="label-opt">(Opc.)</span>
                  </label>
                  <input
                    id="sigla"
                    v-model="form.sigla"
                    type="text"
                    maxlength="12"
                    class="glass-input input-uppercase"
                    placeholder="UFMG"
                    :disabled="submitting"
                  />
                </div>
              </div>

              <!-- ID Automático com Regeneração e Status -->
              <div class="field-group">
                <div class="label-flex-row">
                  <label for="idInst" class="field-label">ID Único da Instituição</label>
                  <span
                    v-if="idStatus === 'available'"
                    class="id-status-pill is-ok"
                  >
                    ✓ Disponível
                  </span>
                  <span
                    v-else-if="idStatus === 'taken'"
                    class="id-status-pill is-taken"
                  >
                    ✕ Já em uso
                  </span>
                  <span v-else-if="idStatus === 'checking'" class="id-status-pill is-checking">
                    Verificando...
                  </span>
                </div>

                <div class="id-input-group">
                  <input
                    id="idInst"
                    v-model="form.idInstituicao"
                    type="text"
                    readonly
                    maxlength="8"
                    class="glass-input input-mono notranslate"
                    translate="no"
                  />
                  <button
                    type="button"
                    class="btn-inline-tool"
                    @click="regenerarId(true)"
                    :disabled="submitting"
                    title="Gerar novo identificador único"
                  >
                    🔄 Regenerar
                  </button>
                  <button
                    type="button"
                    class="btn-inline-tool"
                    @click="copiarTexto(form.idInstituicao, 'ID copiado!')"
                    title="Copiar ID"
                  >
                    📋 Copiar
                  </button>
                </div>
                <span class="field-hint">Gerado automaticamente (até 8 caracteres alfanuméricos, sem símbolos).</span>
              </div>

              <!-- Campus / Localizações -->
              <div class="field-group">
                <label for="campusInput" class="field-label">Campus / Localizações</label>
                <div class="campus-add-row">
                  <input
                    id="campusInput"
                    v-model="campusInput"
                    type="text"
                    class="glass-input"
                    placeholder="Ex: Belo Horizonte, Montes Claros..."
                    :disabled="submitting"
                    @keydown.enter.prevent="adicionarCampus"
                  />
                  <button
                    type="button"
                    class="btn-add-campus"
                    @click="adicionarCampus"
                    :disabled="submitting || !campusInput.trim()"
                    aria-label="Adicionar campus"
                  >
                    + Adicionar
                  </button>
                </div>

                <div v-if="form.campi.length > 0" class="campi-chips-wrap">
                  <span v-for="(campus, idx) in form.campi" :key="`${campus}-${idx}`" class="campus-chip">
                    <span class="notranslate" translate="no">{{ campus }}</span>
                    <button
                      type="button"
                      class="chip-remove-btn"
                      @click="removerCampus(idx)"
                      :aria-label="`Remover campus ${campus}`"
                    >
                      &times;
                    </button>
                  </span>
                </div>
              </div>

              <!-- E-mail da Instituição -->
              <div class="field-group">
                <label for="emailInst" class="field-label">E-mail de Acesso da Instituição *</label>
                <input
                  id="emailInst"
                  v-model="form.email"
                  type="email"
                  class="glass-input"
                  placeholder="contato@instituicao.edu.br"
                  required
                  :disabled="submitting"
                />
              </div>

              <!-- Facilitador Plus Toggle Card -->
              <label :class="['plus-toggle-card', { 'is-active': form.facilitadorPlus }]">
                <input
                  v-model="form.facilitadorPlus"
                  type="checkbox"
                  class="plus-checkbox-hidden"
                  :disabled="submitting"
                />
                <div class="plus-toggle-info">
                  <div class="plus-title-line">
                    <span class="plus-title-txt">Facilitador Plus</span>
                    <span class="plus-badge-mini">PLUS</span>
                  </div>
                  <p class="plus-desc">
                    Habilita também recursos de criação de grupos e condução direta de salas VR para esta conta institucional.
                  </p>
                </div>
                <span :class="['toggle-switch-visual', { 'is-on': form.facilitadorPlus }]" aria-hidden="true">
                  <span class="toggle-knob"></span>
                </span>
              </label>

              <!-- Senhas -->
              <div class="form-row-2col">
                <div class="field-group">
                  <label for="senhaInst" class="field-label">Senha de Acesso *</label>
                  <div class="password-input-wrap">
                    <input
                      id="senhaInst"
                      v-model="form.senha"
                      :type="showPass ? 'text' : 'password'"
                      minlength="6"
                      class="glass-input input-with-eye"
                      placeholder="Mínimo 6 caracteres"
                      required
                      :disabled="submitting"
                    />
                    <button
                      type="button"
                      class="btn-eye-toggle"
                      @click="showPass = !showPass"
                      :aria-label="showPass ? 'Ocultar senha' : 'Mostrar senha'"
                    >
                      {{ showPass ? '🙈' : '👁️' }}
                    </button>
                  </div>
                </div>

                <div class="field-group">
                  <label for="confirmaSenhaInst" class="field-label">Confirmar Senha *</label>
                  <div class="password-input-wrap">
                    <input
                      id="confirmaSenhaInst"
                      v-model="form.confirmaSenha"
                      :type="showConfirmPass ? 'text' : 'password'"
                      minlength="6"
                      class="glass-input input-with-eye"
                      placeholder="Repita a senha"
                      required
                      :disabled="submitting"
                    />
                    <button
                      type="button"
                      class="btn-eye-toggle"
                      @click="showConfirmPass = !showConfirmPass"
                      :aria-label="showConfirmPass ? 'Ocultar confirmação' : 'Mostrar confirmação'"
                    >
                      {{ showConfirmPass ? '🙈' : '👁️' }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Medidor de força / match -->
              <div v-if="form.senha" class="password-feedback-row">
                <div class="strength-bar-track">
                  <div
                    class="strength-bar-fill"
                    :style="{ width: `${passwordStrength.pct}%`, background: passwordStrength.color }"
                  ></div>
                </div>
                <div class="strength-labels-row">
                  <span class="strength-txt" :style="{ color: passwordStrength.color }">{{ passwordStrength.label }}</span>
                  <span
                    v-if="form.confirmaSenha"
                    :class="['match-txt', passwordsMatch ? 'is-ok' : 'is-err']"
                  >
                    {{ passwordsMatch ? '✓ Senhas coincidem' : '✕ Senhas não coincidem' }}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                class="btn-submit-primary"
                :disabled="submitting || idStatus === 'taken'"
              >
                <span v-if="submitting" class="btn-spinner"></span>
                <span>{{ submitting ? 'Registrando com segurança...' : 'Registrar Instituição' }}</span>
              </button>
            </form>

            <!-- Card de Resumo Pós-Criação -->
            <div v-if="ultimaInstituicaoCriada" class="created-summary-box">
              <div class="summary-head">
                <span class="summary-badge">✓ Instituição Registrada</span>
                <button
                  type="button"
                  class="btn-copy-summary"
                  @click="copiarResumoCriacao(ultimaInstituicaoCriada)"
                >
                  📋 Copiar credenciais
                </button>
              </div>
              <div class="summary-grid">
                <div>
                  <span class="sum-lbl">Instituição</span>
                  <strong class="sum-val notranslate" translate="no">{{ ultimaInstituicaoCriada.nomeFaculdade }}</strong>
                </div>
                <div>
                  <span class="sum-lbl">ID (Código de Vínculo)</span>
                  <strong class="sum-val mono notranslate" translate="no">{{ ultimaInstituicaoCriada.instituicaoId }}</strong>
                </div>
                <div>
                  <span class="sum-lbl">E-mail de Login</span>
                  <strong class="sum-val notranslate" translate="no">{{ ultimaInstituicaoCriada.email }}</strong>
                </div>
                <div>
                  <span class="sum-lbl">Registrado por</span>
                  <strong class="sum-val notranslate" translate="no">{{ ultimaInstituicaoCriada.criadoPor }}</strong>
                </div>
              </div>
            </div>
          </section>

          <!-- COLUNA DIREITA: Diretório de Instituições & Auditoria -->
          <section class="glass-panel">
            <div class="panel-head-row">
              <div class="segmented-tabs">
                <div :class="['segmented-slider', { 'is-right': activeRightTab === 'auditoria' }]"></div>
                <button
                  type="button"
                  :class="['segmented-tab-btn', { active: activeRightTab === 'instituicoes' }]"
                  @click="activeRightTab = 'instituicoes'"
                >
                  <span>Instituições</span>
                  <span class="tab-pill-num">{{ instituicoes.length }}</span>
                </button>
                <button
                  type="button"
                  :class="['segmented-tab-btn', { active: activeRightTab === 'auditoria' }]"
                  @click="activeRightTab = 'auditoria'"
                >
                  <span>Auditoria</span>
                  <span class="tab-pill-num">{{ auditLogs.length }}</span>
                </button>
              </div>
            </div>

            <!-- ABA 1: LISTA DE INSTITUIÇÕES -->
            <div v-if="activeRightTab === 'instituicoes'" class="directory-body">
              <div class="search-box-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon-svg">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  v-model="buscaInstituicao"
                  type="text"
                  class="search-input"
                  placeholder="Buscar por nome, sigla, ID ou e-mail..."
                />
                <button v-if="buscaInstituicao" type="button" class="btn-clear" @click="buscaInstituicao = ''">&times;</button>
              </div>

              <div v-if="carregandoLista" class="skeleton-stack">
                <div class="skeleton-card shimmer" v-for="n in 4" :key="n"></div>
              </div>

              <div v-else-if="instituicoesPaginadas.length === 0" class="empty-panel-box">
                <span class="empty-emoji">🏛️</span>
                <p>Nenhuma instituição encontrada para os filtros aplicados.</p>
              </div>

              <div v-else class="inst-cards-list">
                <article v-for="inst in instituicoesPaginadas" :key="inst.id" class="inst-directory-card">
                  <div class="inst-card-top">
                    <div class="inst-title-group">
                      <h3 class="inst-card-name notranslate" translate="no">{{ inst.nomeFaculdade }}</h3>
                      <span v-if="inst.sigla" class="sigla-pill notranslate" translate="no">{{ inst.sigla }}</span>
                      <span v-if="inst.FacilitadorPlus" class="plus-tag-sm">PLUS</span>
                    </div>

                    <button
                      type="button"
                      class="id-copy-chip notranslate"
                      translate="no"
                      @click="copiarTexto(inst.id, `ID ${inst.id} copiado!`)"
                      title="Copiar ID da instituição"
                    >
                      <span>{{ inst.id }}</span>
                      <span class="copy-ico">📋</span>
                    </button>
                  </div>

                  <div class="inst-email-line notranslate" translate="no">{{ inst.email || 'Sem e-mail registrado' }}</div>

                  <div v-if="inst.campus.length > 0" class="inst-campi-row">
                    <span v-for="c in inst.campus.slice(0, 4)" :key="c" class="mini-campus-tag notranslate" translate="no">
                      📍 {{ c }}
                    </span>
                    <span v-if="inst.campus.length > 4" class="mini-campus-more">
                      +{{ inst.campus.length - 4 }}
                    </span>
                  </div>

                  <div class="inst-card-foot">
                    <div class="inst-metrics-pills">
                      <span class="m-pill">{{ inst.usuariosCount }} usuários</span>
                      <span class="m-pill">{{ inst.gruposCount }} grupos</span>
                      <span class="m-pill">{{ inst.oculosCount }} óculos</span>
                    </div>
                    <span v-if="inst.dataCadastro" class="inst-date-txt">
                      {{ formatarData(inst.dataCadastro) }}
                    </span>
                  </div>
                </article>
              </div>

              <div v-if="totalPaginas > 1" class="pagination-bar">
                <span class="pg-info">Página {{ paginaAtual }} de {{ totalPaginas }}</span>
                <div class="pg-btns">
                  <button
                    type="button"
                    class="pg-btn"
                    :disabled="paginaAtual <= 1"
                    @click="paginaAtual--"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    class="pg-btn"
                    :disabled="paginaAtual >= totalPaginas"
                    @click="paginaAtual++"
                  >
                    Próxima
                  </button>
                </div>
              </div>
            </div>

            <!-- ABA 2: LOG DE AUDITORIA -->
            <div v-else class="directory-body">
              <div v-if="!auditAvailable" class="audit-notice-box">
                <strong>Auditoria pendente de publicação de regras</strong>
                <p>
                  Publique o arquivo <code>database.rules.json</code> atualizado no Console do Firebase para ativar a leitura e gravação da trilha imutável <code>_admin_audit_logs</code>.
                </p>
              </div>

              <div v-else-if="auditLogs.length === 0" class="empty-panel-box">
                <span class="empty-emoji">🛡️</span>
                <p>Ainda não há eventos de auditoria registrados nesta trilha.</p>
              </div>

              <div v-else class="audit-list">
                <div v-for="log in auditLogs" :key="log.id" class="audit-row-card">
                  <div class="audit-row-top">
                    <span class="audit-action-tag">+ Nova Instituição</span>
                    <span class="audit-time">{{ formatarDataHora(log.timestamp) }}</span>
                  </div>
                  <div class="audit-main-txt">
                    <strong class="notranslate" translate="no">{{ log.nomeFaculdade }}</strong>
                    <span class="audit-id-chip notranslate" translate="no">{{ log.instituicaoId }}</span>
                  </div>
                  <div class="audit-meta-txt">
                    <span>Conta: <strong class="notranslate" translate="no">{{ log.instituicaoEmail }}</strong></span>
                    <span>Admin: <strong class="notranslate" translate="no">{{ log.adminEmail }}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../firebase'
import { useAuthStore } from '../stores/auth'
import {
  gerarIdInstituicao,
  verificarIdDisponivel,
  listarInstituicoes,
  listarLogsAuditoria,
  registrarNovaInstituicao
} from '../services/adminInstituicaoService'
import TopNavbar from '../components/generic/TopNavbar.vue'

const router = useRouter()
const authStore = useAuthStore()

const isVerifying = ref(true)
const isAuthorized = ref(false)
const userData = ref({})

const carregandoLista = ref(false)
const submitting = ref(false)
const showPass = ref(false)
const showConfirmPass = ref(false)
const campusInput = ref('')
const idStatus = ref('idle') // idle | checking | available | taken

const instituicoes = ref([])
const auditLogs = ref([])
const auditAvailable = ref(true)
const ultimaInstituicaoCriada = ref(null)

const activeRightTab = ref('instituicoes')
const buscaInstituicao = ref('')
const paginaAtual = ref(1)
const ITENS_POR_PAGINA = 6

const form = reactive({
  faculdade: '',
  sigla: '',
  idInstituicao: gerarIdInstituicao('', ''),
  campi: [],
  email: '',
  facilitadorPlus: false,
  senha: '',
  confirmaSenha: ''
})

const toast = reactive({
  show: false,
  type: 'success',
  title: '',
  message: ''
})

let toastTimer = null
let idCheckTimer = null

const mostrarToast = (title, message, type = 'success') => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.title = title
  toast.message = message
  toast.type = type
  toast.show = true
  toastTimer = setTimeout(() => {
    toast.show = false
  }, 5000)
}

const verificarDisponibilidadeId = async (idVal) => {
  if (!idVal) {
    idStatus.value = 'idle'
    return
  }
  idStatus.value = 'checking'
  try {
    const livre = await verificarIdDisponivel(idVal)
    idStatus.value = livre ? 'available' : 'taken'
  } catch {
    idStatus.value = 'idle'
  }
}

const regenerarId = (checkNow = false) => {
  form.idInstituicao = gerarIdInstituicao(form.faculdade, form.sigla)
  if (checkNow) {
    verificarDisponibilidadeId(form.idInstituicao)
  } else {
    if (idCheckTimer) clearTimeout(idCheckTimer)
    idCheckTimer = setTimeout(() => {
      verificarDisponibilidadeId(form.idInstituicao)
    }, 350)
  }
}

watch(
  () => [form.faculdade, form.sigla],
  () => {
    regenerarId(false)
  }
)

const adicionarCampus = () => {
  const valor = campusInput.value.trim()
  if (!valor) return
  if (form.campi.some((c) => c.toLowerCase() === valor.toLowerCase())) {
    mostrarToast('Campus duplicado', 'Este campus já está na lista.', 'error')
    return
  }
  form.campi.push(valor)
  campusInput.value = ''
}

const removerCampus = (idx) => {
  form.campi.splice(idx, 1)
}

const passwordsMatch = computed(() => form.senha === form.confirmaSenha)

const passwordStrength = computed(() => {
  const s = form.senha || ''
  if (!s) return { pct: 0, label: '', color: '#94a3b8' }
  let score = 0
  if (s.length >= 6) score++
  if (s.length >= 10) score++
  if (/[A-Z]/.test(s) && /[a-z]/.test(s)) score++
  if (/[0-9]/.test(s) && /[^A-Za-z0-9]/.test(s)) score++

  if (score <= 1) return { pct: 25, label: 'Senha fraca', color: '#ef4444' }
  if (score === 2) return { pct: 55, label: 'Senha razoável', color: '#f59e0b' }
  if (score === 3) return { pct: 80, label: 'Senha boa', color: '#0071e3' }
  return { pct: 100, label: 'Senha forte', color: '#10b981' }
})

const copiarTexto = async (texto, msgSucesso = 'Copiado!') => {
  try {
    await navigator.clipboard.writeText(String(texto))
    mostrarToast('Copiado', msgSucesso, 'success')
  } catch {
    mostrarToast('Aviso', 'Não foi possível copiar automaticamente.', 'error')
  }
}

const copiarResumoCriacao = (inst) => {
  const resumo = [
    `Instituição: ${inst.nomeFaculdade}${inst.sigla ? ` (${inst.sigla})` : ''}`,
    `ID da Instituição: ${inst.instituicaoId}`,
    `E-mail: ${inst.email}`,
    inst.campus?.length ? `Campus: ${inst.campus.join(', ')}` : null,
    inst.FacilitadorPlus ? 'Recursos: Facilitador Plus habilitado' : null
  ]
    .filter(Boolean)
    .join('\n')
  copiarTexto(resumo, 'Resumo das credenciais copiado para a área de transferência!')
}

const carregarDadosPainel = async () => {
  carregandoLista.value = true
  try {
    const [insts, auditRes] = await Promise.all([listarInstituicoes(), listarLogsAuditoria()])
    instituicoes.value = insts
    auditLogs.value = auditRes.logs
    auditAvailable.value = auditRes.available
  } catch (err) {
    console.error('Erro ao carregar painel admin:', err)
    mostrarToast('Erro ao carregar lista', 'Não foi possível consultar as instituições no Firebase.', 'error')
  } finally {
    carregandoLista.value = false
  }
}

const handleSubmit = async () => {
  if (!passwordsMatch.value) {
    mostrarToast('Senhas diferentes', 'A senha e a confirmação precisam ser idênticas.', 'error')
    return
  }

  submitting.value = true
  try {
    const criada = await registrarNovaInstituicao({
      idInstituicao: form.idInstituicao,
      faculdade: form.faculdade,
      sigla: form.sigla,
      campi: form.campi,
      email: form.email,
      senha: form.senha,
      confirmaSenha: form.confirmaSenha,
      facilitadorPlus: form.facilitadorPlus
    })

    ultimaInstituicaoCriada.value = criada
    mostrarToast('Instituição registrada!', `${criada.nomeFaculdade} (${criada.instituicaoId}) criada com sucesso.`, 'success')

    form.faculdade = ''
    form.sigla = ''
    form.campi = []
    form.email = ''
    form.facilitadorPlus = false
    form.senha = ''
    form.confirmaSenha = ''
    campusInput.value = ''
    regenerarId(true)

    await carregarDadosPainel()
  } catch (err) {
    mostrarToast('Não foi possível registrar', err?.message || 'Erro inesperado ao criar instituição.', 'error')
  } finally {
    submitting.value = false
  }
}

const instituicoesFiltradas = computed(() => {
  const q = buscaInstituicao.value.trim().toLowerCase()
  if (!q) return instituicoes.value
  return instituicoes.value.filter(
    (inst) =>
      inst.nomeFaculdade.toLowerCase().includes(q) ||
      inst.sigla.toLowerCase().includes(q) ||
      inst.id.toLowerCase().includes(q) ||
      inst.email.toLowerCase().includes(q) ||
      inst.campus.some((c) => c.toLowerCase().includes(q))
  )
})

const totalPaginas = computed(() =>
  Math.max(1, Math.ceil(instituicoesFiltradas.value.length / ITENS_POR_PAGINA))
)

const instituicoesPaginadas = computed(() => {
  const ini = (paginaAtual.value - 1) * ITENS_POR_PAGINA
  return instituicoesFiltradas.value.slice(ini, ini + ITENS_POR_PAGINA)
})

watch(buscaInstituicao, () => {
  paginaAtual.value = 1
})

watch(totalPaginas, (total) => {
  if (paginaAtual.value > total) paginaAtual.value = total
})

const formatarData = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR')
}

const formatarDataHora = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('pt-BR')
}

onMounted(async () => {
  try {
    const profile = await authStore.getUserProfile()
    const currentUser = auth.currentUser
    const serverAllowed = await authStore.verifySuperAdmin(currentUser, { force: true })

    if (!currentUser || !serverAllowed) {
      router.replace(profile && profile.tipo !== 'indefinido' ? '/home' : '/')
      return
    }

    userData.value = profile || {
      email: currentUser.email,
      uid: currentUser.uid,
      id: currentUser.uid,
      nome: currentUser.email?.split('@')[0] || 'Administrador',
      tipo: 'admin',
      isSuperAdmin: true,
      isAdminOnly: true
    }

    isAuthorized.value = true
    await Promise.all([carregarDadosPainel(), verificarDisponibilidadeId(form.idInstituicao)])
  } catch (error) {
    console.error('Falha na verificação administrativa:', error)
    router.replace('/home')
  } finally {
    isVerifying.value = false
  }
})

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (idCheckTimer) clearTimeout(idCheckTimer)
})
</script>

<style scoped>
.admin-navbar-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 9999px;
  background: linear-gradient(135deg, rgba(238, 242, 255, 0.95), rgba(224, 231, 255, 0.95));
  border: 1px solid rgba(129, 140, 248, 0.7);
  color: #3730a3;
  font-size: 0.76rem;
  font-weight: 800;
  white-space: nowrap;
}

.admin-shield-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4f46e5;
  box-shadow: 0 0 8px #4f46e5;
}

/* Toast Flutuante */
.floating-toast-glass {
  position: fixed;
  top: 76px;
  right: 24px;
  z-index: 12000;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 410px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.16);
}
.floating-toast-glass.success { border-left: 4px solid #10b981; }
.floating-toast-glass.error { border-left: 4px solid #ef4444; }

.toast-icon-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.85rem;
  flex-shrink: 0;
}
.floating-toast-glass.success .toast-icon-circle { background: #dcfce7; color: #15803d; }
.floating-toast-glass.error .toast-icon-circle { background: #fee2e2; color: #b91c1c; }

.toast-text-group { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.toast-title { font-size: 0.84rem; font-weight: 800; color: #0f172a; }
.toast-message { font-size: 0.77rem; color: #475569; line-height: 1.35; word-break: break-word; }
.toast-close-btn { border: none; background: transparent; color: #94a3b8; font-size: 1.2rem; cursor: pointer; padding: 0 4px; }

.toast-slide-enter-active, .toast-slide-leave-active { transition: all 0.25s ease; }
.toast-slide-enter-from, .toast-slide-leave-to { opacity: 0; transform: translateX(24px); }

/* Layout Bento */
.admin-bento-page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.bento-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 20px 24px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.bento-header-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
  flex: 1 1 340px;
}

.admin-shield-avatar {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(135deg, #4338ca 0%, #0071e3 60%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 10px 24px rgba(67, 56, 202, 0.28);
}
.admin-shield-avatar svg { width: 28px; height: 28px; }

.header-titles { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.header-badge-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.role-badge-glass {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  color: #3730a3;
}
.pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #4f46e5; box-shadow: 0 0 8px #4f46e5; }

.security-pill {
  font-size: 0.7rem;
  font-weight: 700;
  color: #047857;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  padding: 3px 10px;
  border-radius: 9999px;
}

.page-title { margin: 0; font-size: 1.5rem; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
.page-sub { margin: 0; font-size: 0.87rem; color: #64748b; line-height: 1.4; }

.bento-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.header-stat-chip {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}
.stat-chip-val { font-size: 1.05rem; font-weight: 800; color: #0071e3; }
.stat-chip-lbl { font-size: 0.76rem; font-weight: 700; color: #64748b; }

.btn-refresh-glass {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(203, 213, 225, 0.9);
  color: #334155;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}
.btn-refresh-glass:hover:not(:disabled) { background: #ffffff; border-color: #93c5fd; color: #0071e3; }
.btn-refresh-glass:disabled { opacity: 0.55; cursor: not-allowed; }
.icon-svg { width: 16px; height: 16px; flex-shrink: 0; }
.btn-refresh-glass.is-spinning .icon-svg { animation: spinSmooth 0.85s linear infinite; }
@keyframes spinSmooth { to { transform: rotate(360deg); } }

/* Grade Principal 2 Colunas */
.admin-bento-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  gap: 18px;
  align-items: start;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.94);
  border-radius: 22px;
  padding: 22px 24px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.panel-head-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.panel-title { margin: 0; font-size: 1.15rem; font-weight: 800; color: #0f172a; }
.panel-sub { margin: 2px 0 0 0; font-size: 0.8rem; color: #64748b; }

.type-lock-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #0071e3;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 4px 10px;
  border-radius: 9999px;
  white-space: nowrap;
}

/* Formulário */
.admin-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-row-2col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.field-span-main { grid-column: auto; }

.field-group { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.field-label { font-size: 0.8rem; font-weight: 700; color: #1e293b; }
.label-opt { font-weight: 500; color: #64748b; }
.field-hint { font-size: 0.72rem; color: #64748b; }

.glass-input {
  width: 100%;
  padding: 10px 13px;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.glass-input:focus {
  border-color: #0071e3;
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.14);
}
.glass-input:read-only {
  background: #f8fafc;
  color: #334155;
}
.input-uppercase { text-transform: uppercase; }
.input-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; letter-spacing: 0.08em; font-weight: 800; }

.label-flex-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.id-status-pill {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 9999px;
}
.id-status-pill.is-ok { background: #dcfce7; color: #15803d; }
.id-status-pill.is-taken { background: #fee2e2; color: #b91c1c; }
.id-status-pill.is-checking { background: #f1f5f9; color: #475569; }

.id-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-inline-tool {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.btn-inline-tool:hover:not(:disabled) { background: #ffffff; border-color: #93c5fd; color: #0071e3; }

.campus-add-row {
  display: flex;
  gap: 8px;
}
.btn-add-campus {
  padding: 0 16px;
  border-radius: 12px;
  border: none;
  background: #0071e3;
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease;
}
.btn-add-campus:hover:not(:disabled) { background: #005bb5; }
.btn-add-campus:disabled { background: #94a3b8; cursor: not-allowed; }

.campi-chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 4px;
}
.campus-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
  font-size: 0.78rem;
  font-weight: 700;
}
.chip-remove-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  padding: 0 2px;
}
.chip-remove-btn:hover { color: #dc2626; }

/* Facilitador Plus Card */
.plus-toggle-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}
.plus-toggle-card.is-active {
  background: linear-gradient(135deg, rgba(245, 243, 255, 0.95), rgba(238, 242, 255, 0.95));
  border-color: #a78bfa;
}
.plus-checkbox-hidden {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.plus-toggle-info { display: flex; flex-direction: column; gap: 3px; }
.plus-title-line { display: flex; align-items: center; gap: 7px; }
.plus-title-txt { font-size: 0.88rem; font-weight: 800; color: #0f172a; }
.plus-badge-mini { font-size: 0.65rem; font-weight: 800; padding: 2px 6px; border-radius: 6px; background: #7c3aed; color: #ffffff; }
.plus-desc { margin: 0; font-size: 0.75rem; color: #64748b; line-height: 1.35; }

.toggle-switch-visual {
  width: 44px;
  height: 24px;
  border-radius: 9999px;
  background: #cbd5e1;
  padding: 2px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  transition: background-color 0.2s ease;
}
.toggle-switch-visual.is-on { background: #7c3aed; }
.toggle-knob {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
  transition: transform 0.2s ease;
}
.toggle-switch-visual.is-on .toggle-knob { transform: translateX(20px); }

/* Senhas */
.password-input-wrap { position: relative; display: flex; align-items: center; }
.input-with-eye { padding-right: 40px; }
.btn-eye-toggle {
  position: absolute;
  right: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.95rem;
  padding: 4px;
}

.password-feedback-row { display: flex; flex-direction: column; gap: 5px; }
.strength-bar-track { width: 100%; height: 6px; border-radius: 9999px; background: #e2e8f0; overflow: hidden; }
.strength-bar-fill { height: 100%; border-radius: 9999px; transition: width 0.25s ease; }
.strength-labels-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.73rem; font-weight: 700; gap: 8px; flex-wrap: wrap; }
.match-txt.is-ok { color: #059669; }
.match-txt.is-err { color: #dc2626; }

.btn-submit-primary {
  width: 100%;
  padding: 13px 18px;
  border-radius: 14px;
  border: none;
  background: linear-gradient(135deg, #0071e3 0%, #2563eb 100%);
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.26);
  transition: filter 0.18s ease, box-shadow 0.18s ease;
}
.btn-submit-primary:hover:not(:disabled) { filter: brightness(1.05); box-shadow: 0 14px 28px rgba(0, 113, 227, 0.34); }
.btn-submit-primary:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }
.btn-spinner { width: 17px; height: 17px; border: 2px solid rgba(255, 255, 255, 0.35); border-top-color: #ffffff; border-radius: 50%; animation: spinSmooth 0.8s linear infinite; }

/* Card Resumo Pós-Criação */
.created-summary-box {
  padding: 14px 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(236, 253, 245, 0.95), rgba(239, 246, 255, 0.9));
  border: 1px solid #86efac;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.summary-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.summary-badge { font-size: 0.78rem; font-weight: 800; color: #15803d; }
.btn-copy-summary { padding: 5px 10px; border-radius: 9px; border: 1px solid #86efac; background: #ffffff; color: #15803d; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
.summary-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.sum-lbl { display: block; font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: #64748b; }
.sum-val { font-size: 0.82rem; color: #0f172a; word-break: break-word; }
.sum-val.mono { font-family: monospace; color: #0071e3; }

/* Diretório & Auditoria (Coluna Direita) */
.segmented-tabs {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 13px;
  background: rgba(241, 245, 249, 0.94);
  border: 1px solid rgba(226, 232, 240, 0.9);
  width: 100%;
}
.segmented-slider {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(50% - 4px);
  height: calc(100% - 8px);
  border-radius: 9px;
  background: #ffffff;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.segmented-slider.is-right { transform: translateX(100%); }
.segmented-tab-btn {
  position: relative;
  z-index: 1;
  border: none;
  background: transparent;
  padding: 8px 12px;
  font-size: 0.84rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.segmented-tab-btn.active { color: #0071e3; }
.tab-pill-num { font-size: 0.71rem; font-weight: 700; padding: 1px 7px; border-radius: 9999px; background: rgba(148, 163, 184, 0.2); color: #475569; }
.segmented-tab-btn.active .tab-pill-num { background: rgba(0, 113, 227, 0.12); color: #0071e3; }

.directory-body { display: flex; flex-direction: column; gap: 12px; }
.search-box-wrap { position: relative; display: flex; align-items: center; }
.search-icon-svg { position: absolute; left: 12px; width: 15px; height: 15px; color: #94a3b8; pointer-events: none; }
.search-input {
  width: 100%;
  padding: 9px 32px 9px 36px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.84rem;
  color: #0f172a;
  outline: none;
}
.search-input:focus { border-color: #0071e3; box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.12); }
.btn-clear { position: absolute; right: 10px; border: none; background: transparent; color: #64748b; font-size: 1.1rem; cursor: pointer; }

.skeleton-stack { display: flex; flex-direction: column; gap: 10px; }
.skeleton-card { height: 92px; border-radius: 14px; }
.shimmer { background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: shimmerAnim 1.4s infinite linear; }
@keyframes shimmerAnim { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

.empty-panel-box { text-align: center; padding: 32px 16px; background: #f8fafc; border: 1.5px dashed #cbd5e1; border-radius: 16px; color: #64748b; font-size: 0.85rem; }
.empty-emoji { font-size: 2rem; display: block; margin-bottom: 6px; }

.inst-cards-list, .audit-list { display: flex; flex-direction: column; gap: 10px; }

.inst-directory-card {
  padding: 13px 15px;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
.inst-card-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.inst-title-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
.inst-card-name { margin: 0; font-size: 0.95rem; font-weight: 800; color: #0f172a; word-break: break-word; }
.sigla-pill { font-size: 0.68rem; font-weight: 800; background: #e2e8f0; color: #334155; padding: 2px 7px; border-radius: 6px; }
.plus-tag-sm { font-size: 0.64rem; font-weight: 800; background: #f3e8ff; color: #7c3aed; border: 1px solid #ddd6fe; padding: 2px 6px; border-radius: 6px; }

.id-copy-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 8px;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #0071e3;
  font-family: monospace;
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
}
.copy-ico { font-size: 0.75rem; }
.inst-email-line { font-size: 0.77rem; color: #64748b; word-break: break-all; }

.inst-campi-row { display: flex; flex-wrap: wrap; gap: 5px; }
.mini-campus-tag { font-size: 0.7rem; font-weight: 600; color: #334155; background: #ffffff; border: 1px solid #e2e8f0; padding: 2px 7px; border-radius: 6px; }
.mini-campus-more { font-size: 0.7rem; font-weight: 700; color: #64748b; padding: 2px 4px; }

.inst-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid #e2e8f0; }
.inst-metrics-pills { display: flex; gap: 5px; flex-wrap: wrap; }
.m-pill { font-size: 0.69rem; font-weight: 700; color: #475569; background: #ffffff; border: 1px solid #e2e8f0; padding: 2px 7px; border-radius: 9999px; }
.inst-date-txt { font-size: 0.7rem; color: #94a3b8; font-weight: 600; }

.pagination-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 6px; }
.pg-info { font-size: 0.76rem; color: #64748b; font-weight: 600; }
.pg-btns { display: flex; gap: 6px; }
.pg-btn { padding: 5px 11px; border-radius: 9px; border: 1px solid #cbd5e1; background: #ffffff; font-size: 0.76rem; font-weight: 700; color: #334155; cursor: pointer; }
.pg-btn:disabled { opacity: 0.45; cursor: not-allowed; }

/* Auditoria */
.audit-notice-box { padding: 14px 16px; border-radius: 14px; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 0.8rem; line-height: 1.45; }
.audit-notice-box p { margin: 6px 0 0 0; }
.audit-row-card { padding: 11px 14px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 5px; }
.audit-row-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.audit-action-tag { font-size: 0.69rem; font-weight: 800; color: #15803d; background: #dcfce7; padding: 2px 7px; border-radius: 6px; }
.audit-time { font-size: 0.7rem; color: #64748b; }
.audit-main-txt { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.86rem; color: #0f172a; }
.audit-id-chip { font-family: monospace; font-size: 0.74rem; font-weight: 800; color: #0071e3; background: #eff6ff; padding: 2px 6px; border-radius: 6px; }
.audit-meta-txt { display: flex; flex-direction: column; gap: 2px; font-size: 0.74rem; color: #475569; word-break: break-word; }

@media (max-width: 960px) {
  .admin-bento-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .floating-toast-glass {
    left: 12px;
    right: 12px;
    top: 64px;
    max-width: none;
  }
  .bento-header {
    padding: 16px;
  }
  .bento-header-left {
    flex-basis: 100%;
    gap: 12px;
  }
  .bento-header-actions {
    width: 100%;
  }
  .bento-header-actions > * {
    flex: 1;
    justify-content: center;
  }
  .page-title {
    font-size: 1.25rem;
  }
  .glass-panel {
    padding: 16px 14px;
    border-radius: 18px;
  }
  .form-row-2col,
  .summary-grid {
    grid-template-columns: 1fr;
  }
  .id-input-group,
  .campus-add-row {
    flex-wrap: wrap;
  }
  .btn-inline-tool,
  .btn-add-campus {
    flex: 1;
    padding: 10px 12px;
  }
  .glass-input,
  .search-input {
    font-size: 16px;
  }
}
</style>
