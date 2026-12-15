import { useState, useRef } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Eye, EyeOff, BookOpen, Feather, Upload, ArrowRight, ArrowLeft, FileText, X } from 'lucide-react'
import LandingBackdrop from '../components/LandingBackdrop'
import AuthBookshelf from '../components/AuthBookshelf'
import styles from '../styles/landing.module.css'

const GENRE_OPTIONS = [
  'Fantasia',
  'Romance',
  'Ficção',
  'Ficção Científica',
  'Distopia',
  'Suspense',
  'Terror',
  'Drama',
  'Crônicas',
  'Poesia',
  'Ensaios',
  'Biografia',
]

const WRITING_TYPE_OPTIONS = [
  'Livros',
  'Contos',
  'Crônicas',
  'Revistas',
  'Cartas',
  'Ensaios',
  'Poesia',
  'Artigos',
  'Roteiros',
]

function SearchableCombo({ name, value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false)
  const query = value.trim().toLowerCase()
  const filtered = query
    ? options.filter((opt) => opt.toLowerCase().includes(query))
    : options

  return (
    <div className={styles.comboWrap}>
      <input
        className={styles.authInput}
        name={name}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => {
          onChange(name, e.target.value)
          setOpen(true)
        }}
        required
      />
      {open && filtered.length > 0 && (
        <div className={styles.comboList} role="listbox">
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`${styles.comboOption} ${
                opt.toLowerCase() === query ? styles.comboOptionActive : ''
              }`}
              onMouseDown={(e) => {
                e.preventDefault()
                onChange(name, opt)
                setOpen(false)
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function getPasswordStrength(password) {
  if (!password) return null
  let score = 0
  if (password.length >= 6) score++
  if (password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++
  else if (password.length >= 10 && (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password))) score++

  if (score <= 1) return { level: 1, label: 'Senha fraca', tone: 'weak' }
  if (score === 2) return { level: 2, label: 'Senha média', tone: 'medium' }
  return { level: 3, label: 'Senha forte', tone: 'strong' }
}

export default function CriarContaPage({ auth }) {
  const router = useRouter()
  const fileInputRef = useRef(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [dragOverFile, setDragOverFile] = useState(false)

  const [form, setForm] = useState({
    nome: '',
    username: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    tipo_perfil: 'leitora',
    idioma_preferido: 'pt-BR',
    pseudonimo: '',
    genero_escreve: '',
    tipo_escrita: '',
  })

  const passwordStrength = getPasswordStrength(form.senha)

  const handleChange = (e) => {
    const { name, value } = e.target
    let formatted = value

    if (name === 'username') {
      const cleaned = value.replace(/^@+/, '').toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30)
      formatted = cleaned ? `@${cleaned}` : ''
    } else if (name === 'nome') {
      formatted = value.slice(0, 120)
    } else if (name === 'email') {
      formatted = value.trim().slice(0, 180)
    } else if (name === 'senha' || name === 'confirmarSenha') {
      formatted = value.slice(0, 100)
    } else if (name === 'pseudonimo') {
      formatted = value.slice(0, 120)
    }

    setForm((prev) => ({ ...prev, [name]: formatted }))
  }

  const handleFileSelect = (file) => {
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['pdf', 'doc', 'docx', 'txt', 'md'].includes(ext)) {
      setError('Formato inválido. Envie um arquivo PDF, DOC, TXT ou MD.')
      return
    }
    setError('')
    setSelectedFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.nome.trim().length < 2) {
      setError('Informe seu nome (mínimo 2 caracteres).')
      return
    }
    const rawUser = form.username.replace(/^@+/, '')
    if (!/^[a-z0-9._]{3,30}$/.test(rawUser)) {
      setError('Usuário inválido. Use de 3 a 30 caracteres (letras, números, . ou _).')
      return
    }
    if (form.senha.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (form.senha !== form.confirmarSenha) {
      setError('As senhas não coincidem.')
      return
    }
    if (form.tipo_perfil === 'escritora') {
      if (form.pseudonimo.trim().length < 2) {
        setError('Informe seu pseudônimo para verificação.')
        return
      }
      if (!form.genero_escreve.trim()) {
        setError('Informe o gênero que você escreve.')
        return
      }
      if (!form.tipo_escrita.trim()) {
        setError('Informe o tipo de escrita.')
        return
      }
      if (!selectedFile) {
        setError('Anexe um trabalho para verificação de escritora.')
        return
      }
    }

    setLoading(true)

    try {
      const payload = new FormData()
      payload.append('nome', form.nome.trim())
      payload.append('username', form.username)
      payload.append('email', form.email)
      payload.append('senha', form.senha)
      payload.append('tipo_perfil', form.tipo_perfil)
      payload.append('idioma_preferido', form.idioma_preferido)

      if (form.tipo_perfil === 'escritora') {
        payload.append('pseudonimo', form.pseudonimo.trim())
        payload.append('genero_escreve', form.genero_escreve.trim())
        payload.append('tipo_escrita', form.tipo_escrita.trim())
        if (selectedFile) {
          payload.append('arquivo', selectedFile)
        }
      }

      await axios.post('/auth/register', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          'pendingLoginPrefill',
          JSON.stringify({
            email: form.email,
            senha: form.senha,
            tipo_perfil: form.tipo_perfil,
          })
        )
      }
      router.push('/login?created=1')
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao processar solicitação.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <LandingBackdrop>
      <Head>
        <title>Criar conta — HubLiterary</title>
      </Head>

      <Link href="/" className={styles.authBackBtn} aria-label="Voltar para a página inicial" title="Voltar">
        <ArrowLeft size={18} />
      </Link>

      <div className={styles.authWrapper}>
        <AuthBookshelf />
        <div className={`${styles.authCard} ${styles.authCardWide}`}>
          <h1 className={styles.authTitle}>Criar conta</h1>
          <p className={styles.authSubtitle}>
            Cadastre-se para descobrir histórias, montar sua estante e participar da comunidade.
          </p>

          {error && <div className={styles.authAlertError}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.authGrid3}>
              <div className={styles.authFormGroup}>
                <label className={styles.authLabel}>Nome</label>
                <input
                  className={styles.authInput}
                  name="nome"
                  placeholder="Seu nome"
                  maxLength={120}
                  value={form.nome}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.authFormGroup}>
                <label className={styles.authLabel}>Usuário</label>
                <input
                  className={styles.authInput}
                  name="username"
                  placeholder="@seu.arroba"
                  maxLength={31}
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.authFormGroup}>
                <label className={styles.authLabel}>E-mail</label>
                <input
                  type="email"
                  className={styles.authInput}
                  name="email"
                  placeholder="voce@exemplo.com"
                  maxLength={180}
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.authFormGrid}>
              <div className={styles.authFormGroup}>
                <label className={styles.authLabel}>Senha</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={styles.authInput}
                    style={{ paddingRight: 40 }}
                    name="senha"
                    placeholder="Mín. 6 caracteres"
                    minLength={6}
                    maxLength={100}
                    value={form.senha}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
                    className={styles.authEyeBtn}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordStrength && (
                  <div className={styles.strengthWrap}>
                    <div className={styles.strengthTrack}>
                      <span
                        className={`${styles.strengthFill} ${
                          styles[`strength_${passwordStrength.tone}`]
                        }`}
                        style={{
                          width:
                            passwordStrength.level === 1
                              ? '33%'
                              : passwordStrength.level === 2
                                ? '66%'
                                : '100%',
                        }}
                      />
                    </div>
                    <span
                      className={`${styles.strengthLabel} ${
                        styles[`strengthText_${passwordStrength.tone}`]
                      }`}
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
              </div>

              <div className={styles.authFormGroup}>
                <label className={styles.authLabel}>Confirmar senha</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={styles.authInput}
                    style={{ paddingRight: 40 }}
                    name="confirmarSenha"
                    placeholder="Repita a senha"
                    minLength={6}
                    maxLength={100}
                    value={form.confirmarSenha}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Ocultar senha' : 'Visualizar senha'}
                    className={styles.authEyeBtn}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {form.confirmarSenha.length > 0 && (
                  <span
                    className={`${styles.strengthLabel} ${
                      form.senha === form.confirmarSenha
                        ? styles.strengthText_strong
                        : styles.strengthText_weak
                    }`}
                    style={{ display: 'block', marginTop: 6 }}
                  >
                    {form.senha === form.confirmarSenha
                      ? 'As senhas coincidem'
                      : 'As senhas não coincidem'}
                  </span>
                )}
              </div>
            </div>

            {form.tipo_perfil === 'escritora' && (
              <div className={styles.writerVerificationBox}>
                <div className={styles.writerVerificationHeader}>
                  <span className={styles.writerVerificationTitle}>Verificação de Escritora</span>
                  <span className={styles.writerVerificationNote}>Retorno enviado por e-mail</span>
                </div>

                <div className={styles.authGrid3}>
                  <div className={styles.authFormGroup}>
                    <label className={styles.authLabel}>Pseudônimo</label>
                    <input
                      className={styles.authInput}
                      name="pseudonimo"
                      placeholder="Seu nome artístico"
                      maxLength={120}
                      value={form.pseudonimo}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className={styles.authFormGroup}>
                    <label className={styles.authLabel}>Gênero que escreve</label>
                    <SearchableCombo
                      name="genero_escreve"
                      value={form.genero_escreve}
                      onChange={(field, val) =>
                        setForm((prev) => ({ ...prev, [field]: val.slice(0, 60) }))
                      }
                      options={GENRE_OPTIONS}
                      placeholder="Digite ou escolha..."
                    />
                  </div>

                  <div className={styles.authFormGroup}>
                    <label className={styles.authLabel}>Tipo de escrita</label>
                    <SearchableCombo
                      name="tipo_escrita"
                      value={form.tipo_escrita}
                      onChange={(field, val) =>
                        setForm((prev) => ({ ...prev, [field]: val.slice(0, 60) }))
                      }
                      options={WRITING_TYPE_OPTIONS}
                      placeholder="Digite ou escolha..."
                    />
                  </div>
                </div>

                <div
                  className={`${styles.writerUploadZone} ${
                    dragOverFile ? styles.writerUploadZoneOver : ''
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragOverFile(true)
                  }}
                  onDragLeave={() => setDragOverFile(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragOverFile(false)
                    handleFileSelect(e.dataTransfer.files?.[0])
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.md"
                    style={{ display: 'none' }}
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />
                  <span className={styles.writerUploadIcon}>
                    {selectedFile ? <FileText size={18} /> : <Upload size={18} />}
                  </span>
                  <div className={styles.writerUploadText}>
                    <strong>
                      {selectedFile ? selectedFile.name : 'Anexar trabalho para verificação'}
                    </strong>
                    <span>
                      {selectedFile
                        ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
                        : 'Arraste ou clique · PDF, DOC, TXT ou MD'}
                    </span>
                  </div>
                  {selectedFile ? (
                    <button
                      type="button"
                      className={styles.writerUploadBtn}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedFile(null)
                      }}
                      aria-label="Remover arquivo"
                    >
                      <X size={14} />
                      Remover
                    </button>
                  ) : (
                    <span className={styles.writerUploadBtn}>Escolher</span>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              className={styles.btnPrimary}
              style={{ width: '100%', marginTop: 14 }}
              disabled={loading}
            >
              {loading ? 'Aguarde...' : 'Criar conta'}
            </button>
          </form>

          <p className={styles.authFooter}>
            Já tem uma conta?{' '}
            <Link href="/login" className={styles.authFooterLink}>
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </LandingBackdrop>
  )
}
