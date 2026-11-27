import { defineStore } from 'pinia'
import { ref } from 'vue'
import { database } from '../firebase'
import { ref as dbRef, get, query, orderByChild, equalTo } from 'firebase/database'
import { isSalaAtiva } from '../utils/salaUtils'

const CACHE_TTL_MS = 3 * 60 * 1000

const extrairContagem = (valor) => {
  if (!valor) return 0
  if (Array.isArray(valor)) return valor.filter(Boolean).length
  if (typeof valor === 'object') return Object.keys(valor).length
  return 0
}

const extrairContagemGruposAtivos = (rawGrupos) => {
  if (!rawGrupos) return 0
  if (Array.isArray(rawGrupos)) {
    return rawGrupos.filter((g) => g && g.status !== 'encerrado').length
  }
  if (typeof rawGrupos === 'object') {
    return Object.keys(rawGrupos).filter(
      (k) => rawGrupos[k] && rawGrupos[k].status !== 'encerrado'
    ).length
  }
  return 0
}

const isMembroValido = (u) => {
  if (!u || typeof u !== 'object') return false
  const tipoCad = u.tipoCadastro || u.tipo || ''
  return tipoCad === 'Facilitador' || tipoCad === 'Usuario'
}

const projetarMembro = (id, u) => ({
  id,
  nome: u.nome || 'Sem nome',
  email: u.email || '',
  tipoCadastro: u.tipoCadastro || '',
  tipo: u.tipo || '',
  cargo: u.cargo || '',
  criadoEm: u.criadoEm || ''
})

const projetarSala = (id, raw) => ({
  id,
  roomName: raw.roomName || 'Sala sem nome',
  targetType: raw.targetType || 'individual',
  targetId: raw.targetId || '',
  numDesks: Number(raw.numDesks || 0),
  numBoys: Number(raw.numBoys || 0),
  numGirls: Number(raw.numGirls || 0),
  numStudents: raw.numStudents != null ? Number(raw.numStudents) : null,
  numTEA: Number(raw.numTEA || 0),
  numADHD: Number(raw.numADHD || 0),
  shape: raw.shape ?? 0,
  activeHeadsetId: raw.activeHeadsetId || null,
  situacao_atual: raw.situacao_atual ?? null,
  criadoEm: raw.criadoEm || '',
  facilitadorId: raw.facilitadorId || '',
  pinStreaming: raw.pinStreaming || '',
  totalSessoes:
    raw.Resultados && typeof raw.Resultados === 'object' ? Object.keys(raw.Resultados).length : 0
})

export const useInstituicaoHomeStore = defineStore('instituicaoHome', () => {
  const instIdLoaded = ref('')
  const membros = ref([])
  const salasVR = ref([])
  const oculosCount = ref(0)
  const gruposCount = ref(0)
  const pedidosPendentesCount = ref(0)
  const loading = ref(false)
  const refreshing = ref(false)
  const lastFetchedAt = ref(0)
  const error = ref('')

  let inFlightPromise = null
  let inFlightInstId = ''

  const carregarDados = async (userData, { force = false } = {}) => {
    const instId = userData?.id || userData?.instituicaoId || ''
    if (!instId) return

    const cacheValido =
      !force &&
      instIdLoaded.value === instId &&
      lastFetchedAt.value > 0 &&
      Date.now() - lastFetchedAt.value < CACHE_TTL_MS

    if (cacheValido) {
      return
    }

    if (inFlightPromise && inFlightInstId === instId) {
      await inFlightPromise
      return
    }

    if (userData?.oculos !== undefined) {
      oculosCount.value = extrairContagem(userData.oculos)
    }
    if (userData?.grupos !== undefined) {
      gruposCount.value = extrairContagemGruposAtivos(userData.grupos)
    }

    const isPrimeiraCarga = !lastFetchedAt.value || instIdLoaded.value !== instId
    loading.value = isPrimeiraCarga
    refreshing.value = true
    error.value = ''

    inFlightInstId = instId
    inFlightPromise = (async () => {
      try {
        const qUsers = query(
          dbRef(database, 'usuarios'),
          orderByChild('instituicaoId'),
          equalTo(instId)
        )
        const qSalas = query(
          dbRef(database, 'classroom_configs'),
          orderByChild('instituicaoId'),
          equalTo(instId)
        )
        const pedidosRef = dbRef(database, `pedidos_registro/${instId}`)

        const requests = [get(qUsers), get(qSalas), get(pedidosRef)]

        if (force) {
          requests.push(
            get(dbRef(database, `instituicoes/${instId}/oculos`)),
            get(dbRef(database, `instituicoes/${instId}/grupos`))
          )
        }

        const results = await Promise.all(requests)
        const [usersSnap, salasSnap, pedidosSnap, oculosSnap, gruposSnap] = results

        if (usersSnap.exists()) {
          const rawUsers = usersSnap.val()
          membros.value = Object.keys(rawUsers)
            .filter((key) => isMembroValido(rawUsers[key]))
            .map((key) => projetarMembro(key, rawUsers[key]))
            .sort((a, b) => {
              const aFac = (a.tipoCadastro || a.tipo || '').toLowerCase().includes('facilitador')
              const bFac = (b.tipoCadastro || b.tipo || '').toLowerCase().includes('facilitador')
              if (aFac !== bFac) return aFac ? -1 : 1
              return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })
            })
        } else {
          membros.value = []
        }

        if (salasSnap.exists()) {
          const rawSalas = salasSnap.val()
          salasVR.value = Object.keys(rawSalas)
            .map((key) => projetarSala(key, rawSalas[key] || {}))
            .sort((a, b) => {
              const aAtiva = isSalaAtiva(a)
              const bAtiva = isSalaAtiva(b)
              if (aAtiva !== bAtiva) return aAtiva ? -1 : 1
              return new Date(b.criadoEm || 0).getTime() - new Date(a.criadoEm || 0).getTime()
            })
        } else {
          salasVR.value = []
        }

        pedidosPendentesCount.value = pedidosSnap.exists() ? extrairContagem(pedidosSnap.val()) : 0

        if (force) {
          oculosCount.value = oculosSnap?.exists() ? extrairContagem(oculosSnap.val()) : 0
          gruposCount.value = gruposSnap?.exists()
            ? extrairContagemGruposAtivos(gruposSnap.val())
            : 0
        }

        instIdLoaded.value = instId
        lastFetchedAt.value = Date.now()
      } catch (err) {
        console.error('[InstituicaoHomeStore] Erro ao carregar dados da instituição:', err)
        error.value = 'Não foi possível atualizar os dados da instituição.'
      } finally {
        loading.value = false
        refreshing.value = false
        inFlightPromise = null
        inFlightInstId = ''
      }
    })()

    await inFlightPromise
  }

  const atualizarContagemOculos = async (instId) => {
    if (!instId) return
    try {
      const [oculosSnap, pedidosSnap] = await Promise.all([
        get(dbRef(database, `instituicoes/${instId}/oculos`)),
        get(dbRef(database, `pedidos_registro/${instId}`))
      ])
      oculosCount.value = oculosSnap.exists() ? extrairContagem(oculosSnap.val()) : 0
      pedidosPendentesCount.value = pedidosSnap.exists() ? extrairContagem(pedidosSnap.val()) : 0
    } catch (err) {
      console.error('[InstituicaoHomeStore] Erro ao atualizar contagem de óculos:', err)
    }
  }

  const definirGruposCount = (total) => {
    gruposCount.value = Math.max(0, Number(total) || 0)
  }

  const reset = () => {
    instIdLoaded.value = ''
    membros.value = []
    salasVR.value = []
    oculosCount.value = 0
    gruposCount.value = 0
    pedidosPendentesCount.value = 0
    loading.value = false
    refreshing.value = false
    lastFetchedAt.value = 0
    error.value = ''
    inFlightPromise = null
    inFlightInstId = ''
  }

  return {
    instIdLoaded,
    membros,
    salasVR,
    oculosCount,
    gruposCount,
    pedidosPendentesCount,
    loading,
    refreshing,
    lastFetchedAt,
    error,
    carregarDados,
    atualizarContagemOculos,
    definirGruposCount,
    reset
  }
})
