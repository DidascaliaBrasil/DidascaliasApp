<template>
  <div class="linkar-overlay" @click.self="$emit('fechar')">
    <div class="panel-content-glass">
      
      <!-- Navbar do Painel Glass -->
      <nav class="panel-navbar">
        <div class="logo-area">
          <img src="../../assets/Didas_Logo.png" alt="Didascalias Logo" class="main-logo" />
          <div class="brand-text-group">
            <span class="brand-name notranslate" translate="no">Didascalias</span>
            <span class="panel-tag">VR DEVICE MANAGER</span>
          </div>
        </div>
        <button class="btn-fechar-panel" @click="$emit('fechar')" aria-label="Fechar painel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </nav>

      <!-- Área com Scroll -->
      <div class="scroll-area">
        <div class="header-section">
          <div class="header-badge">
            <span class="active-dot"></span>
            <span>Dispositivos Registrados</span>
          </div>
          <h2 class="panel-heading">Óculos VR Cadastrados</h2>
          <p class="subtitle">Gerencie, renomeie os modelos e desvincule óculos da sua instituição.</p>
        </div>

        <div v-if="loading" class="loading-state-glass">
          <div class="spinner-glass"></div>
          <p>Buscando dispositivos cadastrados...</p>
        </div>

        <div v-else>
          <transition-group name="list-anim" tag="div" class="cards-stack" v-if="devices.length > 0">
            <div
              v-for="device in devices"
              :key="device.id"
              :class="['device-card-glass', { 'is-in-active-room': Boolean(salasAtivasPorOculos[device.id]) }]"
            >
              
              <div class="card-head">
                <div class="device-icon-wrapper">
                  <span class="vr-icon">🥽</span>
                </div>
                
                <div class="title-area-glass">
                  <!-- Modo Edição de Nome -->
                  <div v-if="editingId === device.id" class="edit-box-glass">
                    <input 
                      v-model="editName" 
                      type="text" 
                      class="input-edit-glass" 
                      @keyup.enter="saveRename(device.id)"
                      ref="editInput"
                      placeholder="Nome do dispositivo"
                    />
                    <div class="edit-actions-row">
                      <button class="btn-action-save" @click="saveRename(device.id)" title="Salvar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </button>
                      <button class="btn-action-cancel" @click="cancelRename" title="Cancelar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Modo Visualização de Nome -->
                  <div v-else class="view-title-row">
                    <h3 class="device-name-text notranslate" translate="no">{{ device.modelo || 'Óculos VR Cadastrado' }}</h3>
                    <button
                      :class="['btn-rename-pill', { 'is-locked-action': Boolean(salasAtivasPorOculos[device.id]) }]"
                      @click="startRename(device)"
                      :title="salasAtivasPorOculos[device.id] ? 'Bloqueado enquanto em uso na sala ativa' : 'Renomear dispositivo'"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-pencil">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                      <span>{{ salasAtivasPorOculos[device.id] ? '🔒 Bloqueado' : 'Editar' }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div v-if="salasAtivasPorOculos[device.id]" class="active-room-lock-badge">
                <span class="active-lock-dot"></span>
                <span>
                  Em uso na sala
                  <strong class="notranslate" translate="no">"{{ salasAtivasPorOculos[device.id].roomName }}"</strong>
                  · Protegido
                </span>
              </div>

              <div class="card-meta-glass">
                <div class="info-row">
                  <span class="meta-label">ID do Dispositivo:</span>
                  <span class="meta-value code-chip notranslate" translate="no" :title="device.id">{{ device.id }}</span>
                </div>
                <div class="info-row">
                  <span class="meta-label">Sincronizado em:</span>
                  <span class="meta-value">{{ formatarData(device.dataRegistro) || 'Registrado' }}</span>
                </div>
              </div>

              <div class="card-footer-delete">
                <button
                  :class="['btn-delete-glass', { 'is-locked-action': Boolean(salasAtivasPorOculos[device.id]) }]"
                  @click="deleteDevice(device)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-trash">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  {{ salasAtivasPorOculos[device.id] ? '🔒 Desvincular bloqueado (Sala Ativa)' : 'Desvincular da Instituição' }}
                </button>
              </div>
              
            </div>
          </transition-group>

          <div v-else class="empty-state-panel">
            <div class="empty-emoji-ring">🏝️</div>
            <h3>Nenhum óculos ativo</h3>
            <p>Não há óculos cadastrados para esta instituição no momento.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Confirmação Elegante para Desvincular Óculos -->
    <Teleport to="body">
      <Transition name="glass-confirm">
        <div v-if="deviceParaExcluir" class="unlink-modal-overlay" @click.self="!excluindoDevice && (deviceParaExcluir = null)">
          <div class="unlink-modal-card" @click.stop>
            <div class="unlink-icon-circle" aria-hidden="true">🥽</div>
            <h3 class="unlink-title">Desvincular Óculos VR?</h3>
            <p class="unlink-desc">
              O dispositivo <strong class="notranslate" translate="no">{{ deviceParaExcluir.modelo || deviceParaExcluir.id }}</strong> será removido desta instituição e precisará ser sincronizado novamente para uso futuro.
            </p>
            <div class="unlink-actions-row">
              <button
                type="button"
                class="btn-unlink-cancel"
                :disabled="excluindoDevice"
                @click="deviceParaExcluir = null"
              >
                Cancelar
              </button>
              <button
                type="button"
                class="btn-unlink-confirm"
                :disabled="excluindoDevice"
                @click="confirmarDesvincularDevice"
              >
                {{ excluindoDevice ? 'Removendo...' : 'Sim, Desvincular' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <HardwareBloqueadoPopup
      :visible="hardwareBloqueadoPopup.visible"
      :titulo="hardwareBloqueadoPopup.titulo"
      :mensagem="hardwareBloqueadoPopup.mensagem"
      :nome-oculos="hardwareBloqueadoPopup.nomeOculos"
      :nome-sala="hardwareBloqueadoPopup.nomeSala"
      :dica="hardwareBloqueadoPopup.dica"
      @fechar="hardwareBloqueadoPopup.visible = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { getDatabase, ref as dbRef, onValue, update, remove, query, orderByChild, equalTo, get } from 'firebase/database'
import { isSalaAtiva } from '../../utils/salaUtils'
import HardwareBloqueadoPopup from '../generic/HardwareBloqueadoPopup.vue'

const props = defineProps({
  instituicaoId: {
    type: String,
    required: true
  }
})

defineEmits(['fechar'])

const devices = ref([])
const loading = ref(true)
const editingId = ref(null)
const editName = ref('')
const editInput = ref(null)
const salasAtivasPorOculos = ref({})
const deviceParaExcluir = ref(null)
const excluindoDevice = ref(false)

const hardwareBloqueadoPopup = ref({
  visible: false,
  titulo: 'Hardware VR em Uso',
  mensagem: 'Não é possível alterar ou remover o hardware (Óculos VR) enquanto ele estiver em uso em uma sala ativa.',
  nomeOculos: '',
  nomeSala: '',
  dica: 'Encerre a sessão ativa na sala VR primeiro para renomear ou desvincular este dispositivo.'
})

const db = getDatabase()
let unsubscribe = null
let unsubscribeSalasAtivas = null

const formatarData = (dataIso) => {
  if (!dataIso) return ''
  const data = new Date(dataIso)
  return data.toLocaleDateString('pt-BR') + ' às ' + data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const getNomeDispositivo = (deviceOrId) => {
  if (deviceOrId && typeof deviceOrId === 'object') {
    return `${deviceOrId.modelo || 'Óculos VR'} (${deviceOrId.id})`
  }
  const found = devices.value.find((d) => d.id === deviceOrId)
  return found ? `${found.modelo || 'Óculos VR'} (${found.id})` : String(deviceOrId || '')
}

const abrirPopupBloqueio = (deviceOrId, salaAtiva, operacao = 'alterar') => {
  hardwareBloqueadoPopup.value = {
    visible: true,
    titulo: operacao === 'remover' ? 'Remoção Bloqueada (Sala Ativa)' : 'Alteração Bloqueada (Sala Ativa)',
    mensagem:
      operacao === 'remover'
        ? 'Não é possível remover ou desvincular o hardware (Óculos VR) enquanto ele estiver em uso em uma sala ativa.'
        : 'Não é possível alterar os dados do hardware (Óculos VR) enquanto ele estiver em uso em uma sala ativa.',
    nomeOculos: getNomeDispositivo(deviceOrId),
    nomeSala: salaAtiva?.roomName || 'Sala VR Ativa',
    dica: 'Encerre a sessão ativa na sala VR primeiro para renomear ou desvincular este óculos com segurança.'
  }
}

const buscarSalaAtivaDoOculos = async (deviceId) => {
  if (!deviceId) return null
  if (salasAtivasPorOculos.value[deviceId]) {
    return salasAtivasPorOculos.value[deviceId]
  }
  try {
    const qSalas = query(dbRef(db, 'classroom_configs'), orderByChild('activeHeadsetId'), equalTo(deviceId))
    const snap = await get(qSalas)
    if (snap.exists()) {
      const raw = snap.val()
      for (const sId of Object.keys(raw)) {
        if (isSalaAtiva(raw[sId])) {
          return { id: sId, roomName: raw[sId]?.roomName || 'Sala VR Ativa' }
        }
      }
    }
  } catch (err) {
    console.error('Erro ao verificar status ativo do óculos:', err)
  }
  return null
}

onMounted(() => {
  const oculosRef = dbRef(db, `instituicoes/${props.instituicaoId}/oculos`)
  
  unsubscribe = onValue(oculosRef, (snapshot) => {
    loading.value = true
    const data = snapshot.val()
    const tempDevices = []
    
    if (data) {
      for (const [id, info] of Object.entries(data)) {
        tempDevices.push({ id, ...info })
      }
    }
    
    devices.value = tempDevices
    loading.value = false
  })

  const qSalasInst = query(dbRef(db, 'classroom_configs'), orderByChild('instituicaoId'), equalTo(props.instituicaoId))
  unsubscribeSalasAtivas = onValue(qSalasInst, (snapshot) => {
    const mapa = {}
    if (snapshot.exists()) {
      const raw = snapshot.val()
      for (const sId of Object.keys(raw)) {
        const s = raw[sId]
        if (s?.activeHeadsetId && isSalaAtiva(s)) {
          mapa[s.activeHeadsetId] = {
            id: sId,
            roomName: s.roomName || 'Sala VR Ativa'
          }
        }
      }
    }
    salasAtivasPorOculos.value = mapa
    if (editingId.value && mapa[editingId.value]) {
      abrirPopupBloqueio(editingId.value, mapa[editingId.value], 'alterar')
      editingId.value = null
      editName.value = ''
    }
  })
})

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe()
  }
  if (unsubscribeSalasAtivas) {
    unsubscribeSalasAtivas()
  }
})

const startRename = (device) => {
  const salaAtiva = salasAtivasPorOculos.value[device.id]
  if (salaAtiva) {
    abrirPopupBloqueio(device, salaAtiva, 'alterar')
    return
  }
  editingId.value = device.id
  editName.value = device.modelo || ''
  nextTick(() => {
    if (editInput.value && editInput.value[0]) {
      editInput.value[0].focus()
    }
  })
}

const cancelRename = () => {
  editingId.value = null
  editName.value = ''
}

const saveRename = async (deviceId) => {
  if (!editName.value.trim()) return
  const salaAtiva = await buscarSalaAtivaDoOculos(deviceId)
  if (salaAtiva) {
    cancelRename()
    abrirPopupBloqueio(deviceId, salaAtiva, 'alterar')
    return
  }
  try {
    const deviceRef = dbRef(db, `instituicoes/${props.instituicaoId}/oculos/${deviceId}`)
    await update(deviceRef, {
      modelo: editName.value.trim()
    })
    editingId.value = null
  } catch (error) {
    console.error("Erro ao renomear dispositivo:", error)
  }
}

const deleteDevice = async (device) => {
  const salaAtiva = await buscarSalaAtivaDoOculos(device.id)
  if (salaAtiva) {
    abrirPopupBloqueio(device, salaAtiva, 'remover')
    return
  }
  deviceParaExcluir.value = device
}

const confirmarDesvincularDevice = async () => {
  if (!deviceParaExcluir.value || excluindoDevice.value) return
  const target = deviceParaExcluir.value
  excluindoDevice.value = true
  try {
    const salaAtiva = await buscarSalaAtivaDoOculos(target.id)
    if (salaAtiva) {
      deviceParaExcluir.value = null
      abrirPopupBloqueio(target, salaAtiva, 'remover')
      return
    }
    const deviceRef = dbRef(db, `instituicoes/${props.instituicaoId}/oculos/${target.id}`)
    await remove(deviceRef)
    deviceParaExcluir.value = null
  } catch (error) {
    console.error("Erro ao deletar dispositivo:", error)
  } finally {
    excluindoDevice.value = false
  }
}
</script>

<style scoped>
.linkar-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  background: rgba(15, 23, 42, 0.45);
  z-index: 99999;
  display: flex;
  justify-content: flex-end;
}

.panel-content-glass {
  width: 480px;
  max-width: 100vw;
  height: 100%;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  box-shadow: -15px 0 45px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
}

.panel-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 28px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main-logo { width: 34px; height: auto; }

.brand-text-group { display: flex; flex-direction: column; }
.brand-name { font-size: 1.2rem; font-weight: 800; color: #0f172a; letter-spacing: -0.4px; }
.panel-tag { font-size: 0.68rem; font-weight: 700; color: #0071e3; letter-spacing: 0.8px; }

.btn-fechar-panel {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #64748b;
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.btn-fechar-panel:hover {
  background: #fee2e2;
  color: #ef4444;
  border-color: #fca5a5;
}

.btn-fechar-panel svg { width: 18px; height: 18px; }

.scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 28px;
}

.header-section { margin-bottom: 24px; }

.header-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #059669;
  font-size: 0.74rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.active-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.panel-heading {
  font-size: 1.5rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.4px;
  margin: 0 0 6px 0;
}

.subtitle { color: #64748b; font-size: 0.9rem; margin: 0; }

/* Loading State */
.loading-state-glass {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;
  gap: 16px;
  color: #64748b;
  font-weight: 500;
}

.spinner-glass {
  width: 36px;
  height: 36px;
  border: 3px solid rgba(0, 113, 227, 0.15);
  border-top-color: #0071e3;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { 100% { transform: rotate(360deg); } }

/* Cards Stack */
.cards-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.device-card-glass {
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  border: 1.5px solid #e2e8f0;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  transition: all 0.25s ease;
}

.device-card-glass:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.08);
  border-color: #cbd5e1;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.device-icon-wrapper {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  border: 1px solid #bfdbfe;
  flex-shrink: 0;
}

.title-area-glass {
  flex: 1;
  min-width: 0;
}

.view-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.device-name-text {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-rename-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.btn-rename-pill:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #0071e3;
}

.icon-pencil { width: 13px; height: 13px; }

/* Edit Box Inline */
.edit-box-glass {
  display: flex;
  align-items: center;
  gap: 6px;
}

.input-edit-glass {
  flex: 1;
  padding: 6px 10px;
  border: 1.5px solid #0071e3;
  border-radius: 8px;
  font-size: 0.92rem;
  font-weight: 600;
  background: #ffffff;
  color: #0f172a;
  outline: none;
}

.edit-actions-row {
  display: flex;
  gap: 4px;
}

.btn-action-save, .btn-action-cancel {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-action-save { background: #10b981; color: white; }
.btn-action-save:hover { background: #059669; }
.btn-action-save svg { width: 15px; height: 15px; }

.btn-action-cancel { background: #e2e8f0; color: #475569; }
.btn-action-cancel:hover { background: #cbd5e1; }
.btn-action-cancel svg { width: 15px; height: 15px; }

/* Meta */
.card-meta-glass {
  background: #f8fafc;
  border-radius: 12px;
  padding: 12px 14px;
  border: 1px solid #e2e8f0;
  margin-bottom: 14px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 0.84rem;
}
.info-row:last-child { margin-bottom: 0; }
.meta-label { color: #64748b; font-weight: 500; }
.meta-value { color: #0f172a; font-weight: 600; }

.code-chip {
  font-family: monospace;
  font-size: 0.74rem;
  background: #e2e8f0;
  padding: 2px 6px;
  border-radius: 6px;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Delete Button */
.card-footer-delete {
  display: flex;
}

.btn-delete-glass {
  width: 100%;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #ef4444;
  padding: 9px;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.btn-delete-glass:hover {
  background: #fee2e2;
  border-color: #ef4444;
}

.icon-trash { width: 15px; height: 15px; }

/* Empty State */
.empty-state-panel {
  text-align: center;
  padding: 60px 20px;
  background: #f8fafc;
  border-radius: 20px;
  border: 2px dashed #cbd5e1;
}

.empty-emoji-ring { font-size: 3rem; margin-bottom: 12px; }
.empty-state-panel h3 { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 6px 0; }
.empty-state-panel p { color: #64748b; font-size: 0.9rem; margin: 0; }

/* Transitions */
.list-anim-enter-active, .list-anim-leave-active { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.list-anim-enter-from, .list-anim-leave-to { opacity: 0; transform: translateY(16px) scale(0.97); }
.list-anim-leave-active { position: absolute; width: 100%; }

/* Slide-side transitions */
.slide-side-enter-active,
.slide-side-leave-active {
  transition: opacity 0.28s ease;
}

.slide-side-enter-active .panel-content-glass,
.slide-side-leave-active .panel-content-glass {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-side-enter-from,
.slide-side-leave-to {
  opacity: 0;
}

.slide-side-enter-from .panel-content-glass,
.slide-side-leave-to .panel-content-glass {
  transform: translateX(100%);
}

.device-card-glass.is-in-active-room {
  border-color: #fcd34d;
  background: linear-gradient(180deg, #ffffff 0%, #fffbeb 100%);
}

.active-room-lock-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 11px;
  margin-bottom: 12px;
  border-radius: 10px;
  background: #fef3c7;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.76rem;
  font-weight: 600;
  line-height: 1.3;
}

.active-lock-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 6px #16a34a;
  flex-shrink: 0;
}

.btn-rename-pill.is-locked-action,
.btn-delete-glass.is-locked-action {
  background: #fffbeb;
  border-color: #fcd34d;
  color: #b45309;
}

.btn-rename-pill.is-locked-action:hover,
.btn-delete-glass.is-locked-action:hover {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

/* Modal Confirmação Desvincular */
.unlink-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 200000;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.unlink-modal-card {
  width: min(410px, 100%);
  background: #ffffff;
  border-radius: 22px;
  padding: 24px 22px 20px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 24px 54px rgba(15, 23, 42, 0.24);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.unlink-icon-circle {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: #fee2e2;
  border: 1.5px solid #fca5a5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
}

.unlink-title {
  margin: 0;
  font-size: 1.18rem;
  font-weight: 800;
  color: #0f172a;
}

.unlink-desc {
  margin: 0;
  font-size: 0.86rem;
  color: #475569;
  line-height: 1.45;
}

.unlink-actions-row {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 6px;
}

.btn-unlink-cancel,
.btn-unlink-confirm {
  flex: 1;
  padding: 10px 14px;
  border-radius: 11px;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-unlink-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #334155;
}

.btn-unlink-confirm {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  color: #ffffff;
}

.btn-unlink-cancel:disabled,
.btn-unlink-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.glass-confirm-enter-active,
.glass-confirm-leave-active {
  transition: opacity 0.2s ease;
}

.glass-confirm-enter-from,
.glass-confirm-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .panel-content-glass {
    width: 100vw;
    border-left: none;
  }
  .panel-navbar {
    padding: 14px 16px;
  }
  .scroll-area {
    padding: 16px;
  }
  .panel-heading {
    font-size: 1.25rem;
  }
  .device-card-glass {
    padding: 16px;
    border-radius: 16px;
  }
  .info-row {
    flex-wrap: wrap;
    gap: 4px;
  }
  .view-title-row {
    flex-wrap: wrap;
  }
  .edit-box-glass {
    flex-wrap: wrap;
  }
  .code-chip {
    max-width: 140px;
  }
  .unlink-actions-row {
    flex-direction: column-reverse;
  }
}
</style>