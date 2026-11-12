/**
 * Utilitários para gestão do estado e situação de Salas VR.
 */

/**
 * Verifica se uma sala VR está com a situação atual ativa.
 * Padrão no banco: situacao_atual: { ativo: "sim" | "nao" }
 * 
 * @param {Object} sala - Objeto da sala VR
 * @returns {boolean} - true se a sala estiver ativa, false caso contrário
 */
export const isSalaAtiva = (sala) => {
  if (!sala) return false
  const situacao = sala.situacao_atual
  if (!situacao) return false

  // Caso padrão: objeto { ativo: "sim" }
  if (typeof situacao === 'object') {
    const val = situacao.ativo
    if (val === true) return true
    if (typeof val === 'string') {
      const normalizado = val.trim().toLowerCase()
      return normalizado === 'sim' || normalizado === 's' || normalizado === 'ativo' || normalizado === 'ativa'
    }
    return false
  }

  // Fallback caso venha como string direta ou booleano
  if (typeof situacao === 'string') {
    const normalizado = situacao.trim().toLowerCase()
    return normalizado === 'sim' || normalizado === 's' || normalizado === 'ativo' || normalizado === 'ativa'
  }

  if (situacao === true) return true

  return false
}

/**
 * Retorna o rótulo legível da situação da sala: 'Ativa' ou 'Inativa'
 * 
 * @param {Object} sala - Objeto da sala VR
 * @returns {string} - 'Ativa' ou 'Inativa'
 */
export const getSituacaoLabel = (sala) => {
  return isSalaAtiva(sala) ? 'Ativa' : 'Inativa'
}

/**
 * Retorna o total de alunos virtuais da sala.
 * Com a regra da aplicação, Meninos + Meninas definem o total de estudantes da turma,
 * e alunos TEA / TDAH são modificações (subconjuntos) dos alunos normais.
 * 
 * @param {Object} sala 
 * @returns {number}
 */
export const getTotalAlunosSala = (sala) => {
  if (!sala) return 0
  const somaMeninosMeninas = Number(sala.numBoys || 0) + Number(sala.numGirls || 0)
  if (somaMeninosMeninas > 0) return somaMeninosMeninas
  if (sala.numStudents != null && Number(sala.numStudents) > 0) return Number(sala.numStudents)
  return Number(sala.numTEA || 0) + Number(sala.numADHD || 0)
}

/**
 * Calcula automaticamente os parâmetros geométricos de sala (rows, cols, radius, maxDesksInSemiCircle)
 * a partir do formato e do total de mesas na sala.
 * 
 * @param {number|string} shape - 0: Retangular, 1: Semicírculo, 2: Circular
 * @param {number} totalDesks - Quantidade total de mesas
 * @returns {{ rows: number, cols: number, radius: number, maxDesksInSemiCircle: number }}
 */
export const calcularGeometriaSala = (shape, totalDesks) => {
  const s = Number(shape ?? 0)
  const n = Math.max(0, Number(totalDesks || 0))

  if (n === 0) {
    return { rows: 0, cols: 0, radius: 0, maxDesksInSemiCircle: 0 }
  }

  if (s === 0) {
    // 0 - Retangular (máx 25 mesas)
    // Grade equilibrada de até 5 colunas
    const cols = Math.min(5, Math.max(1, Math.ceil(Math.sqrt(n))))
    const rows = Math.ceil(n / cols)
    return {
      rows,
      cols,
      radius: 0,
      maxDesksInSemiCircle: 0
    }
  }

  if (s === 1) {
    // 1 - Semicírculo (máx 16 mesas)
    // Até 8 mesas: 1 arco; acima de 8: 2 arcos
    const rows = n <= 8 ? 1 : 2
    const cols = n <= 8 ? n : Math.ceil(n / 2)
    const maxDesksInSemiCircle = cols
    const radius = Number((4.5 + n * 0.35).toFixed(1))
    return {
      rows,
      cols,
      radius,
      maxDesksInSemiCircle
    }
  }

  if (s === 2) {
    // 2 - Circular (máx 16 mesas)
    // 1 anel 360 graus
    const radius = Number((3.5 + n * 0.35).toFixed(1))
    return {
      rows: 1,
      cols: n,
      radius,
      maxDesksInSemiCircle: 0
    }
  }

  return { rows: 0, cols: 0, radius: 0, maxDesksInSemiCircle: 0 }
}

