import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Building2, ArrowRight } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import styles from '../styles/hub.module.css'

export default function SelecionarBasePage({ auth }) {
  const router = useRouter()
  const [bases, setBases] = useState(auth?.bases || [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (auth?.loading) return
    if (!auth?.user) {
      router.replace('/login')
      return
    }

    axios
      .get('/auth/bases')
      .then((res) => {
        setBases(res.data?.bases || [])
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Erro ao carregar suas bases.')
      })
      .finally(() => setLoading(false))
  }, [auth?.loading, auth?.user, router])

  const handleSelect = (base) => {
    auth.selectBase(base)
    router.push('/explorar')
  }

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <main className={styles.container} style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className={styles.eyebrow}>Acesso Multi-tenant</div>
        <h1 style={{ fontSize: '2rem', margin: '0 0 8px' }}>
          Escolha a base para acessar
        </h1>
        <p className={styles.cardText} style={{ marginBottom: 28 }}>
          {auth?.user?.is_super_admin
            ? 'Como super_admin, você tem acesso irrestrito a todas as bases ativas.'
            : 'Selecione uma das bases vinculadas ao seu usuário.'}
        </p>

        {error && <div className={styles.alertError}>{error}</div>}

        {loading ? (
          <p className={styles.sans}>Carregando bases...</p>
        ) : bases.length === 0 ? (
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Nenhuma base vinculada</h3>
            <p className={styles.cardText} style={{ marginBottom: 16 }}>
              {auth?.user?.is_super_admin
                ? 'Ainda não há nenhuma base cadastrada. Crie a primeira base no painel Admin.'
                : 'Peça a um administrador ou super_admin para vincular seu usuário a uma base.'}
            </p>
            {auth?.user?.is_super_admin && (
              <button
                type="button"
                onClick={() => router.push('/admin')}
                className={styles.btnPrimary}
              >
                Criar primeira base (Admin)
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        ) : (
          <div className={styles.grid}>
            {bases.map((base) => (
              <div key={base.id_empresa} className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Building2 size={20} />
                  <span className={styles.roleTag}>{base.cargo}</span>
                </div>
                <h2 className={styles.cardTitle}>{base.nome_base}</h2>
                <p className={styles.cardText} style={{ marginBottom: 18 }}>
                  {base.razao_social || `Slug: ${base.slug}`}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelect(base)}
                  className={styles.btnPrimary}
                  style={{ width: '100%' }}
                >
                  Acessar base
                  <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

