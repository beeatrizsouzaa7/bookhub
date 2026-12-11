import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import HubHeader from '../components/menu/HubHeader'
import styles from '../styles/hub.module.css'

export default function EstudioPage({ auth }) {
  const router = useRouter()
  const [publicacoes, setPublicacoes] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [pubForm, setPubForm] = useState({
    nome: '',
    slug: '',
    tipo: 'revista',
    descricao: '',
    idioma_principal: 'pt-BR',
    monetizacao_tipo: 'gratuito',
  })

  const [textoForm, setTextoForm] = useState({
    id_publicacao: '',
    titulo: '',
    subtitulo: '',
    conteudo: '',
    idioma: 'pt-BR',
    status: 'publicado',
  })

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

    axios
      .get('/publicacoes')
      .then((res) => {
        const list = res.data || []
        setPublicacoes(list)
        if (list.length > 0) {
          setTextoForm((prev) => ({ ...prev, id_publicacao: String(list[0].id) }))
        }
      })
      .catch((err) => setError(err.response?.data?.error || 'Erro ao carregar publicações.'))
  }, [auth?.loading, auth?.user, auth?.selectedBase, router])

  const handleCreatePub = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const { data } = await axios.post('/publicacoes', pubForm)
      setMessage('Publicação criada com sucesso!')
      setPubForm({
        nome: '',
        slug: '',
        tipo: 'revista',
        descricao: '',
        idioma_principal: 'pt-BR',
        monetizacao_tipo: 'gratuito',
      })
      const listRes = await axios.get('/publicacoes')
      setPublicacoes(listRes.data || [])
      if (data?.id) {
        setTextoForm((prev) => ({ ...prev, id_publicacao: String(data.id) }))
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar publicação.')
    }
  }

  const handleCreateTexto = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await axios.post('/textos', {
        ...textoForm,
        id_publicacao: Number(textoForm.id_publicacao),
      })
      setMessage('Texto salvo com sucesso!')
      setTextoForm((prev) => ({ ...prev, titulo: '', subtitulo: '', conteudo: '' }))
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar texto.')
    }
  }

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <main className={styles.container} style={{ paddingBottom: 64 }}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Ambiente das Escritoras</div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>
              Estúdio Editorial — {auth?.selectedBase?.nome_base}
            </h1>
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {message && <div className={styles.alertSuccess}>{message}</div>}

        <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Nova Publicação</h2>
            <p className={styles.cardText} style={{ marginBottom: 16 }}>
              Crie um jornal, revista, blog, carta ou coleção com identidade própria.
            </p>
            <form onSubmit={handleCreatePub}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nome</label>
                <input
                  className={styles.input}
                  value={pubForm.nome}
                  onChange={(e) => setPubForm({ ...pubForm, nome: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Slug</label>
                <input
                  className={styles.input}
                  placeholder="revista-psicologia"
                  value={pubForm.slug}
                  onChange={(e) => setPubForm({ ...pubForm, slug: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Formato</label>
                <select
                  className={styles.select}
                  value={pubForm.tipo}
                  onChange={(e) => setPubForm({ ...pubForm, tipo: e.target.value })}
                >
                  <option value="revista">Revista</option>
                  <option value="jornal">Jornal</option>
                  <option value="blog">Blog</option>
                  <option value="carta">Carta</option>
                  <option value="colecao">Coleção</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Monetização</label>
                <select
                  className={styles.select}
                  value={pubForm.monetizacao_tipo}
                  onChange={(e) => setPubForm({ ...pubForm, monetizacao_tipo: e.target.value })}
                >
                  <option value="gratuito">Gratuito</option>
                  <option value="misto">Misto (gratuito + exclusivo)</option>
                  <option value="pago">Pago / Assinatura</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Descrição</label>
                <textarea
                  className={styles.textarea}
                  value={pubForm.descricao}
                  onChange={(e) => setPubForm({ ...pubForm, descricao: e.target.value })}
                />
              </div>
              <button type="submit" className={styles.btnPrimary}>
                Criar Publicação
              </button>
            </form>
          </section>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Escrever / Enviar Texto</h2>
            <p className={styles.cardText} style={{ marginBottom: 16 }}>
              Publique diretamente ou envie para revisão editorial.
            </p>
            <form onSubmit={handleCreateTexto}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Publicação</label>
                <select
                  className={styles.select}
                  value={textoForm.id_publicacao}
                  onChange={(e) => setTextoForm({ ...textoForm, id_publicacao: e.target.value })}
                  required
                >
                  <option value="">Selecione...</option>
                  {publicacoes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} ({p.tipo})
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Título</label>
                <input
                  className={styles.input}
                  value={textoForm.titulo}
                  onChange={(e) => setTextoForm({ ...textoForm, titulo: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Subtítulo</label>
                <input
                  className={styles.input}
                  value={textoForm.subtitulo}
                  onChange={(e) => setTextoForm({ ...textoForm, subtitulo: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Conteúdo</label>
                <textarea
                  className={styles.textarea}
                  value={textoForm.conteudo}
                  onChange={(e) => setTextoForm({ ...textoForm, conteudo: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className={styles.btnPrimary} disabled={!textoForm.id_publicacao}>
                Salvar Texto
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}

