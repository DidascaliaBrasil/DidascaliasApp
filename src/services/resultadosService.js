import { ref as dbRef, get, query, orderByChild, equalTo } from 'firebase/database'
import { database } from '../firebase'
import { parseAlunosVR, calcularMetricasCondicoesVR } from '../utils/alunosVRUtils'

/**
 * Normaliza um ID para comparação segura e padronizada
 */
export function normalizarId(id) {
  if (id === null || id === undefined) return ''
  return String(id).trim().toUpperCase()
}

/**
 * Helper de pluralização natural em português brasileiro
 */
export function pluralizar(quantidade, singular, plural) {
  const n = Number(quantidade) || 0
  return n === 1 ? singular : plural
}

/**
 * Dimensões pedagógicas das ações do professor no VR
 */
export const CATEGORIAS_PEDAGOGICAS = {
  acolhimento: {
    id: 'acolhimento',
    label: 'Acolhimento e Reforço Positivo',
    shortLabel: 'Acolhimento',
    color: '#059669',
    bg: '#ecfdf5'
  },
  mediacao: {
    id: 'mediacao',
    label: 'Mediação Pedagógica',
    shortLabel: 'Mediação',
    color: '#2563eb',
    bg: '#eff6ff'
  },
  gestao: {
    id: 'gestao',
    label: 'Gestão de Sala',
    shortLabel: 'Gestão',
    color: '#d97706',
    bg: '#fffbeb'
  },
  contencao: {
    id: 'contencao',
    label: 'Contenção e Restrição',
    shortLabel: 'Contenção',
    color: '#dc2626',
    bg: '#fef2f2'
  }
}

/**
 * Verifica se um ID de participante de sessão pertence a um usuário
 */
export function isParticipantUser(participantId, user) {
  if (!participantId || !user) return false
  const pNorm = normalizarId(participantId)
  const uId = normalizarId(user.id)
  const uUid = normalizarId(user.uid || user.authUid)
  const uShort = uUid ? uUid.substring(0, 8) : ''

  return pNorm === uId || pNorm === uUid || (uShort && pNorm === uShort)
}

/**
 * Formata duração em segundos para formato legível (ex: "1m 30s", "45s" ou "2h 10m")
 */
export function formatarDuracao(segundos) {
  const seg = Math.round(Number(segundos) || 0)
  if (seg <= 0) return '0s'

  const horas = Math.floor(seg / 3600)
  const minutos = Math.floor((seg % 3600) / 60)
  const segRestantes = seg % 60

  if (horas > 0) {
    return `${horas}h ${minutos}m ${segRestantes}s`
  }
  if (minutos > 0) {
    return `${minutos}m ${segRestantes}s`
  }
  return `${segRestantes}s`
}

/**
 * Formata data ISO para formato pt-BR
 */
export function formatarData(isoStr, formato = 'completo') {
  if (!isoStr) return 'Data não informada'
  try {
    const d = new Date(isoStr)
    if (isNaN(d.getTime())) return String(isoStr)

    if (formato === 'curto') {
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    }
    if (formato === 'data') {
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    }
    if (formato === 'hora') {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return String(isoStr)
  }
}

const FALLBACK_INTENT_PALETTE = [
  { color: '#2563eb', bg: '#eff6ff', icon: '⚡', categoria: 'mediacao' },
  { color: '#059669', bg: '#ecfdf5', icon: '✨', categoria: 'acolhimento' },
  { color: '#7c3aed', bg: '#f5f3ff', icon: '🎯', categoria: 'mediacao' },
  { color: '#0891b2', bg: '#ecfeff', icon: '💬', categoria: 'acolhimento' },
  { color: '#d97706', bg: '#fffbeb', icon: '🔔', categoria: 'gestao' },
  { color: '#db2777', bg: '#fdf2f8', icon: '🤝', categoria: 'acolhimento' },
  { color: '#4f46e5', bg: '#eef2ff', icon: '🧭', categoria: 'mediacao' },
  { color: '#0d9488', bg: '#f0fdfa', icon: '🌱', categoria: 'acolhimento' },
  { color: '#ea580c', bg: '#fff7ed', icon: '📌', categoria: 'gestao' },
  { color: '#65a30d', bg: '#f7fee7', icon: '🧩', categoria: 'mediacao' },
  { color: '#0284c7', bg: '#f0f9ff', icon: '📘', categoria: 'mediacao' },
  { color: '#9333ea', bg: '#faf5ff', icon: '🌟', categoria: 'gestao' }
]

const formatarLabelIntent = (rawName) => {
  const cleaned = String(rawName || '')
    .replace(/[_-]+/g, ' ')
    .replace(/([a-zà-ÿ])([A-ZÀ-Ý])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 'Ação VR'
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

const hashString = (str) => {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0
  }
  return h
}

const comCategoria = (meta) => ({
  ...meta,
  categoriaLabel: CATEGORIAS_PEDAGOGICAS[meta.categoria]?.label || 'Mediação Pedagógica'
})

/**
 * Retorna ícone, cor e categoria pedagógica correspondente a uma ação / intent VR
 */
export function getMetaIntent(nomeIntent) {
  const raw = String(nomeIntent || '').trim()
  const norm = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')

  // Acolhimento e Reforço Positivo
  if (norm.includes('elogio') || norm.includes('parabens')) {
    return comCategoria({ label: 'Elogio', icon: '⭐', color: '#059669', bg: '#ecfdf5', categoria: 'acolhimento' })
  }
  if (norm.includes('saudac')) {
    return comCategoria({ label: 'Saudação', icon: '👋', color: '#0891b2', bg: '#ecfeff', categoria: 'acolhimento' })
  }
  if (norm.includes('acalmar')) {
    return comCategoria({ label: 'Acalmar', icon: '🫧', color: '#0284c7', bg: '#f0f9ff', categoria: 'acolhimento' })
  }
  if (norm.includes('regularemoc')) {
    return comCategoria({ label: 'Regular Emoção', icon: '💙', color: '#0d9488', bg: '#f0fdfa', categoria: 'acolhimento' })
  }
  if (norm.includes('darapoio') || norm.includes('apoio')) {
    return comCategoria({ label: 'Dar Apoio', icon: '🤲', color: '#10b981', bg: '#ecfdf5', categoria: 'acolhimento' })
  }
  if (norm.includes('promoverrespeito') || norm.includes('respeito')) {
    return comCategoria({ label: 'Promover Respeito', icon: '🤝', color: '#059669', bg: '#ecfdf5', categoria: 'acolhimento' })
  }
  if (norm.includes('incentivarautonomia') || norm.includes('autonomia')) {
    return comCategoria({ label: 'Incentivar Autonomia', icon: '🌱', color: '#65a30d', bg: '#f7fee7', categoria: 'acolhimento' })
  }
  if (norm.includes('despedida')) {
    return comCategoria({ label: 'Despedida', icon: '🙋', color: '#06b6d4', bg: '#ecfeff', categoria: 'acolhimento' })
  }

  // Mediação Pedagógica
  if (norm.includes('pegarmaterial') || norm.includes('material')) {
    return comCategoria({ label: 'Pegar Material', icon: '📚', color: '#4f46e5', bg: '#eef2ff', categoria: 'mediacao' })
  }
  if (norm.includes('explicanovamente') || norm.includes('explicarnovamente') || norm.includes('explica')) {
    return comCategoria({ label: 'Explicar Novamente', icon: '💡', color: '#7c3aed', bg: '#f5f3ff', categoria: 'mediacao' })
  }
  if (norm.includes('perguntar')) {
    return comCategoria({ label: 'Perguntar', icon: '❓', color: '#6366f1', bg: '#eef2ff', categoria: 'mediacao' })
  }
  if (norm.includes('trabalhar')) {
    return comCategoria({ label: 'Trabalhar', icon: '✏️', color: '#2563eb', bg: '#eff6ff', categoria: 'mediacao' })
  }
  if (norm.includes('atencao')) {
    return comCategoria({ label: 'Atenção', icon: '👀', color: '#8b5cf6', bg: '#f5f3ff', categoria: 'mediacao' })
  }

  // Gestão de Sala
  if (norm.includes('trocaraluno') || norm.includes('trocar')) {
    return comCategoria({ label: 'Trocar Aluno', icon: '🔄', color: '#d97706', bg: '#fffbeb', categoria: 'gestao' })
  }
  if (norm.includes('moveraluno') || norm.includes('mover')) {
    return comCategoria({ label: 'Mover Aluno', icon: '🪑', color: '#ea580c', bg: '#fff7ed', categoria: 'gestao' })
  }
  if (norm.includes('chamaraluno') || norm.includes('chamar')) {
    return comCategoria({ label: 'Chamar Aluno', icon: '🗣️', color: '#f59e0b', bg: '#fffbeb', categoria: 'gestao' })
  }
  if (norm.includes('sentar')) {
    return comCategoria({ label: 'Sentar-se', icon: '🪑', color: '#0d9488', bg: '#f0fdfa', categoria: 'gestao' })
  }
  if (norm.includes('silencio')) {
    return comCategoria({ label: 'Silêncio', icon: '🤫', color: '#0071e3', bg: '#eff6ff', categoria: 'gestao' })
  }
  if (norm.includes('pausaraula') || norm.includes('pausar')) {
    return comCategoria({ label: 'Pausar Aula', icon: '⏸️', color: '#475569', bg: '#f1f5f9', categoria: 'gestao' })
  }
  if (norm.includes('adiar')) {
    return comCategoria({ label: 'Adiar', icon: '⏳', color: '#9333ea', bg: '#faf5ff', categoria: 'gestao' })
  }

  // Contenção e Restrição
  if (norm.includes('pararconflito') || norm.includes('conflito')) {
    return comCategoria({ label: 'Parar Conflito', icon: '🛑', color: '#e11d48', bg: '#fff1f2', categoria: 'contencao' })
  }
  if (norm.includes('estabelecerlimites') || norm.includes('limites')) {
    return comCategoria({ label: 'Estabelecer Limites', icon: '📏', color: '#be185d', bg: '#fdf2f8', categoria: 'contencao' })
  }
  if (norm.includes('advertencia')) {
    return comCategoria({ label: 'Advertência', icon: '⚠️', color: '#d97706', bg: '#fffbeb', categoria: 'contencao' })
  }
  if (norm.includes('castigo')) {
    return comCategoria({ label: 'Castigo', icon: '🚫', color: '#dc2626', bg: '#fef2f2', categoria: 'contencao' })
  }
  if (norm.includes('expuls')) {
    return comCategoria({ label: 'Expulsão', icon: '🚪', color: '#ef4444', bg: '#fef2f2', categoria: 'contencao' })
  }

  const pick = FALLBACK_INTENT_PALETTE[hashString(norm || raw || 'acao') % FALLBACK_INTENT_PALETTE.length]
  return comCategoria({
    label: formatarLabelIntent(raw),
    icon: pick.icon,
    color: pick.color,
    bg: pick.bg,
    categoria: pick.categoria
  })
}

const calcularPerfilCenario = (qtdTEA, qtdTDAH) => {
  if (qtdTEA > 0 && qtdTDAH > 0) return 'TEA + TDAH'
  if (qtdTEA > 0) return 'Com TEA'
  if (qtdTDAH > 0) return 'Com TDAH'
  return 'Padrão'
}

const construirResumoCategorias = (countsMap, totalAcoes) => {
  return Object.values(CATEGORIAS_PEDAGOGICAS)
    .map((cat) => {
      const qtd = Number(countsMap[cat.id] || 0)
      return {
        ...cat,
        quantidade: qtd,
        percentual: totalAcoes > 0 ? Math.round((qtd / totalAcoes) * 100) : 0
      }
    })
    .sort((a, b) => b.quantidade - a.quantidade)
}

/**
 * Normaliza o objeto de Resultados de uma sala em um array ordenado de sessões
 */
export function extrairSessoes(sala, usuariosMap = {}, participantesGrupo = []) {
  if (!sala || !sala.Resultados) return []

  const resultadosRaw = sala.Resultados
  const sessoesList = []

  const qtdTEA = Number(sala.qtdTEA ?? sala.numTEA ?? 0)
  const qtdTDAH = Number(sala.qtdTDAH ?? sala.numADHD ?? 0)
  const qtdAlunosVR = Number(sala.qtdAlunosVR ?? ((Number(sala.numBoys || 0) + Number(sala.numGirls || 0)) || 0))
  const perfilCenario = sala.perfilCenario || calcularPerfilCenario(qtdTEA, qtdTDAH)

  const keys = Object.keys(resultadosRaw)
  for (const key of keys) {
    const raw = resultadosRaw[key]
    if (!raw || typeof raw !== 'object') continue

    const pId = raw.activeParticipantId || raw.participantId || raw.alunoId || ''
    const pIdNorm = normalizarId(pId)

    let alunoObj = null
    if (pId && usuariosMap[pId]) alunoObj = usuariosMap[pId]
    if (!alunoObj && pIdNorm && usuariosMap[pIdNorm]) alunoObj = usuariosMap[pIdNorm]

    if (!alunoObj && pIdNorm) {
      for (const uKey in usuariosMap) {
        const normUKey = normalizarId(uKey)
        if (normUKey === pIdNorm || (normUKey.length >= 8 && pIdNorm.startsWith(normUKey.substring(0, 8)))) {
          alunoObj = usuariosMap[uKey]
          break
        }
      }
    }

    if (!alunoObj && Array.isArray(participantesGrupo)) {
      alunoObj = participantesGrupo.find(p => normalizarId(p.id) === pIdNorm)
    }

    const alunoNome = alunoObj?.nome || (pId ? `Participante (${pId.substring(0, 8)})` : 'Participante Anônimo')
    const alunoEmail = alunoObj?.email || ''
    const alunoId = alunoObj?.id || pId || `anon_${key}`

    const intentsObj = raw.intentsDetalhada || raw.intentsDetalhadas || raw.intents || {}
    const intentsArray = []
    const categoriasMap = { acolhimento: 0, mediacao: 0, gestao: 0, contencao: 0 }
    let somaIntents = 0

    if (typeof intentsObj === 'object' && intentsObj !== null) {
      for (const intentKey of Object.keys(intentsObj)) {
        const qtd = Number(intentsObj[intentKey]) || 0
        somaIntents += qtd
        const meta = getMetaIntent(intentKey)
        categoriasMap[meta.categoria] = (categoriasMap[meta.categoria] || 0) + qtd
        intentsArray.push({
          chaveOriginal: intentKey,
          label: meta.label,
          icon: meta.icon,
          color: meta.color,
          bg: meta.bg,
          categoria: meta.categoria,
          categoriaLabel: meta.categoriaLabel,
          quantidade: qtd
        })
      }
    }

    intentsArray.sort((a, b) => b.quantidade - a.quantidade)

    const duracaoSegundos = Number(raw.duracaoSegundos || raw.duracao || raw.duracao_segundos || 0)
    const dataInicio = raw.dataInicio || raw.data || raw.criadoEm || raw.timestamp || ''
    const totalIntents = Number(raw.totalIntents || raw.total_intents || somaIntents)
    const acoesPorMinuto = duracaoSegundos > 0 ? Number((totalIntents / (duracaoSegundos / 60)).toFixed(2)) : 0
    const categoriasResumo = construirResumoCategorias(categoriasMap, somaIntents || totalIntents)
    const categoriaPredominante = totalIntents > 0 && categoriasResumo[0]?.quantidade > 0 ? categoriasResumo[0] : null

    sessoesList.push({
      id: key,
      sessaoKey: key,
      salaId: sala.id,
      salaNome: sala.roomName || 'Sala VR',
      nomeAlvo: sala.nomeAlvo || '',
      facilitadorId: sala.facilitadorId,
      facilitadorNome: sala.facilitadorNome || 'Facilitador',
      instituicaoId: sala.instituicaoId,
      dataInicio,
      duracaoSegundos,
      duracaoFormatada: formatarDuracao(duracaoSegundos),
      totalIntents,
      acoesPorMinuto,
      intentsDetalhada: intentsObj,
      intentsArray,
      categoriasMap,
      categoriasResumo,
      categoriaPredominante,
      qtdTEA,
      qtdTDAH,
      qtdAlunosVR,
      temTEA: qtdTEA > 0,
      temTDAH: qtdTDAH > 0,
      perfilCenario,
      shape: sala.shape ?? 0,
      activeParticipantId: pId,
      alunoId,
      alunoNome,
      alunoEmail,
      alunoAvatar: (alunoNome.charAt(0) || 'U').toUpperCase()
    })
  }

  sessoesList.sort((a, b) => {
    const timeA = new Date(a.dataInicio || 0).getTime() || 0
    const timeB = new Date(b.dataInicio || 0).getTime() || 0
    return timeB - timeA
  })

  return sessoesList
}

/**
 * Busca todos os dados completos (salas, usuários, grupos, sessões) de uma instituição de forma resiliente
 */
export async function carregarDadosCompletosInstituicao(identificadorInstituicao, idsAlternativos = []) {
  if (!identificadorInstituicao && (!idsAlternativos || idsAlternativos.length === 0)) {
    return { usuarios: [], usuariosMap: {}, grupos: [], gruposMap: {}, salas: [], sessoesTodas: [] }
  }

  const idsSet = new Set()

  if (Array.isArray(identificadorInstituicao)) {
    identificadorInstituicao.forEach(id => { if (id) idsSet.add(normalizarId(id)) })
  } else if (typeof identificadorInstituicao === 'object' && identificadorInstituicao !== null) {
    if (identificadorInstituicao.id) idsSet.add(normalizarId(identificadorInstituicao.id))
    if (identificadorInstituicao.instituicaoId) idsSet.add(normalizarId(identificadorInstituicao.instituicaoId))
    if (identificadorInstituicao.idCurto) idsSet.add(normalizarId(identificadorInstituicao.idCurto))
    if (identificadorInstituicao.authUid) idsSet.add(normalizarId(identificadorInstituicao.authUid))
  } else if (identificadorInstituicao) {
    idsSet.add(normalizarId(identificadorInstituicao))
  }

  if (Array.isArray(idsAlternativos)) {
    idsAlternativos.forEach(id => { if (id) idsSet.add(normalizarId(id)) })
  }

  try {
    const usuariosList = []
    const usuariosMap = {}
    const facilitadoresIdsSet = new Set()
    const usuariosProcessadosSet = new Set()

    for (const instId of idsSet) {
      const qUsers = query(dbRef(database, 'usuarios'), orderByChild('instituicaoId'), equalTo(instId))
      const usersSnap = await get(qUsers)
      if (usersSnap.exists()) {
        const rawUsers = usersSnap.val()
        for (const k in rawUsers) {
          if (!usuariosProcessadosSet.has(k)) {
            usuariosProcessadosSet.add(k)
            const u = rawUsers[k]
            if (!u) continue

            const userObj = { id: k, ...u }
            usuariosList.push(userObj)
            usuariosMap[k] = userObj
            usuariosMap[normalizarId(k)] = userObj

            const tipo = (u.tipoCadastro || u.tipo || '').toLowerCase()
            if (tipo.includes('facilitador')) {
              facilitadoresIdsSet.add(k)
              facilitadoresIdsSet.add(normalizarId(k))
              if (u.idCurto) facilitadoresIdsSet.add(normalizarId(u.idCurto))
              if (u.authUid) facilitadoresIdsSet.add(normalizarId(u.authUid))
            }
          }
        }
      }
    }

    const gruposList = []
    const gruposMap = {}
    const gruposChavesJaProcessadas = new Set()

    for (const instId of idsSet) {
      const gruposRef = dbRef(database, `instituicoes/${instId}/grupos`)
      const gruposSnap = await get(gruposRef)
      if (gruposSnap.exists()) {
        const rawGrupos = gruposSnap.val()
        for (const k in rawGrupos) {
          if (!gruposChavesJaProcessadas.has(k)) {
            gruposChavesJaProcessadas.add(k)
            const g = { id: k, ...rawGrupos[k] }
            gruposList.push(g)
            gruposMap[k] = g
          }
        }
      }
    }

    const salasList = []
    let sessoesTodas = []
    const salasProcessadasSet = new Set()

    const normalizarListaParticipantes = (raw) => {
      if (!raw) return []
      if (Array.isArray(raw)) return raw.filter(Boolean)
      if (typeof raw === 'object') {
        return Object.entries(raw)
          .filter(([, val]) => Boolean(val))
          .map(([key, val]) => (typeof val === 'object' ? { id: val.id || key, ...val } : { id: key, nome: String(val) }))
      }
      return []
    }

    const processarSala = (k, s) => {
      if (!s) return

      let alunosVinculados = []
      let participantesParaResolucao = []
      let nomeAlvo
      let grupoEncerrado = false
      const exParticipantesMap = {}

      if (s.targetType === 'grupo' && s.targetId && gruposMap[s.targetId]) {
        const grp = gruposMap[s.targetId]
        nomeAlvo = grp.nome || 'Grupo / Turma'
        grupoEncerrado = grp.status === 'encerrado'
        alunosVinculados = normalizarListaParticipantes(grp.participantes)
        const exList = normalizarListaParticipantes(grp.exParticipantes)
        for (const ex of exList) {
          if (ex && ex.id) {
            exParticipantesMap[normalizarId(ex.id)] = ex
          }
        }
        participantesParaResolucao = [...alunosVinculados, ...exList]
      } else if (s.targetType === 'aluno' && s.targetId) {
        const al = usuariosMap[s.targetId] || usuariosMap[normalizarId(s.targetId)]
        if (al) {
          nomeAlvo = al.nome || 'Participante Individual'
          alunosVinculados = [{ id: s.targetId, nome: al.nome, email: al.email || '', tipo: al.tipo || 'Participante' }]
        } else {
          nomeAlvo = `Participante (${s.targetId})`
          alunosVinculados = [{ id: s.targetId, nome: nomeAlvo, email: '' }]
        }
        participantesParaResolucao = alunosVinculados
      } else {
        nomeAlvo = s.roomName || 'Sala VR'
      }

      const facilitadorObj = usuariosMap[s.facilitadorId] || usuariosMap[normalizarId(s.facilitadorId)]
      const facilitadorNome = facilitadorObj?.nome || (s.facilitadorId ? `Facilitador (${s.facilitadorId.substring(0, 8)})` : 'Não informado')

      const alunosVRParsed = parseAlunosVR(s.Alunos)
      const metricasCondVR = calcularMetricasCondicoesVR(alunosVRParsed)
      const qtdTEA = metricasCondVR.total > 0 ? metricasCondVR.tea : Number(s.numTEA || 0)
      const qtdTDAH = metricasCondVR.total > 0 ? metricasCondVR.tdah : Number(s.numADHD || 0)
      const qtdAlunosVR = metricasCondVR.total > 0 ? metricasCondVR.total : (Number(s.numBoys || 0) + Number(s.numGirls || 0))
      const perfilCenario = calcularPerfilCenario(qtdTEA, qtdTDAH)

      const sessoes = extrairSessoes(
        { id: k, ...s, facilitadorNome, nomeAlvo, qtdTEA, qtdTDAH, qtdAlunosVR, perfilCenario },
        usuariosMap,
        participantesParaResolucao
      )
      sessoesTodas = sessoesTodas.concat(sessoes)

      if (s.targetType === 'grupo') {
        const idsJaVinculados = new Set(alunosVinculados.map(a => normalizarId(a.id)).filter(Boolean))
        for (const sess of sessoes) {
          const pId = sess.alunoId || sess.activeParticipantId
          const pIdNorm = normalizarId(pId)
          if (pIdNorm && !idsJaVinculados.has(pIdNorm)) {
            idsJaVinculados.add(pIdNorm)
            const exPart = exParticipantesMap[pIdNorm]
            alunosVinculados.push({
              id: pId,
              nome: exPart?.nome || sess.alunoNome,
              email: exPart?.email || sess.alunoEmail || '',
              tipo: exPart?.tipo || 'Ex-membro',
              removidoDoGrupo: true
            })
          }
        }
      }

      const totalSessoes = sessoes.length
      const tempoTotalSegundos = sessoes.reduce((acc, sess) => acc + sess.duracaoSegundos, 0)
      const tempoMedioSegundos = totalSessoes > 0 ? Math.round(tempoTotalSegundos / totalSessoes) : 0
      const totalIntentsSala = sessoes.reduce((acc, sess) => acc + sess.totalIntents, 0)
      const participantesUnicosIds = [...new Set(sessoes.map(sess => normalizarId(sess.alunoId || sess.activeParticipantId)))].filter(Boolean)

      const totalAlunosVinculados = alunosVinculados.length
      const taxaConclusao = totalAlunosVinculados > 0
        ? Math.min(100, Math.round((participantesUnicosIds.length / totalAlunosVinculados) * 100))
        : (totalSessoes > 0 ? 100 : 0)

      salasList.push({
        id: k,
        ...s,
        facilitadorNome,
        facilitadorObj,
        nomeAlvo,
        grupoEncerrado,
        qtdTEA,
        qtdTDAH,
        qtdAlunosVR,
        temTEA: qtdTEA > 0,
        temTDAH: qtdTDAH > 0,
        perfilCenario,
        alunosVinculados,
        sessoes,
        totalSessoes,
        tempoTotalSegundos,
        tempoTotalFormatado: formatarDuracao(tempoTotalSegundos),
        tempoMedioSegundos,
        tempoMedioFormatado: formatarDuracao(tempoMedioSegundos),
        totalIntentsSala,
        participantesUnicosIds,
        taxaConclusao
      })
    }

    for (const instId of idsSet) {
      const qSalas = query(dbRef(database, 'classroom_configs'), orderByChild('instituicaoId'), equalTo(instId))
      const salasSnap = await get(qSalas)
      if (salasSnap.exists()) {
        const rawSalas = salasSnap.val()
        for (const k in rawSalas) {
          if (!salasProcessadasSet.has(k)) {
            salasProcessadasSet.add(k)
            processarSala(k, rawSalas[k])
          }
        }
      }
    }

    for (const fId of facilitadoresIdsSet) {
      const qSalasF = query(dbRef(database, 'classroom_configs'), orderByChild('facilitadorId'), equalTo(fId))
      const salasFSnap = await get(qSalasF)
      if (salasFSnap.exists()) {
        const rawSalasF = salasFSnap.val()
        for (const k in rawSalasF) {
          if (!salasProcessadasSet.has(k)) {
            salasProcessadasSet.add(k)
            processarSala(k, rawSalasF[k])
          }
        }
      }
    }

    salasList.sort((a, b) => new Date(b.criadoEm || 0) - new Date(a.criadoEm || 0))
    sessoesTodas.sort((a, b) => new Date(b.dataInicio || 0) - new Date(a.dataInicio || 0))

    return {
      usuarios: usuariosList,
      usuariosMap,
      grupos: gruposList,
      gruposMap,
      salas: salasList,
      sessoesTodas
    }
  } catch (error) {
    console.error('Erro ao carregar dados da instituição:', error)
    return { usuarios: [], usuariosMap: {}, grupos: [], gruposMap: {}, salas: [], sessoesTodas: [] }
  }
}

/**
 * Calcula todas as métricas consolidadas, dimensões pedagógicas, comparativo por cenário e séries temporais
 */
export function processarMetricasInstituicao(dados) {
  const { salas = [], usuarios = [], grupos = [], sessoesTodas = [] } = dados

  const totalSalas = salas.length
  const totalSessoes = sessoesTodas.length
  const tempoTotalSegundos = sessoesTodas.reduce((acc, s) => acc + s.duracaoSegundos, 0)
  const tempoMedioSegundos = totalSessoes > 0 ? Math.round(tempoTotalSegundos / totalSessoes) : 0
  const totalIntentsGeral = sessoesTodas.reduce((acc, s) => acc + s.totalIntents, 0)
  const acoesPorMinutoMedio = tempoTotalSegundos > 0
    ? Number((totalIntentsGeral / (tempoTotalSegundos / 60)).toFixed(1))
    : 0

  const alunosParticipantesSet = new Set(
    sessoesTodas.map(s => normalizarId(s.alunoId || s.activeParticipantId)).filter(Boolean)
  )
  const totalAlunosParticipantes = alunosParticipantesSet.size

  // Agregação global de Intents + Categorias Pedagógicas
  const intentsGlobaisMap = {}
  const categoriasGlobaisMap = { acolhimento: 0, mediacao: 0, gestao: 0, contencao: 0 }
  let somaIntentsCategorizadas = 0

  for (const s of sessoesTodas) {
    for (const item of s.intentsArray) {
      somaIntentsCategorizadas += item.quantidade
      const cat = item.categoria || getMetaIntent(item.label).categoria
      categoriasGlobaisMap[cat] = (categoriasGlobaisMap[cat] || 0) + item.quantidade

      if (!intentsGlobaisMap[item.label]) {
        intentsGlobaisMap[item.label] = {
          label: item.label,
          icon: item.icon,
          color: item.color,
          bg: item.bg,
          categoria: cat,
          categoriaLabel: item.categoriaLabel || CATEGORIAS_PEDAGOGICAS[cat]?.label || 'Mediação',
          quantidade: 0
        }
      }
      intentsGlobaisMap[item.label].quantidade += item.quantidade
    }
  }

  const baseCat = somaIntentsCategorizadas || totalIntentsGeral
  const categoriasGlobais = construirResumoCategorias(categoriasGlobaisMap, baseCat)
  const indiceAcolhimentoPct = baseCat > 0 ? Math.round((categoriasGlobaisMap.acolhimento / baseCat) * 100) : 0
  const indicePositivoPct = baseCat > 0
    ? Math.round(((categoriasGlobaisMap.acolhimento + categoriasGlobaisMap.mediacao) / baseCat) * 100)
    : 0
  const indiceContencaoPct = baseCat > 0 ? Math.round((categoriasGlobaisMap.contencao / baseCat) * 100) : 0

  const intentsGlobaisList = Object.values(intentsGlobaisMap)
    .map(i => ({
      ...i,
      percentual: totalIntentsGeral > 0 ? ((i.quantidade / totalIntentsGeral) * 100).toFixed(1) : '0'
    }))
    .sort((a, b) => b.quantidade - a.quantidade)

  // Comparativo por Perfil de Cenário (TEA, TDAH, TEA + TDAH, Padrão)
  const cenariosAcc = {}
  for (const s of sessoesTodas) {
    const perfil = s.perfilCenario || 'Padrão'
    if (!cenariosAcc[perfil]) {
      cenariosAcc[perfil] = {
        perfil,
        totalSessoes: 0,
        tempoTotalSegundos: 0,
        totalIntents: 0,
        positivoAcoes: 0,
        totalCatAcoes: 0
      }
    }
    cenariosAcc[perfil].totalSessoes += 1
    cenariosAcc[perfil].tempoTotalSegundos += s.duracaoSegundos
    cenariosAcc[perfil].totalIntents += s.totalIntents
    for (const item of s.intentsArray) {
      const cat = item.categoria || 'mediacao'
      cenariosAcc[perfil].totalCatAcoes += item.quantidade
      if (cat === 'acolhimento' || cat === 'mediacao') {
        cenariosAcc[perfil].positivoAcoes += item.quantidade
      }
    }
  }

  const ORDEM_PERFIS = ['TEA + TDAH', 'Com TEA', 'Com TDAH', 'Padrão']
  const comparativoCenarios = Object.values(cenariosAcc)
    .map(c => ({
      perfil: c.perfil,
      totalSessoes: c.totalSessoes,
      tempoMedioSegundos: c.totalSessoes > 0 ? Math.round(c.tempoTotalSegundos / c.totalSessoes) : 0,
      tempoMedioFormatado: c.totalSessoes > 0 ? formatarDuracao(c.tempoTotalSegundos / c.totalSessoes) : '0s',
      mediaAcoesPorSessao: c.totalSessoes > 0 ? Number((c.totalIntents / c.totalSessoes).toFixed(1)) : 0,
      acoesPorMinuto: c.tempoTotalSegundos > 0 ? Number((c.totalIntents / (c.tempoTotalSegundos / 60)).toFixed(1)) : 0,
      indicePositivoPct: c.totalCatAcoes > 0 ? Math.round((c.positivoAcoes / c.totalCatAcoes) * 100) : 0
    }))
    .sort((a, b) => ORDEM_PERFIS.indexOf(a.perfil) - ORDEM_PERFIS.indexOf(b.perfil))

  // Desempenho por Facilitador (salas vêm de `salas`, métricas de sessão vêm de `sessoesTodas` para respeitar filtros globais)
  const facilitadoresMap = {}
  const facilitadoresCadastrados = usuarios.filter(u =>
    (u.tipoCadastro || u.tipo || '').toLowerCase().includes('facilitador')
  )

  for (const f of facilitadoresCadastrados) {
    facilitadoresMap[f.id] = {
      id: f.id,
      nome: f.nome,
      email: f.email,
      salasCriadas: 0,
      sessoesExecutadas: 0,
      tempoTotalSegundos: 0,
      totalIntents: 0,
      salas: [],
      grupos: [],
      intentsMap: {}
    }
  }

  for (const g of grupos) {
    const fId = g.facilitadorId
    if (fId && facilitadoresMap[fId]) {
      facilitadoresMap[fId].grupos.push(g)
    }
  }

  const ensureFacEntry = (fId, nomeFallback) => {
    if (!facilitadoresMap[fId]) {
      facilitadoresMap[fId] = {
        id: fId,
        nome: nomeFallback || `Facilitador (${String(fId).substring(0, 8)})`,
        email: '',
        salasCriadas: 0,
        sessoesExecutadas: 0,
        tempoTotalSegundos: 0,
        totalIntents: 0,
        salas: [],
        grupos: [],
        intentsMap: {}
      }
    }
  }

  for (const sala of salas) {
    const fId = sala.facilitadorId || 'desconhecido'
    ensureFacEntry(fId, sala.facilitadorNome)
    facilitadoresMap[fId].salasCriadas += 1
    facilitadoresMap[fId].salas.push(sala)
  }

  for (const sess of sessoesTodas) {
    const fId = sess.facilitadorId || 'desconhecido'
    ensureFacEntry(fId, sess.facilitadorNome)
    facilitadoresMap[fId].sessoesExecutadas += 1
    facilitadoresMap[fId].tempoTotalSegundos += sess.duracaoSegundos
    facilitadoresMap[fId].totalIntents += sess.totalIntents

    for (const item of sess.intentsArray) {
      if (!facilitadoresMap[fId].intentsMap[item.label]) {
        facilitadoresMap[fId].intentsMap[item.label] = { ...item, quantidade: 0 }
      }
      facilitadoresMap[fId].intentsMap[item.label].quantidade += item.quantidade
    }
  }

  const facilitadoresList = Object.values(facilitadoresMap)
    .map(f => {
      const intentsList = Object.values(f.intentsMap).sort((a, b) => b.quantidade - a.quantidade)
      return {
        ...f,
        tempoTotalFormatado: formatarDuracao(f.tempoTotalSegundos),
        tempoMedioPorSessao: f.sessoesExecutadas > 0 ? formatarDuracao(f.tempoTotalSegundos / f.sessoesExecutadas) : '0s',
        percentualSessoes: totalSessoes > 0 ? ((f.sessoesExecutadas / totalSessoes) * 100).toFixed(0) : '0',
        intentsList,
        principalAcao: intentsList.length > 0 ? intentsList[0] : null
      }
    })
    .sort((a, b) => b.sessoesExecutadas - a.sessoesExecutadas || b.salasCriadas - a.salasCriadas)

  // Desempenho por Participante / Estudante
  const alunosMap = {}
  const alunosCadastrados = usuarios.filter(u =>
    (u.tipoCadastro || u.tipo || '').toLowerCase().includes('usuario')
  )

  for (const a of alunosCadastrados) {
    alunosMap[a.id] = {
      id: a.id,
      nome: a.nome,
      email: a.email,
      totalSessoes: 0,
      tempoTotalSegundos: 0,
      totalIntents: 0,
      intentsMap: {},
      categoriasMap: { acolhimento: 0, mediacao: 0, gestao: 0, contencao: 0 },
      salasParticipadas: [],
      sessoes: []
    }
  }

  for (const s of sessoesTodas) {
    const aId = s.alunoId || s.activeParticipantId || 'anonimo'
    if (!alunosMap[aId]) {
      alunosMap[aId] = {
        id: aId,
        nome: s.alunoNome,
        email: s.alunoEmail,
        totalSessoes: 0,
        tempoTotalSegundos: 0,
        totalIntents: 0,
        intentsMap: {},
        categoriasMap: { acolhimento: 0, mediacao: 0, gestao: 0, contencao: 0 },
        salasParticipadas: [],
        sessoes: []
      }
    }
    alunosMap[aId].totalSessoes += 1
    alunosMap[aId].tempoTotalSegundos += s.duracaoSegundos
    alunosMap[aId].totalIntents += s.totalIntents
    alunosMap[aId].sessoes.push(s)

    if (s.salaNome && !alunosMap[aId].salasParticipadas.includes(s.salaNome)) {
      alunosMap[aId].salasParticipadas.push(s.salaNome)
    }

    for (const item of s.intentsArray) {
      const cat = item.categoria || getMetaIntent(item.label).categoria
      alunosMap[aId].categoriasMap[cat] = (alunosMap[aId].categoriasMap[cat] || 0) + item.quantidade
      if (!alunosMap[aId].intentsMap[item.label]) {
        alunosMap[aId].intentsMap[item.label] = { ...item, quantidade: 0 }
      }
      alunosMap[aId].intentsMap[item.label].quantidade += item.quantidade
    }
  }

  const alunosList = Object.values(alunosMap)
    .map(a => {
      const intentsList = Object.values(a.intentsMap).sort((x, y) => y.quantidade - x.quantidade)
      const categoriasResumo = construirResumoCategorias(a.categoriasMap, a.totalIntents)
      const acoesPorMinutoMedio = a.tempoTotalSegundos > 0
        ? Number((a.totalIntents / (a.tempoTotalSegundos / 60)).toFixed(1))
        : 0

      return {
        ...a,
        tempoTotalFormatado: formatarDuracao(a.tempoTotalSegundos),
        tempoMedioFormatado: a.totalSessoes > 0 ? formatarDuracao(a.tempoTotalSegundos / a.totalSessoes) : '0s',
        acoesPorMinutoMedio,
        categoriasResumo,
        intentsList,
        principalAcao: intentsList.length > 0 ? intentsList[0] : null
      }
    })
    .sort((a, b) => b.totalSessoes - a.totalSessoes || b.tempoTotalSegundos - a.tempoTotalSegundos)

  // Série Temporal de Sessões
  const timelineMap = {}
  for (const s of sessoesTodas) {
    if (!s.dataInicio) continue
    const dateKey = formatarData(s.dataInicio, 'data')
    if (!timelineMap[dateKey]) {
      timelineMap[dateKey] = {
        data: dateKey,
        dataRaw: s.dataInicio,
        sessoes: 0,
        tempoTotalSegundos: 0,
        totalIntents: 0
      }
    }
    timelineMap[dateKey].sessoes += 1
    timelineMap[dateKey].tempoTotalSegundos += s.duracaoSegundos
    timelineMap[dateKey].totalIntents += s.totalIntents
  }

  const timelineSeries = Object.values(timelineMap).sort((a, b) => {
    return new Date(a.dataRaw).getTime() - new Date(b.dataRaw).getTime()
  })

  return {
    kpis: {
      totalSalas,
      totalSessoes,
      tempoTotalSegundos,
      tempoTotalFormatado: formatarDuracao(tempoTotalSegundos),
      tempoMedioSegundos,
      tempoMedioFormatado: formatarDuracao(tempoMedioSegundos),
      totalIntentsGeral,
      acoesPorMinutoMedio,
      indiceAcolhimentoPct,
      indicePositivoPct,
      indiceContencaoPct,
      totalFacilitadores: facilitadoresList.length,
      totalAlunosCadastrados: alunosCadastrados.length,
      totalAlunosParticipantes,
      totalGrupos: grupos.length
    },
    categoriasGlobais,
    comparativoCenarios,
    intentsGlobaisList,
    facilitadoresList,
    alunosList,
    salas,
    grupos,
    sessoesTodas,
    timelineSeries
  }
}
