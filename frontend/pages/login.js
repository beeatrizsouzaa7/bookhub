import { useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Eye, EyeOff } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import { onlyLetters, onlyDigits, maskCPF, isValidCPF, maskPhone } from '../utils/masks'
import styles from '../styles/hub.module.css'

export default function LoginPage({ auth }) {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    telefone: '',
    cpf: '',
    tipo_perfil: 'leitora',
    idioma_preferido: 'pt-BR',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    let formatted = value

    if (name === 'nome') {
      formatted = onlyLetters(value).slice(0, 150)
    } else if (name === 'cpf') {
      formatted = maskCPF(value)
    } else if (name === 'telefone') {
      formatted = maskPhone(value)
    } else if (name === 'email') {
      formatted = value.trim().slice(0, 180)
    } else if (name === 'senha') {
      formatted = value.slice(0, 100)
    }

    setForm((prev) => ({ ...prev, [name]: formatted }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (mode === 'register') {
      if (form.nome.trim().length < 3) {
        setError('Informe um nome válido (mínimo 3 letras).')
        return
      }
      if (!isValidCPF(form.cpf)) {
        setError('CPF inválido. Digite os 11 números de um CPF válido.')
        return
      }
      const phoneDigits = onlyDigits(form.telefone)
      if (form.telefone && (phoneDigits.length < 10 || phoneDigits.length > 11)) {
        setError('Telefone inválido. Informe DDD + número (10 ou 11 dígitos).')
        return
      }
      if (form.senha.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.')
        return
      }
    }

    setLoading(true)

    try {
      if (mode === 'login') {
        const { data } = await axios.post('/auth/login', {
          email: form.email,
          senha: form.senha,
        })
        auth.saveSession(data)
        router.push('/selecionar-base')
      } else {
        await axios.post('/auth/register', {
          nome: form.nome.trim(),
          email: form.email,
          senha: form.senha,
          telefone: form.telefone || null,
          cpf: form.cpf,
          tipo_perfil: form.tipo_perfil,
          idioma_preferido: form.idioma_preferido,
        })
        setSuccess('Cadastro realizado! Faça login para acessar suas bases.')
        setMode('login')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao processar solicitação.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <div className={styles.authWrapper}>
        <div className={styles.authCard}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError('')
              }}
              className={`${styles.tabBtn} ${mode === 'login' ? styles.tabBtnActive : ''}`}
              style={{ flex: 1 }}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setError('')
              }}
              className={`${styles.tabBtn} ${mode === 'register' ? styles.tabBtnActive : ''}`}
              style={{ flex: 1 }}
            >
              Criar conta
            </button>
          </div>

          <h1 style={{ fontSize: '1.6rem', margin: '0 0 6px' }}>
            {mode === 'login' ? 'Acesse sua base' : 'Cadastro HubLiterary'}
          </h1>
          <p className={styles.cardText} style={{ marginBottom: 20 }}>
            {mode === 'login'
              ? 'Entre para visualizar as bases vinculadas ao seu usuário.'
              : 'Crie seu perfil de leitora ou escritora na plataforma.'}
          </p>

          {error && <div className={styles.alertError}>{error}</div>}
          {success && <div className={styles.alertSuccess}>{success}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nome completo</label>
                  <input
                    className={styles.input}
                    name="nome"
                    placeholder="Somente letras"
                    maxLength={150}
                    value={form.nome}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>CPF</label>
                  <input
                    className={styles.input}
                    name="cpf"
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    maxLength={14}
                    value={form.cpf}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Telefone</label>
                  <input
                    className={styles.input}
                    name="telefone"
                    inputMode="numeric"
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    value={form.telefone}
                    onChange={handleChange}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Perfil</label>
                  <select
                    className={styles.select}
                    name="tipo_perfil"
                    value={form.tipo_perfil}
                    onChange={handleChange}
                  >
                    <option value="leitora">Leitora</option>
                    <option value="escritora">Escritora</option>
                    <option value="ambos">Leitora e Escritora</option>
                  </select>
                </div>
              </>
            )}

            <div className={styles.formGroup}>
              <label className={styles.label}>E-mail</label>
              <input
                type="email"
                className={styles.input}
                name="email"
                placeholder="nome@exemplo.com"
                maxLength={180}
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Senha</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={styles.input}
                  style={{ paddingRight: 40 }}
                  name="senha"
                  placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : 'Sua senha'}
                  minLength={mode === 'register' ? 6 : undefined}
                  maxLength={100}
                  value={form.senha}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#57534e',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={styles.btnPrimary}
              style={{ width: '100%', marginTop: 6 }}
              disabled={loading}
            >
              {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Cadastrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
