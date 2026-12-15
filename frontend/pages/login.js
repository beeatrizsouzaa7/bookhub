import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Eye, EyeOff, CheckCircle2, AlertCircle, X, ArrowLeft } from 'lucide-react'
import LandingBackdrop from '../components/LandingBackdrop'
import AuthBookshelf from '../components/AuthBookshelf'
import styles from '../styles/landing.module.css'

export default function LoginPage({ auth }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    email: '',
    senha: '',
  })

  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (router.query.created === '1') {
      let msg = 'Cadastro realizado! Faça login para acessar o HubLiterary.'
      if (typeof window !== 'undefined') {
        const raw = sessionStorage.getItem('pendingLoginPrefill')
        if (raw) {
          try {
            const parsed = JSON.parse(raw)
            setForm((prev) => ({
              ...prev,
              email: parsed.email || prev.email,
              senha: parsed.senha || prev.senha,
            }))
            if (parsed.tipo_perfil === 'escritora') {
              msg = 'Cadastro de escritora enviado para verificação! Seus dados já estão preenchidos abaixo.'
            } else {
              msg = 'Cadastro realizado! Seu e-mail e senha já estão preenchidos abaixo para entrar.'
            }
          } catch (_) {}
          sessionStorage.removeItem('pendingLoginPrefill')
        }
      }
      setSuccess(msg)
      setToast({ type: 'success', title: 'Conta criada', message: msg })
    }
  }, [router.query.created])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(timer)
  }, [toast])

  const handleChange = (e) => {
    const { name, value } = e.target
    let formatted = value
    if (name === 'email') {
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
    setLoading(true)

    try {
      const { data } = await axios.post('/auth/login', {
        email: form.email,
        senha: form.senha,
      })
      auth.saveSession(data)
      setToast({
        type: 'success',
        title: 'Bem-vindo ao HubLiterary!',
        message: 'Você conseguiu entrar no HubLiterary. Redirecionando...',
      })
      setTimeout(() => {
        router.push('/explorar')
      }, 1100)
    } catch (err) {
      const msg = !err.response
        ? 'Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 5000.'
        : err.response?.data?.error || 'E-mail ou senha incorretos. Verifique suas credenciais.'
      setError(msg)
      setToast({
        type: 'error',
        title: !err.response ? 'Servidor indisponível' : 'Falha ao entrar',
        message: msg,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <LandingBackdrop>
      <Head>
        <title>Entrar — HubLiterary</title>
      </Head>

      <Link href="/" className={styles.authBackBtn} aria-label="Voltar para a página inicial" title="Voltar">
        <ArrowLeft size={18} />
      </Link>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`${styles.authToast} ${
            toast.type === 'success' ? styles.authToastSuccess : styles.authToastError
          }`}
        >
          <span className={styles.authToastIcon}>
            {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          </span>
          <div className={styles.authToastBody}>
            <strong className={styles.authToastTitle}>{toast.title}</strong>
            <p className={styles.authToastMsg}>{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className={styles.authToastClose}
            aria-label="Fechar aviso"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className={styles.authWrapper}>
        <AuthBookshelf />
        <div className={styles.authCard}>
          <h1 className={styles.authTitle}>Entrar</h1>
          <p className={styles.authSubtitle}>
            Entre para visualizar as bases vinculadas ao seu usuário.
          </p>

          {error && <div className={styles.authAlertError}>{error}</div>}
          {success && <div className={styles.authAlertSuccess}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>E-mail</label>
              <input
                type="email"
                className={styles.authInput}
                name="email"
                placeholder="nome@exemplo.com"
                maxLength={180}
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>Senha</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={styles.authInput}
                  style={{ paddingRight: 40 }}
                  name="senha"
                  placeholder="Sua senha"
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
            </div>

            <button
              type="submit"
              className={styles.btnPrimary}
              style={{ width: '100%', marginTop: 8 }}
              disabled={loading}
            >
              {loading ? 'Aguarde...' : 'Entrar'}
            </button>
          </form>

          <p className={styles.authFooter}>
            Ainda não tem conta?{' '}
            <Link href="/criar-conta" className={styles.authFooterLink}>
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </LandingBackdrop>
  )
}
