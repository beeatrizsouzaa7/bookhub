import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import { BookmarkPlus, Sparkles } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import styles from '../styles/hub.module.css'

const TIPOS = ['', 'jornal', 'revista', 'blog', 'carta', 'colecao']

export default function ExplorarPage({ auth }) {
  const router = useRouter()
  const [tipo, setTipo] = useState('')
  const [publicacoes, setPublicacoes] = useState([])
  const [selecoes, setSelecoes] = useState([])
  const [listas, setListas] = useState([])
  const [novaLista, setNovaLista] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (auth?.loading) return
    if (!auth?.user) {
      router.replace('/login')
      return
    }
    if (!auth?.selectedBase) {
      router.replace('/selecionar-base')
      return
    }

    const carregar = async () => {
      try {
        const [pubRes, selRes, listRes] = await Promise.all([
          axios.get('/publicacoes', { params: tipo ? { tipo } : {} }),
          axios.get('/selecoes'),
          axios.get('/leitura/listas'),
        ])
        setPublicacoes(pubRes.data || [])
        setSelecoes(selRes.data || [])
        setListas(listRes.data || [])
      } catch (err) {
        setError(err.response?.data?.error || 'Erro ao carregar dados da base.')
      }
    }

    carregar()
  }, [auth?.loading, auth?.user, auth?.selectedBase, tipo, router])

  const handleCriarLista = async (e) => {
    e.preventDefault()
    if (!novaLista.trim()) return
    try {
      await axios.post('/leitura/listas', { nome: novaLista.trim() })
      setNovaLista('')
      const { data } = await axios.get('/leitura/listas')
      setListas(data || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar lista.')
    }
  }

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <main className={styles.container} style={{ paddingBottom: 64 }}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Ambiente das Leitoras</div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>
              Explorar em {auth?.selectedBase?.nome_base}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {TIPOS.map((t) => (
              <button
                key={t || 'todos'}
                type="button"
                onClick={() => setTipo(t)}
                className={`${styles.tabBtn} ${tipo === t ? styles.tabBtnActive : ''}`}
              >
                {t || 'Todos'}
              </button>
            ))}
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}

        {selecoes.length > 0 && (
          <section style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} /> Seleções Editoriais
            </h2>
            <div className={styles.grid}>
              {selecoes.map((s) => (
                <div key={s.id} className={styles.card}>
                  <span className={styles.roleTag}>{s.tipo}</span>
                  <h3 className={styles.cardTitle} style={{ marginTop: 10 }}>{s.titulo}</h3>
                  <p className={styles.cardText}>{s.descricao || 'Curadoria editorial da base.'}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Publicações Independentes</h2>
          {publicacoes.length === 0 ? (
            <div className={styles.card}>
              <p className={styles.cardText}>
                Nenhuma publicação encontrada nesta base ainda. Crie a primeira no Estúdio!
              </p>
            </div>
          ) : (
            <div className={styles.grid}>
              {publicacoes.map((pub) => (
                <article key={pub.id} className={styles.card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className={styles.roleTag}>{pub.tipo}</span>
                    <span className={styles.sans} style={{ fontSize: '0.8rem', color: '#78716c' }}>
                      {pub.idioma_principal}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>{pub.nome}</h3>
                  <p className={styles.cardText} style={{ marginBottom: 10 }}>
                    {pub.descricao || 'Publicação independente.'}
                  </p>
                  <p className={styles.sans} style={{ fontSize: '0.82rem', color: '#78716c', margin: 0 }}>
                    Por {pub.criador_nome} • {pub.monetizacao_tipo}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookmarkPlus size={18} /> Minhas Listas de Leitura
          </h2>

          <form onSubmit={handleCriarLista} style={{ display: 'flex', gap: 10, maxWidth: 460, marginBottom: 16 }}>
            <input
              className={styles.input}
              placeholder="Nome da nova lista (ex: Lidos de 2026)"
              value={novaLista}
              onChange={(e) => setNovaLista(e.target.value)}
            />
            <button type="submit" className={styles.btnPrimary}>
              Criar
            </button>
          </form>

          <div className={styles.grid}>
            {listas.map((lista) => (
              <div key={lista.id} className={styles.card}>
                <h3 className={styles.cardTitle}>{lista.nome}</h3>
                <p className={styles.cardText}>
                  {lista.descricao || (lista.publica ? 'Lista pública' : 'Lista privada')}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

