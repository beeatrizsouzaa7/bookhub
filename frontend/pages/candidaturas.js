import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Feather, Building2, Send, MessageSquare, CheckCircle2 } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import { maskCNPJ, isValidCNPJ } from '../utils/masks'
import styles from '../styles/hub.module.css'

const STATUS_LABELS = {
  aguardando_avaliacao: 'Aguardando avaliação',
  em_analise: 'Em análise',
  entrevista_contato: 'Entrevista / Contato',
  aprovada: 'Aprovada',
  recusada: 'Recusada',
}

export default function CandidaturasPage({ auth }) {
  const router = useRouter()
  const [subTab, setSubTab] = useState('escritora')
  const [editoras, setEditoras] = useState([])
  const [minhasCands, setMinhasCands] = useState([])
  const [minhasSolsEd, setMinhasSolsEd] = useState([])
  const [selectedCandId, setSelectedCandId] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [novaMsg, setNovaMsg] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [candForm, setCandForm] = useState({
    id_empresa: '',
    pseudonimo: '',
    generos: '',
    tipo_escrita: '',
    disponibilidade: '',
    portfolio_url: '',
    apresentacao: '',
    experiencia: '',
    texto_amostra: '',
  })

  const [edForm, setEdForm] = useState({
    nome: '',
    razao_social: '',
    cnpj: '',
    email: '',
    descricao: '',
  })

  const loadData = useCallback(async () => {
    try {
      const [edRes, candRes, solRes] = await Promise.all([
        axios.get('/candidaturas/editoras-abertas'),
        axios.get('/candidaturas/minhas'),
        axios.get('/solicitacoes-editoras/minhas'),
      ])
      setEditoras(edRes.data || [])
      setMinhasCands(candRes.data || [])
      setMinhasSolsEd(solRes.data || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao carregar candidaturas.')
    }
  }, [])

  useEffect(() => {
    if (auth?.loading) return
    if (!auth?.user) {
      router.replace('/login')
      return
    }
    loadData()
  }, [auth?.loading, auth?.user, router, loadData])

  const loadMsgs = async (candId) => {
    setSelectedCandId(candId)
    try {
      const { data } = await axios.get(`/candidaturas/${candId}/mensagens`)
      setMsgs(data || [])
    } catch (_) {
      setMsgs([])
    }
  }

  const handleEnviarCandidatura = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await axios.post('/candidaturas', candForm)
      setMessage('Candidatura enviada! Acompanhe abaixo o retorno e possíveis convites de entrevista.')
      setCandForm({
        id_empresa: '',
        pseudonimo: '',
        generos: '',
        tipo_escrita: '',
        disponibilidade: '',
        portfolio_url: '',
        apresentacao: '',
        experiencia: '',
        texto_amostra: '',
      })
      await loadData()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao enviar candidatura.')
    }
  }

  const handleEnviarMsg = async (e) => {
    e.preventDefault()
    if (!selectedCandId || !novaMsg.trim()) return
    try {
      await axios.post(`/candidaturas/${selectedCandId}/mensagens`, { mensagem: novaMsg.trim() })
      setNovaMsg('')
      await loadMsgs(selectedCandId)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao enviar mensagem.')
    }
  }

  const handleSolicitarEditora = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!isValidCNPJ(edForm.cnpj)) {
      setError('CNPJ inválido.')
      return
    }
    try {
      await axios.post('/solicitacoes-editoras', edForm)
      setMessage('Solicitação de criação de editora enviada para avaliação do Super Admin!')
      setEdForm({ nome: '', razao_social: '', cnpj: '', email: '', descricao: '' })
      await loadData()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao solicitar nova editora.')
    }
  }

  return (
    <div className={styles.page}>
      <HubHeader auth={auth} />

      <main className={styles.container} style={{ paddingTop: 28, paddingBottom: 64 }}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Participação Editorial</div>
            <h1 style={{ fontSize: '2rem', margin: '6px 0 4px' }}>
              Candidaturas &amp; Novas Editoras
            </h1>
            <p className={styles.cardText}>
              Envie seu portfólio para integrar uma editora ou solicite a abertura da sua própria base editorial.
            </p>
          </div>

          <div className={styles.tabsBar}>
            <button
              type="button"
              onClick={() => setSubTab('escritora')}
              className={`${styles.tabBtn} ${subTab === 'escritora' ? styles.tabBtnActive : ''}`}
            >
              <Feather size={14} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
              Candidatar-se como Escritora
            </button>
            <button
              type="button"
              onClick={() => setSubTab('editora')}
              className={`${styles.tabBtn} ${subTab === 'editora' ? styles.tabBtnActive : ''}`}
            >
              <Building2 size={14} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
              Solicitar Nova Editora
            </button>
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {message && <div className={styles.alertSuccess}>{message}</div>}

        {subTab === 'escritora' ? (
          <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(320px, 460px) 1fr' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Enviar Candidatura</h2>
              <form onSubmit={handleEnviarCandidatura} style={{ marginTop: 14 }}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Editora de interesse</label>
                  <select
                    className={styles.select}
                    value={candForm.id_empresa}
                    onChange={(e) => setCandForm({ ...candForm, id_empresa: e.target.value })}
                  >
                    <option value="">Aberta para todas as editoras</option>
                    {editoras.map((ed) => (
                      <option key={ed.id} value={ed.id}>{ed.nome}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Pseudônimo / Nome artístico</label>
                  <input
                    className={styles.input}
                    value={candForm.pseudonimo}
                    onChange={(e) => setCandForm({ ...candForm, pseudonimo: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Gêneros</label>
                    <input
                      className={styles.input}
                      placeholder="Ex: Fantasia, Crônicas"
                      value={candForm.generos}
                      onChange={(e) => setCandForm({ ...candForm, generos: e.target.value })}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Tipo de escrita</label>
                    <input
                      className={styles.input}
                      placeholder="Ex: Livros, Artigos"
                      value={candForm.tipo_escrita}
                      onChange={(e) => setCandForm({ ...candForm, tipo_escrita: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Disponibilidade</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: 2 textos por semana, período noturno"
                    value={candForm.disponibilidade}
                    onChange={(e) => setCandForm({ ...candForm, disponibilidade: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Link do portfólio / publicações anteriores</label>
                  <input
                    className={styles.input}
                    placeholder="https://..."
                    value={candForm.portfolio_url}
                    onChange={(e) => setCandForm({ ...candForm, portfolio_url: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Apresentação pessoal</label>
                  <textarea
                    className={styles.textarea}
                    placeholder="Conte sobre você e seu estilo literário..."
                    value={candForm.apresentacao}
                    onChange={(e) => setCandForm({ ...candForm, apresentacao: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Experiência anterior</label>
                  <textarea
                    className={styles.textarea}
                    placeholder="Revistas, blogs, livros publicados ou concursos..."
                    value={candForm.experiencia}
                    onChange={(e) => setCandForm({ ...candForm, experiencia: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Texto de amostra</label>
                  <textarea
                    className={styles.textarea}
                    style={{ minHeight: 110 }}
                    placeholder="Cole aqui um trecho ou texto completo para avaliação..."
                    value={candForm.texto_amostra}
                    onChange={(e) => setCandForm({ ...candForm, texto_amostra: e.target.value })}
                  />
                </div>

                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }}>
                  <Send size={15} /> Enviar candidatura
                </button>
              </form>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Minhas Candidaturas ({minhasCands.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                {minhasCands.length === 0 ? (
                  <p className={styles.cardText}>Você ainda não enviou nenhuma candidatura.</p>
                ) : (
                  minhasCands.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: 'rgba(235, 225, 206, 0.85)',
                        border: '1px solid rgba(120, 96, 70, 0.18)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong>{c.pseudonimo}</strong>
                        <span className={styles.roleTag}>{STATUS_LABELS[c.status] || c.status}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#5D534A', marginTop: 4 }}>
                        Destino: {c.nome_editora || 'Aberta para todas as editoras'}
                        {c.nome_editora_avaliadora ? ` • Avaliada por: ${c.nome_editora_avaliadora}` : ''}
                      </div>
                      {c.observacao_editora && (
                        <div style={{ fontSize: '0.84rem', marginTop: 6 }}>
                          <strong>Retorno:</strong> {c.observacao_editora}
                        </div>
                      )}
                      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={() => loadMsgs(c.id)}
                        >
                          <MessageSquare size={13} /> Entrevista / Mensagens
                        </button>
                        {c.status === 'aprovada' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>
                            <CheckCircle2 size={14} /> Vinculada à editora!
                          </span>
                        )}
                      </div>

                      {selectedCandId === c.id && (
                        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(120, 96, 70, 0.18)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                            {msgs.length === 0 ? (
                              <span style={{ fontSize: '0.82rem', color: '#5D534A' }}>
                                Nenhuma mensagem de entrevista ainda.
                              </span>
                            ) : (
                              msgs.map((m) => (
                                <div key={m.id} style={{ fontSize: '0.84rem' }}>
                                  <strong>{m.remetente_nome}:</strong> {m.mensagem}
                                </div>
                              ))
                            )}
                          </div>
                          <form onSubmit={handleEnviarMsg} style={{ display: 'flex', gap: 8 }}>
                            <input
                              className={styles.input}
                              placeholder="Responder à editora..."
                              value={novaMsg}
                              onChange={(e) => setNovaMsg(e.target.value)}
                            />
                            <button type="submit" className={styles.btnPrimary} style={{ padding: '8px 14px' }}>
                              Enviar
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className={styles.grid} style={{ gridTemplateColumns: 'minmax(320px, 440px) 1fr' }}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Solicitar Criação de Editora</h2>
              <p className={styles.cardText} style={{ marginBottom: 14 }}>
                Sua solicitação será analisada pelo Super Administrador da plataforma.
              </p>
              <form onSubmit={handleSolicitarEditora}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nome da Editora</label>
                  <input
                    className={styles.input}
                    value={edForm.nome}
                    onChange={(e) => setEdForm({ ...edForm, nome: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Razão Social</label>
                  <input
                    className={styles.input}
                    value={edForm.razao_social}
                    onChange={(e) => setEdForm({ ...edForm, razao_social: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>CNPJ</label>
                  <input
                    className={styles.input}
                    placeholder="00.000.000/0000-00"
                    maxLength={18}
                    value={edForm.cnpj}
                    onChange={(e) => setEdForm({ ...edForm, cnpj: maskCNPJ(e.target.value) })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>E-mail da Editora</label>
                  <input
                    type="email"
                    className={styles.input}
                    value={edForm.email}
                    onChange={(e) => setEdForm({ ...edForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Linha editorial / Descrição</label>
                  <textarea
                    className={styles.textarea}
                    value={edForm.descricao}
                    onChange={(e) => setEdForm({ ...edForm, descricao: e.target.value })}
                  />
                </div>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }}>
                  Enviar solicitação
                </button>
              </form>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Minhas Solicitações de Editora ({minhasSolsEd.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                {minhasSolsEd.length === 0 ? (
                  <p className={styles.cardText}>Nenhuma solicitação enviada ainda.</p>
                ) : (
                  minhasSolsEd.map((s) => (
                    <div
                      key={s.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: 'rgba(235, 225, 206, 0.85)',
                        border: '1px solid rgba(120, 96, 70, 0.18)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{s.nome}</strong>
                        <span className={styles.roleTag}>{STATUS_LABELS[s.status] || s.status}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#5D534A', marginTop: 4 }}>
                        {s.razao_social} • CNPJ: {s.cnpj}
                      </div>
                      {s.motivo_recusa && (
                        <div style={{ fontSize: '0.82rem', color: '#991b1b', marginTop: 4 }}>
                          Motivo: {s.motivo_recusa}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

