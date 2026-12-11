import { useEffect, useState, useCallback } from 'react'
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
} from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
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

  const [tab, setTab] = useState('empresas')
  const [resumo, setResumo] = useState({
    total_empresas: 0,
    total_usuarios: 0,
    total_departamentos: 0,
    total_publicacoes: 0,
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

  const [userForm, setUserForm] = useState(EMPTY_USER)
  const [editingUserId, setEditingUserId] = useState(null)
  const [showUserPassword, setShowUserPassword] = useState(false)

  const [depForm, setDepForm] = useState(EMPTY_DEP)
  const [editingDepId, setEditingDepId] = useState(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadAll = useCallback(async () => {
    try {
      const [resumoRes, empRes, usersRes, depRes] = await Promise.all([
        axios.get('/admin/resumo'),
        axios.get('/empresas'),
        axios.get('/admin/usuarios'),
        axios.get('/admin/departamentos'),
      ])
      setResumo(resumoRes.data || {})
      const empList = empRes.data || []
      setEmpresas(empList)
      setUsuarios(usersRes.data || [])
      setDepartamentos(depRes.data || [])

      const defaultEmpId =
        auth?.selectedBase?.id_empresa || (empList[0] ? String(empList[0].id) : '')
      setPermEmpresaId((prev) => prev || String(defaultEmpId))
      setPermUsuarioId((prev) => prev || ((usersRes.data || [])[0] ? String(usersRes.data[0].id) : ''))
      setUserForm((prev) => ({ ...prev, id_empresa: prev.id_empresa || String(defaultEmpId) }))
      setDepForm((prev) => ({ ...prev, id_empresa: prev.id_empresa || String(defaultEmpId) }))
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao carregar Painel de Admin.')
    }
  }, [auth?.selectedBase?.id_empresa])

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
    router.push('/explorar')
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
      setUserForm({ ...EMPTY_USER, id_empresa: permEmpresaId })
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

  const depsDaEmpresaSelecionada = departamentos.filter(
    (d) => !userForm.id_empresa || String(d.id_empresa) === String(userForm.id_empresa)
  )

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <main className={styles.container} style={{ paddingBottom: 64 }}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Portal Administrativo Unificado</div>
            <h1 style={{ fontSize: '2.1rem', margin: 0 }}>Painel de Admin</h1>
            <p className={styles.cardText} style={{ marginTop: 4 }}>
              Gerencie empresas/bases, usuários, departamentos, cargos e permissões em um único lugar.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className={styles.grid} style={{ marginBottom: 24 }}>
          <div className={styles.card}>
            <div className={styles.sans} style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600 }}>
              EMPRESAS / BASES
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: 4 }}>{resumo.total_empresas}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.sans} style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600 }}>
              USUÁRIOS
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: 4 }}>{resumo.total_usuarios}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.sans} style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600 }}>
              DEPARTAMENTOS
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: 4 }}>{resumo.total_departamentos}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.sans} style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600 }}>
              PUBLICAÇÕES
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: 4 }}>{resumo.total_publicacoes}</div>
          </div>
        </div>

        {/* Abas do Portal */}
        <div className={styles.tabsBar}>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === 'empresas' ? styles.tabBtnActive : ''}`}
            onClick={() => { setTab('empresas'); clearFeedback() }}
          >
            <Building2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Empresas / Bases
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === 'usuarios' ? styles.tabBtnActive : ''}`}
            onClick={() => { setTab('usuarios'); clearFeedback() }}
          >
            <Users size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Usuários & Vínculos
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === 'departamentos' ? styles.tabBtnActive : ''}`}
            onClick={() => { setTab('departamentos'); clearFeedback() }}
          >
            <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Departamentos
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === 'permissoes' ? styles.tabBtnActive : ''}`}
            onClick={() => { setTab('permissoes'); clearFeedback() }}
          >
            <ShieldCheck size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Cargos & Permissões
          </button>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {message && <div className={styles.alertSuccess}>{message}</div>}

        {/* ABA 1: EMPRESAS / BASES */}
        {tab === 'empresas' && (
          <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
            {isSuperAdmin && (
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>
                  {editingEmpresaId ? 'Editar Empresa / Base' : 'Nova Empresa / Base'}
                </h2>
                <form onSubmit={handleSalvarEmpresa} style={{ marginTop: 14 }}>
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
                          background: 'transparent', border: 'none', cursor: 'pointer', color: '#57534e',
                        }}
                      >
                        {showBasePassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className={styles.btnPrimary}>
                      <Plus size={15} />
                      {editingEmpresaId ? 'Salvar Alterações' : 'Criar Base'}
                    </button>
                    {editingEmpresaId && (
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        onClick={() => { setEditingEmpresaId(null); setEmpresaForm(EMPTY_EMPRESA) }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>
            )}

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Bases Cadastradas ({empresas.length})</h2>
              <p className={styles.cardText} style={{ marginBottom: 12 }}>
                Clique em qualquer base para entrar diretamente nela.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {empresas.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => handleEntrarNaBase(emp)}
                    style={{
                      padding: 12, border: '1px solid #e7e0d6', borderRadius: 8,
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      gap: 12, cursor: 'pointer',
                    }}
                  >
                    <div>
                      <strong>{emp.nome}</strong>
                      <div className={styles.sans} style={{ fontSize: '0.84rem', color: '#57534e' }}>
                        {emp.razao_social} • CNPJ: {emp.cnpj}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        style={{ padding: '6px 10px' }}
                        title="Entrar na base"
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
                            title="Editar base"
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
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            style={{ padding: '6px 10px', color: '#991b1b', borderColor: '#fecaca' }}
                            title="Excluir base"
                            onClick={(e) => { e.stopPropagation(); handleExcluirEmpresa(emp) }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ABA 2: USUÁRIOS & VÍNCULOS */}
        {tab === 'usuarios' && (
          <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(320px, 400px) 1fr' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                {editingUserId ? 'Editar Usuário' : 'Novo Usuário'}
              </h2>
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
                            background: 'transparent', border: 'none', cursor: 'pointer', color: '#57534e',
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
                  <label className={styles.label}>Perfil</label>
                  <select
                    className={styles.select}
                    value={userForm.tipo_perfil}
                    onChange={(e) => setUserForm({ ...userForm, tipo_perfil: e.target.value })}
                  >
                    <option value="leitora">Leitora</option>
                    <option value="escritora">Escritora</option>
                    <option value="ambos">Leitora e Escritora</option>
                  </select>
                </div>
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
                <div className={styles.formGroup}>
                  <label className={styles.label}>Cargo na Base</label>
                  <select
                    className={styles.select}
                    value={userForm.cargo}
                    onChange={(e) => setUserForm({ ...userForm, cargo: e.target.value })}
                  >
                    <option value="usuario">usuario</option>
                    <option value="admin">admin</option>
                    {isSuperAdmin && <option value="super_admin">super_admin</option>}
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
                {isSuperAdmin && (
                  <label className={styles.sans} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={userForm.is_super_admin}
                      onChange={(e) => setUserForm({ ...userForm, is_super_admin: e.target.checked })}
                    />
                    Super Admin Global (acesso total a todas as bases)
                  </label>
                )}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className={styles.btnPrimary}>
                    {editingUserId ? 'Salvar Usuário' : 'Criar Usuário'}
                  </button>
                  {editingUserId && (
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => { setEditingUserId(null); setUserForm({ ...EMPTY_USER, id_empresa: permEmpresaId }) }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Usuários ({usuarios.length})</h2>
              <div style={{ overflowX: 'auto', marginTop: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'system-ui, sans-serif', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e7e0d6' }}>
                      <th style={{ padding: 10 }}>Usuário</th>
                      <th style={{ padding: 10 }}>Bases / Cargos / Departamentos</th>
                      <th style={{ padding: 10 }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f2ece2' }}>
                        <td style={{ padding: 10 }}>
                          <strong>{u.nome}</strong>
                          {Boolean(u.is_super_admin) && (
                            <span className={styles.roleTag} style={{ marginLeft: 6 }}>SUPER ADMIN</span>
                          )}
                          <div style={{ color: '#57534e', fontSize: '0.82rem' }}>{u.email}</div>
                        </td>
                        <td style={{ padding: 10 }}>
                          {u.vinculos?.length > 0 ? (
                            u.vinculos.map((v, idx) => (
                              <div key={idx} style={{ marginBottom: 4 }}>
                                <strong>{v.nome_base}</strong> •{' '}
                                <span className={styles.roleTag}>{v.cargo}</span>
                                {v.nome_departamento ? ` • ${v.nome_departamento}` : ''}
                              </div>
                            ))
                          ) : (
                            <span style={{ color: '#78716c' }}>Sem vínculo</span>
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
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ABA 3: DEPARTAMENTOS */}
        {tab === 'departamentos' && (
          <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(300px, 380px) 1fr' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                {editingDepId ? 'Editar Departamento' : 'Novo Departamento'}
              </h2>
              <form onSubmit={handleSalvarDep} style={{ marginTop: 14 }}>
                {!editingDepId && (
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Base / Empresa</label>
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
              <h2 className={styles.cardTitle}>Departamentos ({departamentos.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                {departamentos.length === 0 ? (
                  <p className={styles.cardText}>Nenhum departamento cadastrado ainda.</p>
                ) : (
                  departamentos.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        padding: 12, border: '1px solid #e7e0d6', borderRadius: 8,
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

              {permMode === 'usuario' && (
                <>
                  <select
                    className={styles.select}
                    style={{ width: 'auto', minWidth: 220 }}
                    value={permUsuarioId}
                    onChange={(e) => setPermUsuarioId(e.target.value)}
                  >
                    <option value="">Selecione o usuário...</option>
                    {usuarios.map((u) => (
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
                    {departamentos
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
                <p className={styles.cardText}>Crie ou selecione uma base para configurar permissões.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'system-ui, sans-serif', fontSize: '0.88rem' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid #e7e0d6' }}>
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
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e7e0d6' }}>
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
      </main>
    </div>
  )
}
