import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Eye, EyeOff } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import LandingBackdrop from '../components/LandingBackdrop'
import AuthBookshelf from '../components/AuthBookshelf'
import { onlyLetters, onlyDigits, maskCPF, isValidCPF, maskPhone } from '../utils/masks'
import styles from '../styles/landing.module.css'

export default function CriarContaPage({ auth }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

    setLoading(true)

    try {
      await axios.post('/auth/register', {
        nome: form.nome.trim(),
        email: form.email,
        senha: form.senha,
        telefone: form.telefone || null,
        cpf: form.cpf,
        tipo_perfil: form.tipo_perfil,
        idioma_preferido: form.idioma_preferido,
      })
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

      <HubHeader auth={auth} variant="landing" />

      <div className={styles.authWrapper}>
        <AuthBookshelf />
        <div className={styles.authCard}>
          <h1 className={styles.authTitle}>Criar conta</h1>
          <p className={styles.authSubtitle}>
            Crie seu perfil de leitora ou escritora na plataforma.
          </p>

          {error && <div className={styles.authAlertError}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>Nome completo</label>
              <input
                className={styles.authInput}
                name="nome"
                placeholder="Somente letras"
                maxLength={150}
                value={form.nome}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>CPF</label>
              <input
                className={styles.authInput}
                name="cpf"
                inputMode="numeric"
                placeholder="000.000.000-00"
                maxLength={14}
                value={form.cpf}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>Telefone</label>
              <input
                className={styles.authInput}
                name="telefone"
                inputMode="numeric"
                placeholder="(00) 00000-0000"
                maxLength={15}
                value={form.telefone}
                onChange={handleChange}
              />
            </div>

            <div className={styles.authFormGroup}>
              <label className={styles.authLabel}>Perfil</label>
              <select
                className={styles.authSelect}
                name="tipo_perfil"
                value={form.tipo_perfil}
                onChange={handleChange}
              >
                <option value="leitora">Leitora</option>
                <option value="escritora">Escritora</option>
                <option value="ambos">Leitora e Escritora</option>
              </select>
            </div>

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
                  placeholder="Mínimo 6 caracteres"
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
            </div>

            <button
              type="submit"
              className={styles.btnPrimary}
              style={{ width: '100%', marginTop: 8 }}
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

