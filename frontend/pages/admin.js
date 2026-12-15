import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import {
  Building2,
  Users,
  Layers,
  ShieldCheck,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  LogIn,
  Plus,
  Search,
  Compass,
  Feather,
  LogOut,
  BookOpen,
  LayoutDashboard,
  Coins,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  Clock,
  FileCheck2,
  PenTool,
  FolderKanban,
  Sparkles,
  Calendar,
  MessageSquare,
  Inbox,
  Library,
  BarChart3,
  Bell,
  Send,
  CheckCircle2,
  Moon,
  Sun,
} from 'lucide-react'
import { useThemeMode } from '../utils/theme'
import FoxIcon from '../components/FoxIcon'
import {
  maskCNPJ,
  isValidCNPJ,
  maskCPF,
  isValidCPF,
  maskPhone,
  onlyLetters,
} from '../utils/masks'
import styles from '../styles/hub.module.css'

const EMPTY_EMPRESA = { cnpj: '', nome: '', email: '', senha: '', razao_social: '' }
const EMPTY_USER = {
  nome: '',
  email: '',
  senha: '',
  telefone: '',
  cpf: '',
  tipo_perfil: 'leitora',
  is_super_admin: false,
  id_empresa: '',
  cargo: 'usuario',
  id_departamento: '',
}
const EMPTY_DEP = { id_empresa: '', nome: '', descricao: '' }

export default function AdminPage({ auth }) {
  const router = useRouter()
  const isSuperAdmin = Boolean(auth?.user?.is_super_admin)
  const { theme, toggleTheme } = useThemeMode()

  const [tab, setTab] = useState('dashboard')
  const [selectedScopeBaseId, setSelectedScopeBaseId] = useState('')
  const [publicacoes, setPublicacoes] = useState([])
  const [loadingPubs, setLoadingPubs] = useState(false)
  const [financeiro, setFinanceiro] = useState({
    assinaturas_ativas: 0,
    receita_assinaturas: 0,
    total_compras: 0,
    receita_compras: 0,
    planos: [],
    compras_recentes: [],
  })
  const [resumo, setResumo] = useState({
    total_empresas: 0,
    total_usuarios: 0,
    total_autores: 0,
    total_leitores: 0,
    total_departamentos: 0,
    total_publicacoes: 0,
    total_edicoes: 0,
    total_textos: 0,
    total_paginas: 0,
    total_assinantes: 0,
  })
  const [empresas, setEmpresas] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [permissoes, setPermissoes] = useState([])
  const [permEmpresaId, setPermEmpresaId] = useState('')
  const [permMode, setPermMode] = useState('cargo')
  const [permUsuarioId, setPermUsuarioId] = useState('')
  const [permDepId, setPermDepId] = useState('')
  const [userPermissoes, setUserPermissoes] = useState([])

  const [empresaForm, setEmpresaForm] = useState(EMPTY_EMPRESA)
  const [editingEmpresaId, setEditingEmpresaId] = useState(null)
  const [showBasePassword, setShowBasePassword] = useState(false)
  const [showEmpresaForm, setShowEmpresaForm] = useState(false)

  const [userForm, setUserForm] = useState(EMPTY_USER)
  const [editingUserId, setEditingUserId] = useState(null)
  const [showUserPassword, setShowUserPassword] = useState(false)

  const [depForm, setDepForm] = useState(EMPTY_DEP)
  const [editingDepId, setEditingDepId] = useState(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [candidaturas, setCandidaturas] = useState([])
  const [solicitacoesEditoras, setSolicitacoesEditoras] = useState([])
  const [candMsgTarget, setCandMsgTarget] = useState(null)
  const [candMsgs, setCandMsgs] = useState([])
  const [candMsgText, setCandMsgText] = useState('')

  const activeBaseId = isSuperAdmin
    ? selectedScopeBaseId
    : String(auth?.selectedBase?.id_empresa || '')

  const loadAll = useCallback(async () => {
    try {
      const scopeHeaders = activeBaseId ? { 'x-empresa-id': activeBaseId } : {}
      const [resumoRes, empRes, usersRes, depRes, finRes, candRes, solEdRes] = await Promise.all([
        axios.get('/admin/resumo', {
          params: activeBaseId ? { id_empresa: activeBaseId } : {},
          headers: scopeHeaders,
        }),
        axios.get('/empresas'),
        axios.get('/admin/usuarios', {
          params: activeBaseId ? { id_empresa: activeBaseId, only_base: 1 } : {},
          headers: scopeHeaders,
        }),
        axios.get('/admin/departamentos', {
          params: activeBaseId ? { id_empresa: activeBaseId } : {},
          headers: scopeHeaders,
        }),
        axios
          .get('/admin/financeiro', {
            params: activeBaseId ? { id_empresa: activeBaseId } : {},
            headers: scopeHeaders,
          })
          .catch(() => ({ data: null })),
        activeBaseId
          ? axios.get('/candidaturas', { headers: scopeHeaders }).catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
        isSuperAdmin
          ? axios.get('/solicitacoes-editoras').catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
      ])
      setResumo(resumoRes.data || {})
      if (finRes?.data) {
        setFinanceiro(finRes.data)
      }
      setCandidaturas(candRes?.data || [])
      setSolicitacoesEditoras(solEdRes?.data || [])
      const empList = empRes.data || []
      setEmpresas(empList)
      setUsuarios(usersRes.data || [])
      setDepartamentos(depRes.data || [])

      const defaultEmpId =
        activeBaseId || auth?.selectedBase?.id_empresa || (empList[0] ? String(empList[0].id) : '')
      setPermEmpresaId((prev) => (activeBaseId ? String(activeBaseId) : prev || String(defaultEmpId)))
      setPermUsuarioId((prev) => prev || ((usersRes.data || [])[0] ? String(usersRes.data[0].id) : ''))
      setUserForm((prev) => ({
        ...prev,
        id_empresa: activeBaseId ? String(activeBaseId) : prev.id_empresa || String(defaultEmpId),
      }))
      setDepForm((prev) => ({
        ...prev,
        id_empresa: activeBaseId ? String(activeBaseId) : prev.id_empresa || String(defaultEmpId),
      }))
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao carregar Painel de Admin.')
    }
  }, [activeBaseId, auth?.selectedBase?.id_empresa])

  useEffect(() => {
    if (auth?.loading) return
    if (!auth?.user) {
      router.replace('/login')
      return
    }
    const cargo = auth?.selectedBase?.cargo
    if (!isSuperAdmin && !auth?.selectedBase) {
      router.replace('/selecionar-base')
      return
    }
    if (!isSuperAdmin && cargo !== 'admin' && cargo !== 'super_admin') {
      router.replace('/explorar')
      return
    }
    loadAll()
  }, [auth?.loading, auth?.user, auth?.selectedBase, isSuperAdmin, router, loadAll])

  useEffect(() => {
    if (!activeBaseId) {
      setPublicacoes([])
      return
    }
    setLoadingPubs(true)
    axios
      .get('/publicacoes', { headers: { 'x-empresa-id': activeBaseId } })
      .then((res) => setPublicacoes(res.data || []))
      .catch(() => setPublicacoes([]))
      .finally(() => setLoadingPubs(false))
  }, [activeBaseId])

  useEffect(() => {
    if (!permEmpresaId) return
    axios
      .get('/admin/permissoes', { params: { id_empresa: permEmpresaId } })
      .then((res) => setPermissoes(res.data || []))
      .catch(() => {})
  }, [permEmpresaId])

  useEffect(() => {
    if (!permEmpresaId || !permUsuarioId) return
    axios
      .get('/admin/permissoes-usuario', {
        params: {
          id_empresa: permEmpresaId,
          id_usuario: permUsuarioId,
          ...(permDepId ? { id_departamento: permDepId } : {}),
        },
      })
      .then((res) => setUserPermissoes(res.data || []))
      .catch(() => {})
  }, [permEmpresaId, permUsuarioId, permDepId])

  const clearFeedback = () => {
    setError('')
    setMessage('')
  }

  // ---- EMPRESAS ----
  const handleEntrarNaBase = (emp) => {
    auth.selectBase({
      id_empresa: emp.id,
      nome_base: emp.nome,
      razao_social: emp.razao_social,
      cargo: isSuperAdmin ? 'super_admin' : emp.cargo || 'admin',
    })
    if (isSuperAdmin) {
      setSelectedScopeBaseId(String(emp.id))
      setTab('dashboard')
      setMessage(`Administrando a base "${emp.nome}".`)
    } else {
      router.push('/explorar')
    }
  }

  const handleSalvarEmpresa = async (e) => {
    e.preventDefault()
    clearFeedback()
    if (!isValidCNPJ(empresaForm.cnpj)) {
      setError('CNPJ inválido. Informe um CNPJ válido com 14 dígitos.')
      return
    }
    try {
      if (editingEmpresaId) {
        await axios.put(`/empresas/${editingEmpresaId}`, {
          ...empresaForm,
          ...(empresaForm.senha ? { senha: empresaForm.senha } : { senha: '' }),
        })
        setMessage('Empresa/base atualizada com sucesso!')
      } else {
        await axios.post('/empresas', empresaForm)
        setMessage('Nova empresa/base criada com sucesso!')
      }
      setEditingEmpresaId(null)
      setEmpresaForm(EMPTY_EMPRESA)
      setShowEmpresaForm(false)
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar empresa/base.')
    }
  }

  const handleExcluirEmpresa = async (emp) => {
    if (!window.confirm(`Excluir a base "${emp.nome}"?`)) return
    clearFeedback()
    try {
      await axios.delete(`/empresas/${emp.id}`)
      if (auth?.selectedBase?.id_empresa === emp.id) {
        localStorage.removeItem('selectedBase')
      }
      setMessage(`Base "${emp.nome}" excluída.`)
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao excluir base.')
    }
  }

  // ---- USUÁRIOS ----
  const handleSalvarUsuario = async (e) => {
    e.preventDefault()
    clearFeedback()
    if (!editingUserId && !isValidCPF(userForm.cpf)) {
      setError('CPF inválido.')
      return
    }
    if (!editingUserId && userForm.senha.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    try {
      if (editingUserId) {
        await axios.put(`/admin/usuarios/${editingUserId}`, {
          nome: userForm.nome,
          telefone: userForm.telefone,
          tipo_perfil: userForm.tipo_perfil,
          is_super_admin: userForm.is_super_admin,
          id_empresa: userForm.id_empresa || null,
          cargo: userForm.cargo,
          id_departamento: userForm.id_departamento || null,
        })
        setMessage('Usuário atualizado com sucesso!')
      } else {
        await axios.post('/admin/usuarios', {
          ...userForm,
          id_empresa: userForm.id_empresa || null,
          id_departamento: userForm.id_departamento || null,
        })
        setMessage('Usuário criado e vinculado com sucesso!')
      }
      setEditingUserId(null)
      setUserForm({
        ...EMPTY_USER,
        tipo_perfil: tab === 'autores' ? 'escritora' : 'leitora',
        id_empresa: permEmpresaId,
      })
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar usuário.')
    }
  }

  const handleEditarUsuario = (u) => {
    const firstLink = u.vinculos?.[0] || {}
    setEditingUserId(u.id)
    setUserForm({
      nome: u.nome || '',
      email: u.email || '',
      senha: '',
      telefone: u.telefone || '',
      cpf: u.cpf || '',
      tipo_perfil: u.tipo_perfil || 'leitora',
      is_super_admin: Boolean(u.is_super_admin),
      id_empresa: firstLink.id_empresa ? String(firstLink.id_empresa) : permEmpresaId,
      cargo: firstLink.cargo || 'usuario',
      id_departamento: firstLink.id_departamento ? String(firstLink.id_departamento) : '',
    })
    clearFeedback()
  }

  const handleExcluirUsuario = async (u) => {
    if (!window.confirm(`Excluir o usuário "${u.nome}"?`)) return
    clearFeedback()
    try {
      await axios.delete(`/admin/usuarios/${u.id}`)
      setMessage('Usuário excluído com sucesso!')
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao excluir usuário.')
    }
  }

  // ---- DEPARTAMENTOS ----
  const handleSalvarDep = async (e) => {
    e.preventDefault()
    clearFeedback()
    try {
      if (editingDepId) {
        await axios.put(`/admin/departamentos/${editingDepId}`, {
          nome: depForm.nome,
          descricao: depForm.descricao,
        })
        setMessage('Departamento atualizado!')
      } else {
        await axios.post('/admin/departamentos', depForm)
        setMessage('Departamento criado!')
      }
      setEditingDepId(null)
      setDepForm({ ...EMPTY_DEP, id_empresa: permEmpresaId })
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar departamento.')
    }
  }

  const handleExcluirDep = async (dep) => {
    if (!window.confirm(`Excluir o departamento "${dep.nome}"?`)) return
    clearFeedback()
    try {
      await axios.delete(`/admin/departamentos/${dep.id}`)
      setMessage('Departamento excluído!')
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao excluir departamento.')
    }
  }

  // ---- PERMISSÕES ----
  const handleTogglePerm = async (perm, field) => {
    clearFeedback()
    const updated = { ...perm, [field]: perm[field] ? 0 : 1 }
    try {
      await axios.put('/admin/permissoes', {
        id_empresa: permEmpresaId,
        ...updated,
      })
      setPermissoes((prev) =>
        prev.map((p) => (p.cargo === perm.cargo && p.modulo === perm.modulo ? updated : p))
      )
      setMessage(`Permissão de ${perm.cargo} em "${perm.modulo}" atualizada!`)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao atualizar permissão.')
    }
  }

  const handleToggleUserPerm = async (perm, field) => {
    clearFeedback()
    const updated = { ...perm, [field]: perm[field] ? 0 : 1 }
    try {
      await axios.put('/admin/permissoes-usuario', {
        id_empresa: permEmpresaId,
        id_usuario: permUsuarioId,
        id_departamento: permDepId || null,
        ...updated,
      })
      setUserPermissoes((prev) =>
        prev.map((p) => (p.modulo === perm.modulo ? updated : p))
      )
      setMessage(`Permissão individual em "${perm.modulo}" atualizada!`)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao atualizar permissão do usuário.')
    }
  }

  const [sidebarSearch, setSidebarSearch] = useState('')
  const [equipeOpen, setEquipeOpen] = useState(false)
  const [calendarEvents, setCalendarEvents] = useState([
    { id: 1, data: '2026-12-18', titulo: 'Lançamento: Edição de Verão', tipo: 'Revista' },
    { id: 2, data: '2026-12-22', titulo: 'Revisão final: Crônicas Urbanas', tipo: 'Livro' },
  ])
  const [newCalEvent, setNewCalEvent] = useState({ data: '', titulo: '', tipo: 'Livro' })
  const [chatMessage, setChatMessage] = useState('')
  const [chatLog, setChatLog] = useState([
    { id: 1, autor: 'Clara Mendes', texto: 'Enviei o capítulo 4 revisado para avaliação.', hora: '10:24' },
  ])

  const activeBaseObj =
    empresas.find((e) => String(e.id) === String(activeBaseId)) ||
    (auth?.selectedBase && String(auth.selectedBase.id_empresa) === String(activeBaseId)
      ? { id: auth.selectedBase.id_empresa, nome: auth.selectedBase.nome_base }
      : null)
  const isGlobalSuperView = isSuperAdmin && !activeBaseId

  const depsDaEmpresaSelecionada = departamentos.filter(
    (d) => !userForm.id_empresa || String(d.id_empresa) === String(userForm.id_empresa)
  )

  const equipeSubItems = [
    {
      id: 'autores',
      label: isGlobalSuperView ? 'Escritoras da Editora' : 'Escritoras da Base',
      icon: Feather,
    },
    {
      id: 'leitores',
      label: isGlobalSuperView ? 'Leitores & Assinantes' : 'Leitores da Base',
      icon: Users,
    },
    { id: 'departamentos', label: 'Departamentos', icon: Layers },
    {
      id: 'permissoes',
      label: isSuperAdmin ? 'Admins & Permissões' : 'Permissões da Base',
      icon: ShieldCheck,
    },
  ]

  const topNavItems = [
    {
      id: 'dashboard',
      label: isGlobalSuperView ? 'Visão Geral da Editora' : 'Painel da Base',
      icon: LayoutDashboard,
    },
    ...(isSuperAdmin
      ? [{ id: 'empresas', label: 'Bases & Hierarquia', icon: Building2 }]
      : []),
    {
      id: 'equipe',
      label: isGlobalSuperView ? 'Escritoras & Admins' : 'Minha Equipe',
      icon: Users,
      children: equipeSubItems,
    },
    { id: 'calendario', label: 'Calendário editorial', icon: Calendar },
    { id: 'mensagens', label: 'Caixa de mensagens', icon: MessageSquare },
    { id: 'solicitacoes', label: 'Central de solicitações', icon: Inbox },
    {
      id: 'biblioteca',
      label: isGlobalSuperView ? 'Biblioteca da editora' : 'Livros & Textos da Base',
      icon: Library,
    },
    { id: 'relatorios', label: isGlobalSuperView ? 'Relatórios' : 'Relatórios da Base', icon: BarChart3 },
    { id: 'notificacoes', label: 'Notificações', icon: Bell },
    { id: 'financeiro', label: 'Financeiro', icon: Coins },
  ]

  const isEquipeTab = equipeSubItems.some((s) => s.id === tab)
  const searchLower = sidebarSearch.trim().toLowerCase()

  const allLabels = [
    { id: 'dashboard', label: isGlobalSuperView ? 'Visão Geral da Editora' : 'Painel da Base' },
    ...(isSuperAdmin ? [{ id: 'empresas', label: 'Bases & Hierarquia' }] : []),
    ...equipeSubItems,
    { id: 'calendario', label: 'Calendário editorial' },
    { id: 'mensagens', label: 'Caixa de mensagens' },
    { id: 'solicitacoes', label: 'Central de solicitações' },
    {
      id: 'biblioteca',
      label: isGlobalSuperView ? 'Biblioteca da editora' : 'Livros & Textos da Base',
    },
    { id: 'relatorios', label: isGlobalSuperView ? 'Relatórios' : 'Relatórios da Base' },
    { id: 'notificacoes', label: 'Notificações' },
    { id: 'financeiro', label: 'Financeiro' },
  ]
  const currentNavLabel = allLabels.find((i) => i.id === tab)?.label || 'Dashboard'

  const scopedUsuarios = activeBaseId
    ? usuarios.filter((u) =>
        u.vinculos?.some((v) => String(v.id_empresa) === String(activeBaseId))
      )
    : usuarios
  const scopedDepartamentos = activeBaseId
    ? departamentos.filter((d) => String(d.id_empresa) === String(activeBaseId))
    : departamentos

  const autoresList = scopedUsuarios.filter(
    (u) => u.tipo_perfil === 'escritora' || u.tipo_perfil === 'ambos'
  )
  const leitoresList = scopedUsuarios.filter((u) => !u.tipo_perfil || u.tipo_perfil === 'leitora')
  const adminsCount = scopedUsuarios.filter((u) =>
    u.vinculos?.some((v) => v.cargo === 'admin' || v.cargo === 'super_admin')
  ).length
  const pendingWriters = scopedUsuarios.filter((u) => u.tipo_perfil === 'escritora' && !u.ativo)
  const totalReceita =
    Number(financeiro.receita_assinaturas || 0) + Number(financeiro.receita_compras || 0)
  const formatBRL = (val) =>
    Number(val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const initials = (auth?.user?.nome || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')

  return (
    <div className={styles.page}>
      <div className={styles.adminShell}>
        {/* Far-left Icon Rail */}
        <aside className={styles.adminRail}>
          <Link href="/" className={styles.adminRailLogo} title="HubLiterary">
            <FoxIcon size={22} />
          </Link>

          {topNavItems.map((item) => {
            const Icon = item.icon
            const isActive = item.children ? isEquipeTab : tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  if (item.children) {
                    setEquipeOpen(true)
                    if (!isEquipeTab) {
                      setTab('autores')
                      if (!editingUserId) setUserForm((prev) => ({ ...prev, tipo_perfil: 'escritora' }))
                    }
                  } else {
                    setTab(item.id)
                  }
                  clearFeedback()
                }}
                className={`${styles.adminRailBtn} ${
                  isActive ? styles.adminRailBtnActive : ''
                }`}
              >
                <Icon size={18} />
              </button>
            )
          })}
        </aside>

        {/* Secondary Sidebar */}
        <aside className={styles.adminSidebar}>
          <div className={styles.adminSidebarTop}>
            <span className={styles.adminSidebarTitle}>
              {isSuperAdmin ? (activeBaseObj ? activeBaseObj.nome : 'Editora • Geral') : (activeBaseObj?.nome || 'Minha Base')}
            </span>
            <span className={styles.adminSidebarCount}>{topNavItems.length} tópicos</span>
          </div>

          <div className={styles.adminSearchWrap}>
            <Search size={14} className={styles.adminSearchIcon} />
            <input
              className={styles.adminSearchInput}
              placeholder="Buscar página..."
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
            />
          </div>

          <nav className={styles.adminNavList}>
            {topNavItems.map((item) => {
              const Icon = item.icon
              if (item.children) {
                const matchingChildren = searchLower
                  ? item.children.filter((c) => c.label.toLowerCase().includes(searchLower))
                  : item.children
                const parentMatches = item.label.toLowerCase().includes(searchLower)
                if (searchLower && !parentMatches && matchingChildren.length === 0) return null

                const showSub = Boolean(searchLower) || equipeOpen || isEquipeTab
                const listToRender = searchLower && !parentMatches ? matchingChildren : item.children

                return (
                  <div key={item.id} className={styles.adminGroupWrap}>
                    <button
                      type="button"
                      onClick={() => setEquipeOpen((prev) => !prev)}
                      className={`${styles.adminSideBtn} ${
                        isEquipeTab ? styles.adminSideBtnActive : ''
                      }`}
                    >
                      <Icon size={16} />
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {showSub ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>

                    {showSub && (
                      <div className={styles.adminSubNav}>
                        {listToRender.map((sub) => {
                          const SubIcon = sub.icon
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                setTab(sub.id)
                                if (!editingUserId && (sub.id === 'autores' || sub.id === 'leitores')) {
                                  setUserForm((prev) => ({
                                    ...prev,
                                    tipo_perfil: sub.id === 'autores' ? 'escritora' : 'leitora',
                                  }))
                                }
                                clearFeedback()
                              }}
                              className={`${styles.adminSubBtn} ${
                                tab === sub.id ? styles.adminSubBtnActive : ''
                              }`}
                            >
                              <SubIcon size={14} />
                              <span>{sub.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              if (searchLower && !item.label.toLowerCase().includes(searchLower)) return null

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id)
                    clearFeedback()
                  }}
                  className={`${styles.adminSideBtn} ${
                    tab === item.id ? styles.adminSideBtnActive : ''
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          <div className={styles.adminSidebarFooter}>
            <Link href="/explorar" className={styles.adminSideBtn}>
              <Compass size={16} />
              <span>Explorar</span>
            </Link>
            <Link href="/estudio" className={styles.adminSideBtn}>
              <Feather size={16} />
              <span>Estúdio</span>
            </Link>
            {(isSuperAdmin || (auth?.bases?.length || 0) > 1) && (
              <Link href="/selecionar-base" className={styles.adminSideBtn}>
                <Building2 size={16} />
                <span>{isSuperAdmin ? 'Trocar base' : 'Minhas bases'}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                auth?.logout?.()
                router.push('/login')
              }}
              className={styles.adminSideBtn}
            >
              <LogOut size={16} />
              <span>Sair</span>
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className={styles.adminMain}>
          <header className={styles.adminTopbar}>
            <div className={styles.adminTopbarCrumb}>
              {isSuperAdmin
                ? `Editora HubLiterary • Super Admin${activeBaseObj ? ` • ${activeBaseObj.nome}` : ' • Visão Geral'} • ${currentNavLabel}`
                : `Base ${activeBaseObj?.nome || ''} • Admin • ${currentNavLabel}`}
            </div>

            <div className={styles.adminTopbarRight}>
              <button
                type="button"
                className={styles.adminIconLink}
                title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                onClick={toggleTheme}
                style={{ cursor: 'pointer' }}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                className={styles.adminIconLink}
                title="Calendário editorial"
                onClick={() => { setTab('calendario'); clearFeedback() }}
                style={{ cursor: 'pointer' }}
              >
                <Calendar size={16} />
              </button>
              <button
                type="button"
                className={styles.adminIconLink}
                title="Caixa de mensagens"
                onClick={() => { setTab('mensagens'); clearFeedback() }}
                style={{ cursor: 'pointer' }}
              >
                <MessageSquare size={16} />
              </button>
              <button
                type="button"
                className={styles.adminIconLink}
                title="Central de solicitações"
                onClick={() => { setTab('solicitacoes'); clearFeedback() }}
                style={{ cursor: 'pointer' }}
              >
                <Inbox size={16} />
              </button>
              <button
                type="button"
                className={styles.adminIconLink}
                title="Notificações"
                onClick={() => { setTab('notificacoes'); clearFeedback() }}
                style={{ cursor: 'pointer', position: 'relative' }}
              >
                <Bell size={16} />
                {pendingWriters.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 999,
                      background: '#ef4444',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px',
                    }}
                  >
                    {pendingWriters.length}
                  </span>
                )}
              </button>
              <div className={styles.adminUserChip}>
                <span className={styles.adminAvatar}>{initials}</span>
                <div className={styles.adminUserMeta}>
                  <span className={styles.adminUserName}>{auth?.user?.nome || 'Admin'}</span>
                  <span className={styles.adminUserBase}>
                    {isSuperAdmin
                      ? activeBaseObj
                        ? `Super Admin • ${activeBaseObj.nome}`
                        : 'Super Admin • Editora Geral'
                      : `Admin • ${activeBaseObj?.nome || 'Minha Base'}`}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <main className={styles.adminBody}>
            <div
              className={styles.adminHeadingRow}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}
            >
              <div>
                <h1 className={styles.adminPageTitle}>
                  {tab === 'dashboard'
                    ? isGlobalSuperView
                      ? 'Painel Geral da Editora'
                      : `Painel da Base — ${activeBaseObj?.nome || 'Minha Base'}`
                    : currentNavLabel}
                </h1>
                <p className={styles.cardText}>
                  {isGlobalSuperView
                    ? 'Administração geral da editora: acompanhe todas as bases, admins responsáveis e escritoras.'
                    : `Gestão exclusiva da base ${activeBaseObj?.nome || ''}: escritoras vinculadas, livros, textos e atividades.`}
                </p>
              </div>

              {isSuperAdmin && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <select
                    className={styles.select}
                    style={{ width: 'auto', minWidth: 220 }}
                    value={selectedScopeBaseId}
                    onChange={(e) => {
                      const nextId = e.target.value
                      setSelectedScopeBaseId(nextId)
                      if (nextId) {
                        const found = empresas.find((emp) => String(emp.id) === String(nextId))
                        if (found) {
                          auth.selectBase({
                            id_empresa: found.id,
                            nome_base: found.nome,
                            razao_social: found.razao_social,
                            cargo: 'super_admin',
                          })
                        }
                      }
                      clearFeedback()
                    }}
                  >
                    <option value="">Visão Geral da Editora (Todas as bases)</option>
                    {empresas.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        Base: {emp.nome}
                      </option>
                    ))}
                  </select>
                  {activeBaseId && (
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => { setSelectedScopeBaseId(''); clearFeedback() }}
                    >
                      Voltar à Editora Geral
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Colored-top-border KPI Cards */}
            <div className={styles.kpiGrid}>
              {isGlobalSuperView ? (
                <>
                  <div className={styles.kpiCard} style={{ borderTopColor: '#38bdf8' }}>
                    <div className={styles.kpiTop}>
                      <Building2 size={15} style={{ color: '#38bdf8' }} />
                      <span>Bases da Editora</span>
                    </div>
                    <div className={styles.kpiValue}>{empresas.length}</div>
                    <div className={styles.kpiSub}>Bases vinculadas à editora</div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#fbbf24' }}>
                    <div className={styles.kpiTop}>
                      <Feather size={15} style={{ color: '#fbbf24' }} />
                      <span>Escritoras da Editora</span>
                    </div>
                    <div className={styles.kpiValue}>{autoresList.length}</div>
                    <div className={styles.kpiSub}>
                      {pendingWriters.length} pendentes • {adminsCount} admins
                    </div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#fbbf24' }}>
                    <div className={styles.kpiTop}>
                      <Users size={15} style={{ color: '#fbbf24' }} />
                      <span>Leitores &amp; Assinantes</span>
                    </div>
                    <div className={styles.kpiValue}>{leitoresList.length}</div>
                    <div className={styles.kpiSub}>{resumo.total_assinantes || 0} pagantes ativos</div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#34d399' }}>
                    <div className={styles.kpiTop}>
                      <FileCheck2 size={15} style={{ color: '#34d399' }} />
                      <span>Livros &amp; Publicações</span>
                    </div>
                    <div className={styles.kpiValue}>{resumo.total_publicacoes || 0}</div>
                    <div className={styles.kpiSub}>
                      {resumo.total_edicoes || 0} edições • {resumo.total_paginas || 0} pág.
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.kpiCard} style={{ borderTopColor: '#fbbf24' }}>
                    <div className={styles.kpiTop}>
                      <Feather size={15} style={{ color: '#fbbf24' }} />
                      <span>Escritoras da Base</span>
                    </div>
                    <div className={styles.kpiValue}>{autoresList.length}</div>
                    <div className={styles.kpiSub}>{pendingWriters.length} aguardando aprovação</div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#38bdf8' }}>
                    <div className={styles.kpiTop}>
                      <BookOpen size={15} style={{ color: '#38bdf8' }} />
                      <span>Livros &amp; Edições</span>
                    </div>
                    <div className={styles.kpiValue}>{resumo.total_edicoes || 0}</div>
                    <div className={styles.kpiSub}>Obras desta base</div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#fbbf24' }}>
                    <div className={styles.kpiTop}>
                      <PenTool size={15} style={{ color: '#fbbf24' }} />
                      <span>Páginas Escritas</span>
                    </div>
                    <div className={styles.kpiValue}>{resumo.total_paginas || 0}</div>
                    <div className={styles.kpiSub}>{resumo.total_textos || 0} textos registrados</div>
                  </div>

                  <div className={styles.kpiCard} style={{ borderTopColor: '#34d399' }}>
                    <div className={styles.kpiTop}>
                      <FileCheck2 size={15} style={{ color: '#34d399' }} />
                      <span>Publicações da Base</span>
                    </div>
                    <div className={styles.kpiValue}>{resumo.total_publicacoes || 0}</div>
                    <div className={styles.kpiSub}>{scopedDepartamentos.length} departamentos ativos</div>
                  </div>
                </>
              )}
            </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {message && <div className={styles.alertSuccess}>{message}</div>}

        {/* ABA 0: DASHBOARD */}
        {tab === 'dashboard' && (
          <div className={styles.dashStack}>
            {/* Gráficos e Estatísticas */}
            <div className={styles.dashTwoColWide}>
              <section className={styles.card}>
                <div className={styles.dashCardHead}>
                  <div>
                    <h2 className={styles.cardTitle} style={{ margin: 0 }}>Publicações ao longo dos meses</h2>
                    <p className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                      Ritmo mensal de edições e histórias publicadas na plataforma.
                    </p>
                  </div>
                  <span className={styles.dashTrendBadge}>
                    <Sparkles size={13} />
                    +12% este mês
                  </span>
                </div>

                <div className={styles.dashChartWrap}>
                  {[
                    { month: 'Jul', val: 6, pct: 32 },
                    { month: 'Ago', val: 9, pct: 48 },
                    { month: 'Set', val: 12, pct: 62 },
                    { month: 'Out', val: 10, pct: 52 },
                    { month: 'Nov', val: 15, pct: 78 },
                    { month: 'Dez', val: Math.max(4, resumo.total_publicacoes || 18), pct: 92 },
                  ].map((bar) => (
                    <div key={bar.month} className={styles.dashBarCol}>
                      <span className={styles.dashBarVal}>{bar.val}</span>
                      <div className={styles.dashBarTrack}>
                        <div className={styles.dashBarFill} style={{ height: `${bar.pct}%` }} />
                      </div>
                      <span className={styles.dashBarLabel}>{bar.month}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className={styles.card}>
                <div className={styles.dashCardHead}>
                  <div>
                    <h2 className={styles.cardTitle} style={{ margin: 0 }}>Categorias Populares</h2>
                    <p className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                      Preferência dos leitores e autores.
                    </p>
                  </div>
                </div>

                <div className={styles.dashGenresList}>
                  {[
                    { name: 'Fantasia', pct: 78, color: '#fbbf24' },
                    { name: 'Romance', pct: 64, color: '#38bdf8' },
                    { name: 'Ficção & Contos', pct: 52, color: '#fbbf24' },
                    { name: 'Crônicas & Poesia', pct: 38, color: '#34d399' },
                  ].map((g) => (
                    <div key={g.name} className={styles.dashGenreRow}>
                      <div className={styles.dashGenreTop}>
                        <span>{g.name}</span>
                        <span style={{ color: '#5D534A' }}>{g.pct}%</span>
                      </div>
                      <div className={styles.dashGenreTrack}>
                        <div
                          className={styles.dashGenreFill}
                          style={{ width: `${g.pct}%`, background: g.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Atividades Editoriais + Atividades Recentes */}
            <div className={styles.dashTwoCol}>
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Atividades Editoriais</h2>
                <p className={styles.cardText} style={{ fontSize: '0.82rem', marginBottom: 14 }}>
                  Andamento dos trabalhos e fluxo de publicação.
                </p>

                <div className={styles.dashPipelineList}>
                  {[
                    { label: 'Manuscritos aguardando avaliação', count: pendingWriters.length, color: '#fbbf24' },
                    { label: 'Livros em revisão', count: resumo.total_textos || 0, color: '#38bdf8' },
                    { label: 'Obras aprovadas', count: resumo.total_publicacoes || 0, color: '#34d399' },
                    { label: 'Edições em andamento', count: resumo.total_edicoes || 0, color: '#fbbf24' },
                    { label: 'Assinantes ativos', count: resumo.total_assinantes || 0, color: '#60a5fa' },
                  ].map((row) => (
                    <div key={row.label} className={styles.dashPipelineRow}>
                      <span className={styles.dashDot} style={{ background: row.color }} />
                      <span className={styles.dashPipelineLabel}>{row.label}</span>
                      <strong className={styles.dashPipelineCount}>{row.count}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Atividades Recentes</h2>
                <p className={styles.cardText} style={{ fontSize: '0.82rem', marginBottom: 14 }}>
                  {isGlobalSuperView
                    ? 'Últimas movimentações na editora.'
                    : `Últimas movimentações da base ${activeBaseObj?.nome || ''}.`}
                </p>

                <div className={styles.dashActivityList}>
                  {scopedUsuarios.slice(0, 3).map((u) => (
                    <div key={`u-${u.id}`} className={styles.dashActivityItem}>
                      <span className={styles.dashActivityIcon} style={{ color: '#fbbf24' }}>
                        <Users size={15} />
                      </span>
                      <div className={styles.dashActivityBody}>
                        <strong>{u.nome}</strong>
                        <span>
                          {u.tipo_perfil === 'escritora' ? 'Escritora vinculada' : 'Leitor cadastrado'} • {u.email}
                        </span>
                      </div>
                      <span className={styles.dashActivityTime}>
                        <Clock size={12} /> Recente
                      </span>
                    </div>
                  ))}

                  {isGlobalSuperView &&
                    empresas.slice(0, 2).map((emp) => (
                      <div
                        key={`e-${emp.id}`}
                        className={styles.dashActivityItem}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleEntrarNaBase(emp)}
                      >
                        <span className={styles.dashActivityIcon} style={{ color: '#38bdf8' }}>
                          <Building2 size={15} />
                        </span>
                        <div className={styles.dashActivityBody}>
                          <strong>Base {emp.nome}</strong>
                          <span>Clique para administrar esta base</span>
                        </div>
                        <span className={styles.dashActivityTime}>Ativa</span>
                      </div>
                    ))}

                  {scopedUsuarios.length === 0 && (!isGlobalSuperView || empresas.length === 0) && (
                    <p className={styles.cardText}>Nenhuma atividade registrada ainda.</p>
                  )}
                </div>
              </section>
            </div>

            {/* Hierarquia Visual da Editora (exclusiva do Super Admin na Visão Geral) */}
            {isGlobalSuperView && (
              <section className={styles.card}>
                <div className={styles.dashCardHead} style={{ marginBottom: 14 }}>
                  <div>
                    <h2 className={styles.cardTitle} style={{ margin: 0 }}>
                      Estrutura da Editora — Bases &amp; Escritoras
                    </h2>
                    <p className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                      Cada base reúne uma Admin responsável e seu grupo de escritoras vinculadas.
                    </p>
                  </div>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={() => { setTab('empresas'); clearFeedback() }}
                  >
                    Gerenciar bases
                  </button>
                </div>

                {empresas.length === 0 ? (
                  <p className={styles.cardText}>Nenhuma base cadastrada na editora ainda.</p>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                      gap: 14,
                    }}
                  >
                    {empresas.map((emp) => {
                      const members = usuarios.filter((u) =>
                        u.vinculos?.some((v) => String(v.id_empresa) === String(emp.id))
                      )
                      const admins = members.filter((u) =>
                        u.vinculos?.some(
                          (v) =>
                            String(v.id_empresa) === String(emp.id) &&
                            (v.cargo === 'admin' || v.cargo === 'super_admin')
                        )
                      )
                      const writers = members.filter(
                        (u) => u.tipo_perfil === 'escritora' || u.tipo_perfil === 'ambos'
                      )

                      return (
                        <div
                          key={emp.id}
                          style={{
                            padding: 16,
                            borderRadius: 12,
                            border: '1px solid rgba(148, 163, 184, 0.2)',
                            background: 'rgba(235, 225, 206, 0.85)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 10,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <div>
                              <strong style={{ fontSize: '1rem' }}>{emp.nome}</strong>
                              <div style={{ fontSize: '0.78rem', color: '#5D534A' }}>
                                {emp.razao_social}
                              </div>
                            </div>
                            <button
                              type="button"
                              className={styles.btnPrimary}
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              onClick={() => handleEntrarNaBase(emp)}
                            >
                              Administrar
                            </button>
                          </div>

                          <div style={{ fontSize: '0.8rem', color: '#5D534A' }}>
                            <span style={{ color: '#5D534A' }}>Admin responsável: </span>
                            {admins.length > 0 ? admins.map((a) => a.nome).join(', ') : 'Sem admin vinculada'}
                          </div>

                          <div style={{ borderTop: '1px solid rgba(148, 163, 184, 0.14)', paddingTop: 8 }}>
                            <div style={{ fontSize: '0.76rem', color: '#5D534A', marginBottom: 6 }}>
                              Escritoras da base ({writers.length})
                            </div>
                            {writers.length === 0 ? (
                              <span style={{ fontSize: '0.8rem', color: '#786B5E' }}>
                                Nenhuma escritora vinculada.
                              </span>
                            ) : (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {writers.slice(0, 6).map((w) => (
                                  <span key={w.id} className={styles.roleTag}>
                                    {w.nome}
                                  </span>
                                ))}
                                {writers.length > 6 && (
                                  <span style={{ fontSize: '0.76rem', color: '#5D534A' }}>
                                    +{writers.length - 6}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* ABA 1: EMPRESAS / BASES (exclusiva do Super Admin) */}
        {tab === 'empresas' && isSuperAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {showEmpresaForm && (
              <section className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <h2 className={styles.cardTitle} style={{ margin: 0 }}>
                    {editingEmpresaId ? 'Editar Base' : 'Nova Base'}
                  </h2>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => {
                      setShowEmpresaForm(false)
                      setEditingEmpresaId(null)
                      setEmpresaForm(EMPTY_EMPRESA)
                    }}
                  >
                    Fechar
                  </button>
                </div>
                <form onSubmit={handleSalvarEmpresa} style={{ marginTop: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Nome da Base (ex: bia)</label>
                      <input
                        className={styles.input}
                        maxLength={150}
                        value={empresaForm.nome}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, nome: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Razão Social</label>
                      <input
                        className={styles.input}
                        maxLength={200}
                        value={empresaForm.razao_social}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, razao_social: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>CNPJ</label>
                      <input
                        className={styles.input}
                        inputMode="numeric"
                        placeholder="00.000.000/0000-00"
                        maxLength={18}
                        value={empresaForm.cnpj}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, cnpj: maskCNPJ(e.target.value) })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>E-mail</label>
                      <input
                        type="email"
                        className={styles.input}
                        maxLength={180}
                        value={empresaForm.email}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>
                        {editingEmpresaId ? 'Nova Senha da Base (opcional)' : 'Senha da Base'}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showBasePassword ? 'text' : 'password'}
                          className={styles.input}
                          style={{ paddingRight: 40 }}
                          value={empresaForm.senha}
                          onChange={(e) => setEmpresaForm({ ...empresaForm, senha: e.target.value })}
                          required={!editingEmpresaId}
                        />
                        <button
                          type="button"
                          onClick={() => setShowBasePassword((p) => !p)}
                          style={{
                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                            background: 'transparent', border: 'none', cursor: 'pointer', color: '#5D534A',
                          }}
                        >
                          {showBasePassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                    <button type="submit" className={styles.btnPrimary}>
                      <Plus size={15} />
                      {editingEmpresaId ? 'Salvar Alterações' : 'Criar Base'}
                    </button>
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => {
                        setShowEmpresaForm(false)
                        setEditingEmpresaId(null)
                        setEmpresaForm(EMPTY_EMPRESA)
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div>
                  <h2 className={styles.cardTitle} style={{ margin: 0 }}>Bases da Editora ({empresas.length})</h2>
                  <p className={styles.cardText} style={{ marginTop: 4 }}>
                    Clique em qualquer base para administrar suas escritoras, obras e permissões.
                  </p>
                </div>
                {!showEmpresaForm && (
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => {
                      setEditingEmpresaId(null)
                      setEmpresaForm(EMPTY_EMPRESA)
                      setShowEmpresaForm(true)
                      clearFeedback()
                    }}
                  >
                    <Plus size={15} />
                    Criar base
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {empresas.map((emp) => {
                  const baseMembers = usuarios.filter((u) =>
                    u.vinculos?.some((v) => String(v.id_empresa) === String(emp.id))
                  )
                  const baseAdmins = baseMembers.filter((u) =>
                    u.vinculos?.some(
                      (v) =>
                        String(v.id_empresa) === String(emp.id) &&
                        (v.cargo === 'admin' || v.cargo === 'super_admin')
                    )
                  )
                  const baseWriters = baseMembers.filter(
                    (u) => u.tipo_perfil === 'escritora' || u.tipo_perfil === 'ambos'
                  )
                  return (
                  <div
                    key={emp.id}
                    onClick={() => handleEntrarNaBase(emp)}
                    style={{
                      padding: 12, border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 10,
                      background: 'rgba(235, 225, 206, 0.85)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      gap: 12, cursor: 'pointer',
                    }}
                  >
                    <div>
                      <strong>{emp.nome}</strong>
                      <div className={styles.sans} style={{ fontSize: '0.84rem', color: '#5D534A' }}>
                        {emp.razao_social} • CNPJ: {emp.cnpj}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#5D534A', marginTop: 4 }}>
                        Admin: {baseAdmins.length > 0 ? baseAdmins.map((a) => a.nome).join(', ') : 'Nenhuma'} •{' '}
                        {baseWriters.length} escritora(s)
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        style={{ padding: '6px 10px' }}
                        title="Entrar na editora"
                        onClick={(e) => { e.stopPropagation(); handleEntrarNaBase(emp) }}
                      >
                        <LogIn size={14} />
                      </button>
                      {isSuperAdmin && (
                        <>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            style={{ padding: '6px 10px' }}
                            title="Editar editora"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingEmpresaId(emp.id)
                              setEmpresaForm({
                                cnpj: emp.cnpj || '',
                                nome: emp.nome || '',
                                email: emp.email || '',
                                senha: '',
                                razao_social: emp.razao_social || '',
                              })
                              setShowEmpresaForm(true)
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            style={{ padding: '6px 10px', color: '#991b1b', borderColor: '#fecaca' }}
                            title="Excluir editora"
                            onClick={(e) => { e.stopPropagation(); handleExcluirEmpresa(emp) }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        {/* ABA 2: AUTORES DA EDITORA E LEITORES & ASSINANTES */}
        {(tab === 'autores' || tab === 'leitores') && (() => {
          const isAutoresTab = tab === 'autores'
          const currentList = isAutoresTab ? autoresList : leitoresList
          return (
            <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(320px, 400px) 1fr' }}>
              <section className={styles.card}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                  <button
                    type="button"
                    className={isAutoresTab ? styles.btnPrimary : styles.btnSecondary}
                    style={{ flex: 1, padding: '8px 10px', fontSize: '0.82rem' }}
                    onClick={() => {
                      setTab('autores')
                      setEditingUserId(null)
                      setUserForm({ ...EMPTY_USER, tipo_perfil: 'escritora', id_empresa: permEmpresaId })
                      clearFeedback()
                    }}
                  >
                    Autores da Editora ({autoresList.length})
                  </button>
                  <button
                    type="button"
                    className={!isAutoresTab ? styles.btnPrimary : styles.btnSecondary}
                    style={{ flex: 1, padding: '8px 10px', fontSize: '0.82rem' }}
                    onClick={() => {
                      setTab('leitores')
                      setEditingUserId(null)
                      setUserForm({ ...EMPTY_USER, tipo_perfil: 'leitora', id_empresa: permEmpresaId })
                      clearFeedback()
                    }}
                  >
                    Leitores / Pagantes ({leitoresList.length})
                  </button>
                </div>

                <h2 className={styles.cardTitle}>
                  {editingUserId
                    ? (isAutoresTab ? 'Editar Autor da Editora' : 'Editar Leitor / Assinante')
                    : (isAutoresTab ? 'Novo Autor da Editora' : 'Novo Leitor / Assinante')}
                </h2>
                <p className={styles.cardText} style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  {isAutoresTab
                    ? 'Quem escreve e publica obras vinculadas à editora.'
                    : 'Usuário pagante da plataforma (assinaturas e compras avulsas, sem escrita editorial).'}
                </p>

                <form onSubmit={handleSalvarUsuario} style={{ marginTop: 14 }}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Nome completo</label>
                    <input
                      className={styles.input}
                      maxLength={150}
                      value={userForm.nome}
                      onChange={(e) => setUserForm({ ...userForm, nome: onlyLetters(e.target.value) })}
                      required
                    />
                  </div>
                  {!editingUserId && (
                    <>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>CPF</label>
                        <input
                          className={styles.input}
                          placeholder="000.000.000-00"
                          maxLength={14}
                          value={userForm.cpf}
                          onChange={(e) => setUserForm({ ...userForm, cpf: maskCPF(e.target.value) })}
                          required
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>E-mail</label>
                        <input
                          type="email"
                          className={styles.input}
                          maxLength={180}
                          value={userForm.email}
                          onChange={(e) => setUserForm({ ...userForm, email: e.target.value.trim() })}
                          required
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Senha</label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showUserPassword ? 'text' : 'password'}
                            className={styles.input}
                            style={{ paddingRight: 40 }}
                            minLength={6}
                            value={userForm.senha}
                            onChange={(e) => setUserForm({ ...userForm, senha: e.target.value })}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowUserPassword((p) => !p)}
                            style={{
                              position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                              background: 'transparent', border: 'none', cursor: 'pointer', color: '#5D534A',
                            }}
                          >
                            {showUserPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Telefone</label>
                    <input
                      className={styles.input}
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                      value={userForm.telefone}
                      onChange={(e) => setUserForm({ ...userForm, telefone: maskPhone(e.target.value) })}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Tipo de Conta</label>
                    <select
                      className={styles.select}
                      value={userForm.tipo_perfil}
                      onChange={(e) => setUserForm({ ...userForm, tipo_perfil: e.target.value })}
                    >
                      <option value="escritora">Autor da Editora (Escreve obras)</option>
                      <option value="ambos">Autor &amp; Leitor (Escreve e assina)</option>
                      <option value="leitora">Leitor / Assinante (Usuário pagante)</option>
                    </select>
                  </div>

                  {isAutoresTab && (
                    <>
                      {isGlobalSuperView && (
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Vincular à Base</label>
                          <select
                            className={styles.select}
                            value={userForm.id_empresa}
                            onChange={(e) => setUserForm({ ...userForm, id_empresa: e.target.value, id_departamento: '' })}
                          >
                            <option value="">Sem vínculo específico</option>
                            {empresas.map((emp) => (
                              <option key={emp.id} value={emp.id}>{emp.nome}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Cargo na Editora</label>
                        <select
                          className={styles.select}
                          value={userForm.cargo}
                          onChange={(e) => setUserForm({ ...userForm, cargo: e.target.value })}
                        >
                          <option value="usuario">Autor / Colaborador</option>
                          <option value="admin">Editor / Admin</option>
                          {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                        </select>
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Departamento</label>
                        <select
                          className={styles.select}
                          value={userForm.id_departamento}
                          onChange={(e) => setUserForm({ ...userForm, id_departamento: e.target.value })}
                        >
                          <option value="">Nenhum</option>
                          {depsDaEmpresaSelecionada.map((d) => (
                            <option key={d.id} value={d.id}>{d.nome}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {isSuperAdmin && (
                    <label className={styles.sans} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: '0.9rem' }}>
                      <input
                        type="checkbox"
                        checked={userForm.is_super_admin}
                        onChange={(e) => setUserForm({ ...userForm, is_super_admin: e.target.checked })}
                      />
                      Super Admin Global (acesso total a todas as editoras)
                    </label>
                  )}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className={styles.btnPrimary}>
                      {editingUserId
                        ? (isAutoresTab ? 'Salvar Autor' : 'Salvar Leitor')
                        : (isAutoresTab ? 'Cadastrar Autor' : 'Cadastrar Leitor')}
                    </button>
                    {editingUserId && (
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        onClick={() => {
                          setEditingUserId(null)
                          setUserForm({
                            ...EMPTY_USER,
                            tipo_perfil: isAutoresTab ? 'escritora' : 'leitora',
                            id_empresa: permEmpresaId,
                          })
                        }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>
                  {isAutoresTab
                    ? `Autores da Editora (${autoresList.length})`
                    : `Leitores & Assinantes (${leitoresList.length})`}
                </h2>
                <p className={styles.cardText} style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  {isAutoresTab
                    ? 'Autores vinculados à editora que produzem e enviam manuscritos.'
                    : 'Usuários leitores que assinam planos ou compram obras na plataforma.'}
                </p>
                <div style={{ overflowX: 'auto', marginTop: 12 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'system-ui, sans-serif', fontSize: '0.88rem' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                        <th style={{ padding: 10 }}>{isAutoresTab ? 'Autor' : 'Leitor / Assinante'}</th>
                        <th style={{ padding: 10 }}>{isAutoresTab ? 'Editora / Cargo / Status' : 'Perfil / Acesso'}</th>
                        <th style={{ padding: 10 }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentList.length === 0 ? (
                        <tr>
                          <td colSpan={3} style={{ padding: 18, color: '#5D534A', textAlign: 'center' }}>
                            {isAutoresTab
                              ? 'Nenhum autor cadastrado ainda.'
                              : 'Nenhum leitor ou assinante cadastrado ainda.'}
                          </td>
                        </tr>
                      ) : (
                        currentList.map((u) => (
                          <tr key={u.id} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.12)' }}>
                            <td style={{ padding: 10 }}>
                              <strong>{u.nome}</strong>
                              {Boolean(u.is_super_admin) && (
                                <span className={styles.roleTag} style={{ marginLeft: 6 }}>SUPER ADMIN</span>
                              )}
                              <div style={{ color: '#5D534A', fontSize: '0.82rem' }}>{u.email}</div>
                            </td>
                            <td style={{ padding: 10 }}>
                              {isAutoresTab ? (
                                <div>
                                  <div style={{ marginBottom: 4 }}>
                                    <span
                                      className={styles.roleTag}
                                      style={{
                                        background: u.ativo ? 'rgba(52, 211, 153, 0.16)' : 'rgba(251, 191, 36, 0.16)',
                                        color: u.ativo ? '#6ee7b7' : '#fcd34d',
                                      }}
                                    >
                                      {u.ativo ? 'Autor Aprovado' : 'Aguardando Aprovação'}
                                    </span>
                                  </div>
                                  {u.vinculos?.length > 0 ? (
                                    u.vinculos.map((v, idx) => (
                                      <div key={idx} style={{ marginBottom: 2, fontSize: '0.82rem' }}>
                                        <strong>{v.nome_base}</strong> •{' '}
                                        <span className={styles.roleTag}>{v.cargo}</span>
                                        {v.nome_departamento ? ` • ${v.nome_departamento}` : ''}
                                      </div>
                                    ))
                                  ) : (
                                    <span style={{ color: '#5D534A', fontSize: '0.82rem' }}>Sem editora vinculada</span>
                                  )}
                                </div>
                              ) : (
                                <div>
                                  <span
                                    className={styles.roleTag}
                                    style={{
                                      background: 'rgba(56, 189, 248, 0.16)',
                                      color: '#7dd3fc',
                                    }}
                                  >
                                    Leitor Pagante
                                  </span>
                                  <div style={{ color: '#5D534A', fontSize: '0.8rem', marginTop: 4 }}>
                                    {u.telefone ? `Tel: ${u.telefone}` : 'Acesso ao catálogo e assinaturas'}
                                  </div>
                                </div>
                              )}
                            </td>
                            <td style={{ padding: 10 }}>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className={styles.btnSecondary}
                                  style={{ padding: '6px 10px' }}
                                  onClick={() => handleEditarUsuario(u)}
                                >
                                  <Pencil size={14} />
                                </button>
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    className={styles.btnSecondary}
                                    style={{ padding: '6px 10px', color: '#991b1b', borderColor: '#fecaca' }}
                                    onClick={() => handleExcluirUsuario(u)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )
        })()}

        {/* ABA 3: DEPARTAMENTOS */}
        {tab === 'departamentos' && (
          <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(300px, 380px) 1fr' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                {editingDepId ? 'Editar Departamento' : 'Novo Departamento'}
              </h2>
              <form onSubmit={handleSalvarDep} style={{ marginTop: 14 }}>
                {!editingDepId && isGlobalSuperView && (
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Base / Editora</label>
                    <select
                      className={styles.select}
                      value={depForm.id_empresa}
                      onChange={(e) => setDepForm({ ...depForm, id_empresa: e.target.value })}
                      required
                    >
                      <option value="">Selecione...</option>
                      {empresas.map((emp) => (
                        <option key={emp.id} value={emp.id}>{emp.nome}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nome do Departamento</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Editorial, Curadoria, Revisão"
                    value={depForm.nome}
                    onChange={(e) => setDepForm({ ...depForm, nome: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Descrição</label>
                  <textarea
                    className={styles.textarea}
                    value={depForm.descricao}
                    onChange={(e) => setDepForm({ ...depForm, descricao: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className={styles.btnPrimary}>
                    {editingDepId ? 'Salvar' : 'Criar Departamento'}
                  </button>
                  {editingDepId && (
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => { setEditingDepId(null); setDepForm({ ...EMPTY_DEP, id_empresa: permEmpresaId }) }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Departamentos ({scopedDepartamentos.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                {scopedDepartamentos.length === 0 ? (
                  <p className={styles.cardText}>Nenhum departamento cadastrado ainda.</p>
                ) : (
                  scopedDepartamentos.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        padding: 12, border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 10,
                        background: 'rgba(235, 225, 206, 0.85)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}
                    >
                      <div>
                        <strong>{d.nome}</strong> <span className={styles.roleTag}>{d.nome_base}</span>
                        <div className={styles.cardText}>{d.descricao || 'Sem descrição.'}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          style={{ padding: '6px 10px' }}
                          onClick={() => {
                            setEditingDepId(d.id)
                            setDepForm({ id_empresa: String(d.id_empresa), nome: d.nome, descricao: d.descricao || '' })
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          style={{ padding: '6px 10px', color: '#991b1b', borderColor: '#fecaca' }}
                          onClick={() => handleExcluirDep(d)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {/* ABA 4: CARGOS & PERMISSÕES */}
        {tab === 'permissoes' && (
          <section className={styles.card}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div>
                <h2 className={styles.cardTitle}>Matriz de Cargos & Permissões</h2>
                <p className={styles.cardText}>
                  Gerencie permissões padrão por cargo ou permissões específicas por usuário e departamento.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${permMode === 'cargo' ? styles.tabBtnActive : ''}`}
                  onClick={() => setPermMode('cargo')}
                >
                  Por Cargo
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${permMode === 'usuario' ? styles.tabBtnActive : ''}`}
                  onClick={() => setPermMode('usuario')}
                >
                  Por Usuário & Departamento
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
              {isGlobalSuperView && (
                <select
                  className={styles.select}
                  style={{ width: 'auto', minWidth: 200 }}
                  value={permEmpresaId}
                  onChange={(e) => { setPermEmpresaId(e.target.value); setPermDepId('') }}
                >
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>Base: {emp.nome}</option>
                  ))}
                </select>
              )}

              {permMode === 'usuario' && (
                <>
                  <select
                    className={styles.select}
                    style={{ width: 'auto', minWidth: 220 }}
                    value={permUsuarioId}
                    onChange={(e) => setPermUsuarioId(e.target.value)}
                  >
                    <option value="">Selecione o usuário...</option>
                    {scopedUsuarios.map((u) => (
                      <option key={u.id} value={u.id}>{u.nome} ({u.email})</option>
                    ))}
                  </select>

                  <select
                    className={styles.select}
                    style={{ width: 'auto', minWidth: 220 }}
                    value={permDepId}
                    onChange={(e) => setPermDepId(e.target.value)}
                  >
                    <option value="">Geral na base (todos os depts.)</option>
                    {scopedDepartamentos
                      .filter((d) => String(d.id_empresa) === String(permEmpresaId))
                      .map((d) => (
                        <option key={d.id} value={d.id}>Dept: {d.nome}</option>
                      ))}
                  </select>
                </>
              )}
            </div>

            {permMode === 'cargo' ? (
              permissoes.length === 0 ? (
                <p className={styles.cardText}>Crie ou selecione uma editora para configurar permissões.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'system-ui, sans-serif', fontSize: '0.88rem' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                        <th style={{ padding: 10 }}>Cargo</th>
                        <th style={{ padding: 10 }}>Módulo</th>
                        <th style={{ padding: 10, textAlign: 'center' }}>Ver</th>
                        <th style={{ padding: 10, textAlign: 'center' }}>Criar</th>
                        <th style={{ padding: 10, textAlign: 'center' }}>Editar</th>
                        <th style={{ padding: 10, textAlign: 'center' }}>Excluir</th>
                      </tr>
                    </thead>
                    <tbody>
                      {permissoes.map((p) => (
                        <tr key={`${p.cargo}-${p.modulo}`} style={{ borderBottom: '1px solid #f2ece2' }}>
                          <td style={{ padding: 10 }}><span className={styles.roleTag}>{p.cargo}</span></td>
                          <td style={{ padding: 10, textTransform: 'capitalize', fontWeight: 600 }}>{p.modulo}</td>
                          {['pode_ver', 'pode_criar', 'pode_editar', 'pode_excluir'].map((field) => (
                            <td key={field} style={{ padding: 10, textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={Boolean(p[field])}
                                disabled={p.cargo === 'super_admin' && !isSuperAdmin}
                                onChange={() => handleTogglePerm(p, field)}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : !permUsuarioId ? (
              <p className={styles.cardText}>Selecione um usuário para gerenciar suas permissões.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'system-ui, sans-serif', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                      <th style={{ padding: 10 }}>Módulo</th>
                      <th style={{ padding: 10, textAlign: 'center' }}>Ver</th>
                      <th style={{ padding: 10, textAlign: 'center' }}>Criar</th>
                      <th style={{ padding: 10, textAlign: 'center' }}>Editar</th>
                      <th style={{ padding: 10, textAlign: 'center' }}>Excluir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userPermissoes.map((p) => (
                      <tr key={p.modulo} style={{ borderBottom: '1px solid #f2ece2' }}>
                        <td style={{ padding: 10, textTransform: 'capitalize', fontWeight: 600 }}>{p.modulo}</td>
                        {['pode_ver', 'pode_criar', 'pode_editar', 'pode_excluir'].map((field) => (
                          <td key={field} style={{ padding: 10, textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(p[field])}
                              onChange={() => handleToggleUserPerm(p, field)}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ABA 5: FINANCEIRO */}
        {tab === 'financeiro' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className={styles.grid}>
              <div className={styles.kpiCard} style={{ borderTopColor: '#34d399' }}>
                <div className={styles.kpiTop}>
                  <Coins size={15} style={{ color: '#34d399' }} />
                  <span>Receita Total</span>
                </div>
                <div className={styles.kpiValue}>{formatBRL(totalReceita)}</div>
                <div className={styles.kpiSub}>Assinaturas + vendas avulsas</div>
              </div>
              <div className={styles.kpiCard} style={{ borderTopColor: '#fbbf24' }}>
                <div className={styles.kpiTop}>
                  <Users size={15} style={{ color: '#fbbf24' }} />
                  <span>Assinaturas Ativas</span>
                </div>
                <div className={styles.kpiValue}>{financeiro.assinaturas_ativas}</div>
                <div className={styles.kpiSub}>{formatBRL(financeiro.receita_assinaturas)} recorrentes/mês</div>
              </div>
              <div className={styles.kpiCard} style={{ borderTopColor: '#38bdf8' }}>
                <div className={styles.kpiTop}>
                  <BookOpen size={15} style={{ color: '#38bdf8' }} />
                  <span>Compras Avulsas</span>
                </div>
                <div className={styles.kpiValue}>{financeiro.total_compras}</div>
                <div className={styles.kpiSub}>{formatBRL(financeiro.receita_compras)} em vendas</div>
              </div>
            </div>

            <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Planos de Assinatura ({financeiro.planos.length})</h2>
                {financeiro.planos.length === 0 ? (
                  <p className={styles.cardText}>Nenhum plano de assinatura cadastrado ainda.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                    {financeiro.planos.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          padding: 12,
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: 10,
                          background: 'rgba(235, 225, 206, 0.85)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div>
                          <strong>{p.nome}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#5D534A' }}>
                            {p.nome_base || 'Editora'}
                          </div>
                        </div>
                        <strong style={{ color: '#fcd34d' }}>{formatBRL(p.preco_mensal)}/mês</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Vendas Recentes ({financeiro.compras_recentes.length})</h2>
                {financeiro.compras_recentes.length === 0 ? (
                  <p className={styles.cardText}>Nenhuma compra registrada até o momento.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                    {financeiro.compras_recentes.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          padding: 12,
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: 10,
                          background: 'rgba(235, 225, 206, 0.85)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div>
                          <strong>{c.comprador_nome || 'Leitora'}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#5D534A' }}>
                            {c.nome_base || 'Editora'} • {c.status_pagamento}
                          </div>
                        </div>
                        <strong style={{ color: '#6ee7b7' }}>{formatBRL(c.valor_pago)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
        {/* ABA 6: CALENDÁRIO EDITORIAL */}
        {tab === 'calendario' && (
          <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Agendar Publicação</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!newCalEvent.data || !newCalEvent.titulo.trim()) return
                  setCalendarEvents((prev) => [
                    { id: Date.now(), ...newCalEvent, titulo: newCalEvent.titulo.trim() },
                    ...prev,
                  ])
                  setNewCalEvent({ data: '', titulo: '', tipo: 'Livro' })
                  setMessage('Data adicionada ao calendário editorial!')
                }}
                style={{ marginTop: 14 }}
              >
                <div className={styles.formGroup}>
                  <label className={styles.label}>Data prevista</label>
                  <input
                    type="date"
                    className={styles.input}
                    value={newCalEvent.data}
                    onChange={(e) => setNewCalEvent({ ...newCalEvent, data: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Título da obra / evento</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Lançamento Capítulo V"
                    value={newCalEvent.titulo}
                    onChange={(e) => setNewCalEvent({ ...newCalEvent, titulo: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Formato</label>
                  <select
                    className={styles.select}
                    value={newCalEvent.tipo}
                    onChange={(e) => setNewCalEvent({ ...newCalEvent, tipo: e.target.value })}
                  >
                    <option value="Livro">Livro</option>
                    <option value="Revista">Revista</option>
                    <option value="Carta">Carta</option>
                    <option value="Revisão">Revisão</option>
                  </select>
                </div>
                <button type="submit" className={styles.btnPrimary}>
                  <Plus size={15} /> Adicionar data
                </button>
              </form>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Próximas Datas ({calendarEvents.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                {calendarEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid rgba(148, 163, 184, 0.18)',
                      background: 'rgba(235, 225, 206, 0.85)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div>
                      <strong>{ev.titulo}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#5D534A' }}>
                        {ev.data} • {ev.tipo}
                      </div>
                    </div>
                    <span className={styles.roleTag}>{ev.tipo}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ABA 7: CAIXA DE MENSAGENS */}
        {tab === 'mensagens' && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Caixa de Mensagens</h2>
            <p className={styles.cardText} style={{ marginBottom: 14 }}>
              Converse diretamente com autores e colaboradores da editora.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {chatLog.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: 'rgba(235, 225, 206, 0.85)',
                    border: '1px solid rgba(148, 163, 184, 0.16)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#fcd34d', marginBottom: 4 }}>
                    <strong>{m.autor}</strong>
                    <span>{m.hora}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#1F1915' }}>{m.texto}</div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!chatMessage.trim()) return
                setChatLog((prev) => [
                  ...prev,
                  {
                    id: Date.now(),
                    autor: auth?.user?.nome || 'Editora',
                    texto: chatMessage.trim(),
                    hora: 'Agora',
                  },
                ])
                setChatMessage('')
              }}
              style={{ display: 'flex', gap: 10 }}
            >
              <input
                className={styles.input}
                placeholder="Escreva uma mensagem para os autores..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <button type="submit" className={styles.btnPrimary}>
                <Send size={15} /> Enviar
              </button>
            </form>
          </section>
        )}

        {/* ABA 8: CENTRAL DE SOLICITAÇÕES & CANDIDATURAS */}
        {tab === 'solicitacoes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {isSuperAdmin && (
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>
                  Solicitações de Novas Editoras ({solicitacoesEditoras.length})
                </h2>
                <p className={styles.cardText} style={{ marginBottom: 14 }}>
                  Aprove ou recuse pedidos de criação de novas bases editoriais na plataforma.
                </p>
                {solicitacoesEditoras.length === 0 ? (
                  <p className={styles.cardText}>Nenhuma solicitação de nova editora no momento.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {solicitacoesEditoras.map((s) => (
                      <div
                        key={s.id}
                        style={{
                          padding: 14,
                          borderRadius: 12,
                          background: 'rgba(235, 225, 206, 0.85)',
                          border: '1px solid rgba(120, 96, 70, 0.2)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <div>
                          <strong>{s.nome}</strong>{' '}
                          <span className={styles.roleTag}>{s.status}</span>
                          <div style={{ fontSize: '0.82rem', color: '#5D534A', marginTop: 4 }}>
                            {s.razao_social} • CNPJ: {s.cnpj} • Solicitante: {s.solicitante_nome} ({s.solicitante_email})
                          </div>
                          {s.descricao && (
                            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>{s.descricao}</div>
                          )}
                        </div>
                        {s.status === 'aguardando_avaliacao' && (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className={styles.btnPrimary}
                              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                              onClick={async () => {
                                clearFeedback()
                                try {
                                  const { data } = await axios.patch(`/solicitacoes-editoras/${s.id}/decisao`, {
                                    status: 'aprovada',
                                  })
                                  setMessage(data.message || 'Editora aprovada!')
                                  await loadAll()
                                } catch (err) {
                                  setError(err.response?.data?.error || 'Erro ao aprovar editora.')
                                }
                              }}
                            >
                              Aprovar Base
                            </button>
                            <button
                              type="button"
                              className={styles.btnSecondary}
                              style={{ padding: '7px 14px', fontSize: '0.82rem', color: '#991b1b' }}
                              onClick={async () => {
                                clearFeedback()
                                try {
                                  await axios.patch(`/solicitacoes-editoras/${s.id}/decisao`, {
                                    status: 'recusada',
                                    motivo_recusa: 'Recusada pela administração geral.',
                                  })
                                  setMessage('Solicitação recusada.')
                                  await loadAll()
                                } catch (err) {
                                  setError(err.response?.data?.error || 'Erro ao recusar.')
                                }
                              }}
                            >
                              Recusar
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                Candidaturas de Escritoras ({candidaturas.length})
              </h2>
              <p className={styles.cardText} style={{ marginBottom: 14 }}>
                {activeBaseId
                  ? 'Analise portfólios, textos de amostra, conduza entrevistas e aprove novas escritoras para sua base.'
                  : 'Selecione uma base específica no topo para avaliar candidaturas de escritoras.'}
              </p>

              {!activeBaseId ? null : candidaturas.length === 0 ? (
                <p className={styles.cardText}>Nenhuma candidatura recebida ainda.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {candidaturas.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        background: 'rgba(235, 225, 206, 0.85)',
                        border: '1px solid rgba(120, 96, 70, 0.2)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div>
                          <strong>{c.pseudonimo}</strong> ({c.candidato_nome} • {c.candidato_email})
                          <div style={{ fontSize: '0.8rem', color: '#5D534A', marginTop: 2 }}>
                            {c.generos || 'Gênero livre'} • {c.tipo_escrita || 'Geral'} • Disponibilidade: {c.disponibilidade || 'Não informada'}
                          </div>
                        </div>

                        <select
                          className={styles.select}
                          style={{ width: 'auto', minWidth: 190 }}
                          value={c.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value
                            clearFeedback()
                            try {
                              const { data } = await axios.patch(
                                `/candidaturas/${c.id}/status`,
                                { status: nextStatus },
                                { headers: { 'x-empresa-id': activeBaseId } }
                              )
                              setMessage(data.message || 'Status atualizado!')
                              await loadAll()
                            } catch (err) {
                              setError(err.response?.data?.error || 'Erro ao atualizar candidatura.')
                            }
                          }}
                        >
                          <option value="aguardando_avaliacao">Aguardando avaliação</option>
                          <option value="em_analise">Em análise</option>
                          <option value="entrevista_contato">Entrevista / Contato</option>
                          <option value="aprovada">Aprovada (Vincular)</option>
                          <option value="recusada">Recusada</option>
                        </select>
                      </div>

                      <div style={{ fontSize: '0.86rem' }}>
                        <strong>Apresentação:</strong> {c.apresentacao}
                      </div>
                      {c.experiencia && (
                        <div style={{ fontSize: '0.84rem', color: '#5D534A' }}>
                          <strong>Experiência:</strong> {c.experiencia}
                        </div>
                      )}
                      {c.portfolio_url && (
                        <div style={{ fontSize: '0.82rem' }}>
                          <strong>Portfólio:</strong>{' '}
                          <a href={c.portfolio_url} target="_blank" rel="noopener noreferrer" style={{ color: '#9E4B28' }}>
                            {c.portfolio_url}
                          </a>
                        </div>
                      )}
                      {c.texto_amostra && (
                        <div
                          style={{
                            padding: 10,
                            borderRadius: 8,
                            background: 'rgba(255, 253, 249, 0.7)',
                            border: '1px solid rgba(120, 96, 70, 0.16)',
                            fontSize: '0.83rem',
                            whiteSpace: 'pre-wrap',
                            maxHeight: 160,
                            overflowY: 'auto',
                          }}
                        >
                          {c.texto_amostra}
                        </div>
                      )}

                      <div>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={async () => {
                            if (candMsgTarget === c.id) {
                              setCandMsgTarget(null)
                              return
                            }
                            setCandMsgTarget(c.id)
                            try {
                              const { data } = await axios.get(`/candidaturas/${c.id}/mensagens`, {
                                headers: { 'x-empresa-id': activeBaseId },
                              })
                              setCandMsgs(data || [])
                            } catch (_) {
                              setCandMsgs([])
                            }
                          }}
                        >
                          <MessageSquare size={13} /> Entrevista / Mensagens
                        </button>
                      </div>

                      {candMsgTarget === c.id && (
                        <div style={{ paddingTop: 10, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                            {candMsgs.length === 0 ? (
                              <span style={{ fontSize: '0.8rem', color: '#5D534A' }}>
                                Inicie o contato para entrevista abaixo.
                              </span>
                            ) : (
                              candMsgs.map((m) => (
                                <div key={m.id} style={{ fontSize: '0.83rem' }}>
                                  <strong>{m.remetente_nome}:</strong> {m.mensagem}
                                </div>
                              ))
                            )}
                          </div>
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault()
                              if (!candMsgText.trim()) return
                              try {
                                await axios.post(
                                  `/candidaturas/${c.id}/mensagens`,
                                  { mensagem: candMsgText.trim() },
                                  { headers: { 'x-empresa-id': activeBaseId } }
                                )
                                setCandMsgText('')
                                const { data } = await axios.get(`/candidaturas/${c.id}/mensagens`, {
                                  headers: { 'x-empresa-id': activeBaseId },
                                })
                                setCandMsgs(data || [])
                              } catch (err) {
                                setError(err.response?.data?.error || 'Erro ao enviar mensagem.')
                              }
                            }}
                            style={{ display: 'flex', gap: 8 }}
                          >
                            <input
                              className={styles.input}
                              placeholder="Enviar mensagem para entrevista ou confirmar disponibilidade..."
                              value={candMsgText}
                              onChange={(e) => setCandMsgText(e.target.value)}
                            />
                            <button type="submit" className={styles.btnPrimary} style={{ padding: '8px 14px' }}>
                              Enviar
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ABA 9: BIBLIOTECA DA EDITORA / BASE */}
        {tab === 'biblioteca' && (
          <section className={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div>
                <h2 className={styles.cardTitle} style={{ margin: 0 }}>
                  {isGlobalSuperView
                    ? 'Biblioteca da Editora'
                    : `Livros & Textos — ${activeBaseObj?.nome || 'Minha Base'}`}
                </h2>
                <p className={styles.cardText}>
                  {activeBaseId
                    ? `${publicacoes.length} publicações encontradas nesta base (${resumo.total_edicoes || 0} edições e ${resumo.total_textos || 0} textos).`
                    : 'Selecione uma base abaixo para acompanhar as obras, livros e projetos das escritoras.'}
                </p>
              </div>
              <Link href="/explorar" className={styles.btnPrimary}>
                Abrir catálogo completo →
              </Link>
            </div>

            {!activeBaseId && isSuperAdmin ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {empresas.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    className={styles.btnSecondary}
                    onClick={() => handleEntrarNaBase(emp)}
                  >
                    <Building2 size={14} /> Ver obras de {emp.nome}
                  </button>
                ))}
              </div>
            ) : loadingPubs ? (
              <p className={styles.cardText}>Carregando publicações da base...</p>
            ) : publicacoes.length === 0 ? (
              <p className={styles.cardText}>Nenhuma publicação cadastrada nesta base ainda.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {publicacoes.map((pub) => (
                  <div
                    key={pub.id}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid rgba(148, 163, 184, 0.2)',
                      background: 'rgba(235, 225, 206, 0.85)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className={styles.roleTag}>{pub.tipo}</span>
                      <span style={{ fontSize: '0.75rem', color: '#5D534A' }}>
                        {pub.idioma_principal || 'pt-BR'}
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.98rem' }}>{pub.nome}</strong>
                    <div style={{ fontSize: '0.82rem', color: '#5D534A' }}>
                      Escritora: {pub.criador_nome}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Link href={`/publicacoes/${pub.id}`} className={styles.btnSecondary} style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                        Abrir obra →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ABA 10: RELATÓRIOS */}
        {tab === 'relatorios' && (
          <div className={styles.grid}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Desempenho Editorial</h2>
              <p className={styles.cardText}>
                {resumo.total_paginas || 0} páginas escritas em {resumo.total_textos || 0} textos, distribuídos em {resumo.total_edicoes || 0} edições.
              </p>
            </section>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Engajamento de Leitores</h2>
              <p className={styles.cardText}>
                {resumo.total_assinantes || 0} assinantes ativos e {resumo.total_usuarios || 0} usuários cadastrados na rede.
              </p>
            </section>
          </div>
        )}

        {/* ABA 11: NOTIFICAÇÕES */}
        {tab === 'notificacoes' && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Notificações</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {pendingWriters.length > 0 ? (
                pendingWriters.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'rgba(217, 119, 6, 0.12)',
                      border: '1px solid rgba(251, 191, 36, 0.28)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Bell size={16} style={{ color: '#fcd34d' }} />
                    <span style={{ fontSize: '0.88rem' }}>
                      <strong>{w.nome}</strong> enviou solicitação de escritora para verificação.
                    </span>
                  </div>
                ))
              ) : (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'rgba(235, 225, 206, 0.85)',
                    border: '1px solid rgba(148, 163, 184, 0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <CheckCircle2 size={16} style={{ color: '#34d399' }} />
                  <span style={{ fontSize: '0.88rem', color: '#5D534A' }}>
                    Nenhuma pendência no momento. Tudo em dia!
                  </span>
                </div>
              )}
            </div>
          </section>
        )}

          </main>
        </div>
      </div>
    </div>
  )
}
