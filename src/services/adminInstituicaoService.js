import { initializeApp, getApps, setLogLevel } from 'firebase/app'
import {
  getAuth,
  createUserWithEmailAndPassword,
  signOut,
  setPersistence,
  inMemoryPersistence
} from 'firebase/auth'
import {
  ref as dbRef,
  get,
  set,
  push,
  query,
  orderByChild,
  equalTo
} from 'firebase/database'
import { auth, database, firebaseConfig } from '../firebase'

const SECONDARY_APP_NAME = 'DidascaliasAdminProvisioner'

const getSecondaryAuth = async () => {
  const existing = getApps().find((a) => a.name === SECONDARY_APP_NAME)
  const secondaryApp = existing || initializeApp(firebaseConfig, SECONDARY_APP_NAME)
  const secondaryAuth = getAuth(secondaryApp)
  await setPersistence(secondaryAuth, inMemoryPersistence)
  return secondaryAuth
}

let activeAdminProbes = 0

/**
 * Verifica autorização administrativa exclusivamente pelas Regras de Segurança do servidor Firebase.
 * Nunca mantém lista de e-mails hardcoded no frontend.
 */
export const verificarPermissaoAdminServidor = async (authUser) => {
  if (!authUser?.uid || !authUser?.email) return false

  activeAdminProbes += 1
  if (activeAdminProbes === 1) {
    setLogLevel('error')
  }

  try {
    await set(dbRef(database, `_admin_access/${authUser.uid}`), {
      email: authUser.email,
      verifiedAt: new Date().toISOString()
    })
    return true
  } catch {
    // Fallback compatível caso as novas regras com _admin_access ainda estejam sendo publicadas:
    // gravar null em chave inexistente avalia instituicoes/.write no servidor sem gravar dados.
    try {
      await set(dbRef(database, `instituicoes/_auth_probe_${authUser.uid}`), null)
      return true
    } catch {
      return false
    }
  } finally {
    activeAdminProbes = Math.max(0, activeAdminProbes - 1)
    if (activeAdminProbes === 0) {
      setLogLevel('info')
    }
  }
}

export const gerarIdInstituicao = (faculdade = '', sigla = '') => {
  const limparTexto = (txt) =>
    String(txt || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')

  const siglaLimpa = limparTexto(sigla)
  const facLimpa = limparTexto(faculdade)

  let prefixo = siglaLimpa ? siglaLimpa.slice(0, 4) : facLimpa ? facLimpa.slice(0, 4) : 'INST'
  if (prefixo.length < 2) {
    prefixo = (prefixo + 'IN').slice(0, 2)
  }

  const restantes = Math.max(1, 8 - prefixo.length)
  const timestampPart = Date.now().toString()
  const randomDigit = Math.floor(Math.random() * 10).toString()
  const sufixo = (timestampPart.slice(-Math.max(1, restantes - 1)) + randomDigit).slice(-restantes)

  return (prefixo + sufixo).slice(0, 8)
}

export const validarFormatoIdInstituicao = (idInst) => {
  return /^[A-Z0-9]{4,8}$/.test(String(idInst || ''))
}

export const verificarIdDisponivel = async (idInstituicao) => {
  const idLimpo = String(idInstituicao || '').trim().toUpperCase()
  if (!validarFormatoIdInstituicao(idLimpo)) return false
  const snap = await get(dbRef(database, `instituicoes/${idLimpo}`))
  return !snap.exists()
}

export const listarInstituicoes = async () => {
  const snap = await get(dbRef(database, 'instituicoes'))
  if (!snap.exists()) return []

  const rawMap = snap.val() || {}
  const list = []

  for (const key of Object.keys(rawMap)) {
    if (key.startsWith('_')) continue
    const raw = rawMap[key]
    if (!raw || typeof raw !== 'object') continue

    list.push({
      id: key,
      instituicaoId: raw.instituicaoId || key,
      nomeFaculdade: raw.nomeFaculdade || raw.nomeInstituicao || 'Instituição sem nome',
      sigla: raw.sigla || '',
      email: raw.email || '',
      campus: Array.isArray(raw.campus) ? raw.campus : [],
      FacilitadorPlus: Boolean(raw.FacilitadorPlus),
      criadoPor: raw.criadoPor || '',
      dataCadastro: raw.dataCadastro || '',
      usuariosCount: raw.usuarios ? Object.keys(raw.usuarios).length : 0,
      oculosCount: raw.oculos ? Object.keys(raw.oculos).length : 0,
      gruposCount: raw.grupos ? Object.keys(raw.grupos).length : 0
    })
  }

  return list.sort((a, b) => {
    const tA = a.dataCadastro ? new Date(a.dataCadastro).getTime() : 0
    const tB = b.dataCadastro ? new Date(b.dataCadastro).getTime() : 0
    return tB - tA
  })
}

export const listarLogsAuditoria = async () => {
  try {
    const snap = await get(dbRef(database, '_admin_audit_logs'))
    if (!snap.exists()) return { available: true, logs: [] }

    const raw = snap.val() || {}
    const logs = Object.keys(raw)
      .map((id) => ({ id, ...raw[id] }))
      .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())

    return { available: true, logs }
  } catch {
    return { available: false, logs: [] }
  }
}

export const registrarNovaInstituicao = async ({
  idInstituicao,
  faculdade,
  sigla,
  campi,
  email,
  senha,
  confirmaSenha,
  facilitadorPlus
}) => {
  const adminUser = auth.currentUser
  if (!adminUser) {
    throw new Error('Sessão administrativa expirada. Faça login novamente.')
  }

  const idLimpo = String(idInstituicao || '').trim().toUpperCase()
  const faculdadeTrim = String(faculdade || '').trim()
  const siglaLimpa = String(sigla || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim()
  const emailNormalizado = String(email || '').trim().toLowerCase()
  const campiLimpos = Array.isArray(campi)
    ? [...new Set(campi.map((c) => String(c || '').trim()).filter(Boolean))]
    : []

  if (!faculdadeTrim) {
    throw new Error('Informe o nome da faculdade ou instituição.')
  }
  if (!validarFormatoIdInstituicao(idLimpo)) {
    throw new Error('O ID da instituição precisa ter de 4 a 8 caracteres alfanuméricos.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    throw new Error('Informe um e-mail válido para a instituição.')
  }
  if (!senha || senha.length < 6) {
    throw new Error('A senha deve ter pelo menos 6 caracteres.')
  }
  if (senha !== confirmaSenha) {
    throw new Error('As senhas digitadas não coincidem.')
  }

  // 1. Verificação server-side ANTES de acionar o Firebase Auth
  const temPermissao = await verificarPermissaoAdminServidor(adminUser)
  if (!temPermissao) {
    throw new Error('Acesso negado pelas Regras do Firebase: sua conta não é administradora.')
  }

  // 2. Evita colisão de ID existente
  const idLivre = await verificarIdDisponivel(idLimpo)
  if (!idLivre) {
    throw new Error('Este ID já está em uso. Gere um novo identificador antes de registrar.')
  }

  // 3. Evita duplicidade de e-mail em instituições
  const qEmail = query(dbRef(database, 'instituicoes'), orderByChild('email'), equalTo(emailNormalizado))
  const emailSnap = await get(qEmail)
  if (emailSnap.exists()) {
    throw new Error('Já existe uma instituição cadastrada com este e-mail no banco de dados.')
  }

  const secondaryAuth = await getSecondaryAuth()
  let createdUser = null

  try {
    // 4. Cria credencial no Authentication via instância secundária em memória (não desconecta o admin)
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, emailNormalizado, senha)
    createdUser = userCredential.user

    // 5. Salva o registro da instituição no Realtime Database
    const dataCadastro = new Date().toISOString()
    const dadosInstituicao = {
      instituicaoId: idLimpo,
      tipoCadastro: 'instituição',
      nomeFaculdade: faculdadeTrim,
      sigla: siglaLimpa,
      campus: campiLimpos,
      email: emailNormalizado,
      criadoPor: adminUser.email,
      dataCadastro
    }

    if (facilitadorPlus) {
      dadosInstituicao.FacilitadorPlus = true
    }

    await set(dbRef(database, `instituicoes/${idLimpo}`), dadosInstituicao)

    // 6. Registra evento na trilha imutável de auditoria (não-bloqueante caso regras ainda não tenham sido publicadas)
    try {
      await push(dbRef(database, '_admin_audit_logs'), {
        action: 'CREATE_INSTITUTION',
        adminEmail: adminUser.email,
        instituicaoId: idLimpo,
        nomeFaculdade: faculdadeTrim,
        instituicaoEmail: emailNormalizado,
        facilitadorPlus: Boolean(facilitadorPlus),
        timestamp: dataCadastro
      })
    } catch {
      // Silencioso se as regras atualizadas de auditoria ainda não tiverem sido publicadas
    }

    return dadosInstituicao
  } catch (error) {
    // Rollback automático para não deixar usuário órfão no Auth se a gravação no RTDB falhar
    if (createdUser) {
      try {
        await createdUser.delete()
      } catch (rollbackErr) {
        console.error('[AdminService] Erro crítico no rollback da conta Auth:', rollbackErr)
      }
    }

    if (error?.code === 'auth/email-already-in-use') {
      throw new Error('Este e-mail já está em uso no sistema de autenticação.', { cause: error })
    }
    if (error?.code === 'auth/weak-password') {
      throw new Error('A senha fornecida é muito fraca (mínimo 6 caracteres).', { cause: error })
    }
    if (error?.code === 'auth/invalid-email') {
      throw new Error('O formato do e-mail informado é inválido.', { cause: error })
    }
    if (error?.code === 'auth/network-request-failed') {
      throw new Error('Falha na conexão. Verifique sua internet e tente novamente.', { cause: error })
    }
    if (error?.code === 'PERMISSION_DENIED') {
      throw new Error('Permissão negada pelas Regras de Segurança do Firebase.', { cause: error })
    }

    throw new Error(error?.message || 'Não foi possível registrar a instituição.', { cause: error })
  } finally {
    await signOut(secondaryAuth).catch(() => {})
  }
}
