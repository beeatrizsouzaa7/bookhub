import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Calendar,
  Download,
  Edit3,
  Globe,
  Heart,
  History,
  Lock,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import {
  FORMATO_OPTIONS,
  PRIVACIDADE_OPTIONS,
  STATUS_OPTIONS,
  TAG_SUGESTOES,
  buscarDadosLivroPorTitulo,
  buscarOpcoesLivros,
  calcularProgresso,
  createEmptyFichaForm,
  getFormatoLabel,
  getPrivacidadeLabel,
  getStatusLabel,
  saveFichaCompleta,
} from '../utils/fichasLiterarias'
import styles from '../styles/hub.module.css'

function StarRow({ value, onChange, accent = '#9E4B28', size = 16 }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange && onChange(value === n ? 0 : n)}
          disabled={!onChange}
          aria-label={`${n} estrelas`}
          style={{
            background: 'none',
            border: 'none',
            padding: 1,
            cursor: onChange ? 'pointer' : 'default',
            display: 'inline-flex',
          }}
        >
          <Star
            size={size}
            fill={n <= Number(value || 0) ? accent : 'transparent'}
            color={n <= Number(value || 0) ? accent : '#8A7E72'}
          />
        </button>
      ))}
    </div>
  )
}

function downloadFichaVisualCard(ficha) {
  if (typeof document === 'undefined') return
  const obra = ficha.obra || {}
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 1200
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Fundo editorial quente
  ctx.fillStyle = '#1E1713'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = '#C46D3B'
  ctx.lineWidth = 4
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56)

  ctx.fillStyle = '#D98A4E'
  ctx.font = 'bold 24px Georgia, serif'
  ctx.fillText('HUBLITERARY • FICHA LITERÁRIA', 64, 92)

  ctx.fillStyle = '#F5EFE6'
  ctx.font = 'bold 46px Georgia, serif'
  const titleWords = String(obra.titulo || 'Obra sem título').slice(0, 48)
  ctx.fillText(titleWords, 64, 162)

  ctx.fillStyle = '#C8BEB3'
  ctx.font = '26px Georgia, serif'
  ctx.fillText(`${obra.autor || 'Autora não informada'}${obra.editora ? ` • ${obra.editora}` : ''}`, 64, 210)

  // Nota geral e status
  const stars = '★'.repeat(Math.round(Number(ficha.nota_geral || 0))) + '☆'.repeat(5 - Math.round(Number(ficha.nota_geral || 0)))
  ctx.fillStyle = '#F59E0B'
  ctx.font = '34px sans-serif'
  ctx.fillText(stars, 64, 274)

  ctx.fillStyle = '#E5DDD3'
  ctx.font = '22px sans-serif'
  ctx.fillText(
    `Status: ${getStatusLabel(ficha.status)}  •  Progresso: ${ficha.progresso || 0}%  •  Leituras: ${ficha.qtd_leituras || 1}x`,
    64,
    326
  )

  ctx.strokeStyle = 'rgba(217, 138, 78, 0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(64, 358)
  ctx.lineTo(canvas.width - 64, 358)
  ctx.stroke()

  // Resenha / Impressões quebrada em linhas
  const drawWrapped = (label, text, startY, maxLines = 8) => {
    if (!text) return startY
    ctx.fillStyle = '#D98A4E'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText(label, 64, startY)

    ctx.fillStyle = '#F5EFE6'
    ctx.font = '22px Georgia, serif'
    const words = String(text).split(/\s+/)
    let line = ''
    let y = startY + 36
    let lines = 0
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width > canvas.width - 128) {
        ctx.fillText(line, 64, y)
        line = word
        y += 32
        lines += 1
        if (lines >= maxLines) break
      } else {
        line = test
      }
    }
    if (line && lines < maxLines) {
      ctx.fillText(line, 64, y)
      y += 38
    }
    return y + 18
  }

  let nextY = 408
  nextY = drawWrapped('RESENHA PESSOAL', ficha.resenha || ficha.impressoes_gerais || 'Registro salvo na estante do HubLiterary.', nextY, 8)
  if (ficha.personagem_favorito || ficha.momento_favorito) {
    nextY = drawWrapped(
      'DESTAQUES DA LEITURA',
      [
        ficha.personagem_favorito ? `Personagem favorito: ${ficha.personagem_favorito}` : '',
        ficha.casal_favorito ? `Casal favorito: ${ficha.casal_favorito}` : '',
        ficha.momento_favorito ? `Momento marcante: ${ficha.momento_favorito}` : '',
      ]
        .filter(Boolean)
        .join('  |  '),
      nextY,
      4
    )
  }
  if (Array.isArray(ficha.citacoes) && ficha.citacoes[0]?.trecho) {
    nextY = drawWrapped('CITAÇÃO FAVORITA', `"${ficha.citacoes[0].trecho}"`, nextY, 5)
  }

  if (Array.isArray(ficha.tags) && ficha.tags.length > 0) {
    ctx.fillStyle = '#C8BEB3'
    ctx.font = '20px sans-serif'
    ctx.fillText(`Marcadores: ${ficha.tags.map((t) => `#${t}`).join('  ')}`, 64, Math.min(canvas.height - 96, nextY + 14))
  }

  ctx.fillStyle = '#8A7E72'
  ctx.font = '18px sans-serif'
  ctx.fillText(`Diário literário de ${ficha.user_name || 'Leitora'} • hubliterary`, 64, canvas.height - 52)

  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = `ficha-${String(obra.titulo || 'literaria').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
  a.click()
}

export default function FichaLiterariaModal({
  isOpen,
  onClose,
  ficha,
  initialMode = 'view',
  user,
  accentHex = '#9E4B28',
  readOnly = false,
  onSaved,
  onDeleted,
  onShared,
}) {
  const [mode, setMode] = useState(initialMode)
  const [form, setForm] = useState(() => createEmptyFichaForm())
  const [formError, setFormError] = useState('')
  const [actionMsg, setActionMsg] = useState('')
  const [lookingUpBook, setLookingUpBook] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [quoteDraft, setQuoteDraft] = useState({ id: null, trecho: '', pagina: '', observacao: '' })
  const [showHistory, setShowHistory] = useState(false)
  const [coverZoomUrl, setCoverZoomUrl] = useState('')
  const [titleSuggestions, setTitleSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const wasOpenRef = useRef(false)
  const lastFichaIdRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false
      lastFichaIdRef.current = null
      return
    }
    const currentId = ficha?.id || null
    if (wasOpenRef.current && lastFichaIdRef.current === currentId) {
      return
    }
    wasOpenRef.current = true
    lastFichaIdRef.current = currentId
    setFormError('')
    setActionMsg('')
    setShowHistory(false)
    if (ficha) {
      const obra = ficha.obra || {}
      setForm(
        createEmptyFichaForm({
          ...obra,
          ...ficha,
          num_paginas: obra.num_paginas || '',
        })
      )
      setMode(readOnly ? 'view' : initialMode)
    } else {
      setForm(createEmptyFichaForm())
      setMode('edit')
    }
  }, [isOpen, ficha, initialMode, readOnly])

  useEffect(() => {
    if (!isOpen || mode !== 'edit' || !showSuggestions) return
    const q = (form.titulo || '').trim()
    if (q.length < 4) {
      setTitleSuggestions([])
      setLoadingSuggestions(false)
      return
    }
    let cancelled = false
    setLoadingSuggestions(true)
    const timer = setTimeout(async () => {
      try {
        const list = await buscarOpcoesLivros(q)
        if (!cancelled) setTitleSuggestions(list)
      } finally {
        if (!cancelled) setLoadingSuggestions(false)
      }
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [form.titulo, isOpen, mode, showSuggestions])

  if (!isOpen) return null

  const progressoAtual = calcularProgresso(form.pagina_atual, form.num_paginas, form.status)

  const handleLookupBook = async (e) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    const queryValue = form.isbn.trim() || form.titulo.trim()
    if (!queryValue) return
    setLookingUpBook(true)
    setFormError('')
    const found = await buscarDadosLivroPorTitulo(queryValue)
    setLookingUpBook(false)
    if (found) {
      setForm((prev) => ({
        ...prev,
        titulo: prev.titulo || found.titulo,
        subtitulo: prev.subtitulo || found.subtitulo || '',
        autor: prev.autor || found.autor,
        editora: prev.editora || found.editora,
        ano_publicacao: prev.ano_publicacao || found.ano_publicacao,
        isbn: prev.isbn || found.isbn,
        sinopse: prev.sinopse || found.sinopse || '',
        genero: prev.genero || found.genero || '',
        idioma_edicao: prev.idioma_edicao || found.idioma_edicao || 'Português',
        num_paginas: prev.num_paginas || found.num_paginas || '',
        capa_url: found.capa_url || prev.capa_url,
      }))
      setActionMsg('Dados e capa encontrados automaticamente! Clique na capa para ampliar.')
    } else {
      setActionMsg('Livro não encontrado automaticamente; preencha os campos manualmente.')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.titulo.trim()) {
      setFormError('Informe o título da obra.')
      return
    }
    if (!form.autor.trim()) {
      setFormError('Informe o nome do autor ou autora.')
      return
    }
    const totalPag = Number(form.num_paginas || 0)
    const pagAtual = Number(form.pagina_atual || 0)
    if (totalPag > 0 && pagAtual > totalPag) {
      setFormError('A página atual não pode ser maior que o número total de páginas.')
      return
    }

    const obraData = {
      capa_url: form.capa_url,
      titulo: form.titulo,
      subtitulo: form.subtitulo,
      autor: form.autor,
      editora: form.editora,
      ano_publicacao: form.ano_publicacao,
      isbn: form.isbn,
      sinopse: form.sinopse,
      genero: form.genero,
      subgeneros: form.subgeneros,
      idioma_original: form.idioma_original,
      idioma_edicao: form.idioma_edicao,
      num_paginas: totalPag,
      formato: form.formato,
    }
    const saved = saveFichaCompleta(user, obraData, form, ficha?.id || null)
    if (saved) {
      onSaved && onSaved(saved)
      setMode('view')
      setActionMsg('Ficha literária salva na sua estante!')
    }
  }

  const handleRegistrarReleitura = () => {
    if (!ficha || !user) return
    const historicoAtual = Array.isArray(ficha.historico_leituras) ? ficha.historico_leituras : []
    const cicloAnterior = {
      leitura_num: ficha.qtd_leituras || 1,
      status: ficha.status,
      data_inicio: ficha.data_inicio || '',
      data_conclusao: ficha.data_conclusao || new Date().toISOString().slice(0, 10),
      nota_geral: ficha.nota_geral || 0,
      registrado_em: new Date().toLocaleDateString('pt-BR'),
    }
    const updatedLeitura = {
      ...ficha,
      qtd_leituras: (ficha.qtd_leituras || 1) + 1,
      status: 'lendo',
      pagina_atual: 0,
      data_inicio: new Date().toISOString().slice(0, 10),
      data_conclusao: '',
      historico_leituras: [cicloAnterior, ...historicoAtual],
    }
    const saved = saveFichaCompleta(user, ficha.obra || {}, updatedLeitura, ficha.id)
    if (saved) {
      onSaved && onSaved(saved)
      setActionMsg(`Releitura #${saved.qtd_leituras} iniciada! Histórico anterior preservado.`)
    }
  }

  const handleSaveQuote = () => {
    if (!quoteDraft.trecho.trim()) return
    const list = Array.isArray(form.citacoes) ? form.citacoes : []
    let nextQuotes
    if (quoteDraft.id) {
      nextQuotes = list.map((q) => (q.id === quoteDraft.id ? { ...quoteDraft } : q))
    } else {
      nextQuotes = [...list, { ...quoteDraft, id: `q-${Date.now()}` }]
    }
    setForm((prev) => ({ ...prev, citacoes: nextQuotes }))
    setQuoteDraft({ id: null, trecho: '', pagina: '', observacao: '' })

    if (mode === 'view' && ficha && user) {
      const saved = saveFichaCompleta(user, ficha.obra || {}, { ...ficha, citacoes: nextQuotes }, ficha.id)
      if (saved) onSaved && onSaved(saved)
    }
  }

  const handleDeleteQuote = (qid) => {
    const nextQuotes = (form.citacoes || []).filter((q) => q.id !== qid)
    setForm((prev) => ({ ...prev, citacoes: nextQuotes }))
    if (mode === 'view' && ficha && user) {
      const saved = saveFichaCompleta(user, ficha.obra || {}, { ...ficha, citacoes: nextQuotes }, ficha.id)
      if (saved) onSaved && onSaved(saved)
    }
  }

  const addTag = (rawTag) => {
    const clean = String(rawTag || '').trim().toLowerCase()
    if (!clean) return
    if ((form.tags || []).includes(clean)) {
      setTagInput('')
      return
    }
    setForm((prev) => ({ ...prev, tags: [...(prev.tags || []), clean] }))
    setTagInput('')
  }

  const currentViewFicha = ficha
    ? { ...ficha, obra: ficha.obra || {} }
    : { ...form, obra: form, progresso: progressoAtual }
  const viewObra = currentViewFicha.obra || {}

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(12, 9, 7, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className={styles.card}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(940px, 100%)',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderTop: `4px solid ${accentHex}`,
          padding: '24px 26px',
        }}
      >
        {/* Cabeçalho do modal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={18} style={{ color: accentHex }} />
            <strong style={{ fontSize: '1.05rem', letterSpacing: '0.02em' }}>
              {mode === 'edit' ? (ficha ? 'Editar Ficha Literária' : 'Nova Ficha Literária') : 'Ficha Literária'}
            </strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={styles.themeToggleBtn}
            aria-label="Fechar ficha"
          >
            <X size={16} />
          </button>
        </div>

        {actionMsg && <div className={styles.alertSuccess} style={{ marginBottom: 14 }}>{actionMsg}</div>}
        {formError && <div className={styles.alertError} style={{ marginBottom: 14 }}>{formError}</div>}

        {mode === 'view' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Topo Editorial: Capa em destaque + Título + Ações */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(150px, 190px) minmax(0, 1fr)',
                gap: 20,
                alignItems: 'start',
                paddingBottom: 18,
                borderBottom: '1px solid rgba(120, 96, 70, 0.2)',
              }}
            >
              <div
                onClick={() => {
                  if (viewObra.capa_url) setCoverZoomUrl(viewObra.capa_url)
                }}
                title={viewObra.capa_url ? 'Clique para ampliar a capa' : undefined}
                style={{
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: `2px solid ${accentHex}44`,
                  background: `linear-gradient(135deg, ${accentHex}22, rgba(30,22,18,0.6))`,
                  minHeight: 240,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: viewObra.capa_url ? 'pointer' : 'default',
                }}
              >
                {viewObra.capa_url ? (
                  <img
                    src={viewObra.capa_url}
                    alt={viewObra.titulo}
                    style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
                  />
                ) : (
                  <BookOpen size={42} style={{ color: accentHex, opacity: 0.7 }} />
                )}
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                  <span className={styles.roleTag} style={{ background: `${accentHex}22`, color: accentHex }}>
                    {getStatusLabel(currentViewFicha.status)}
                  </span>
                  <span className={styles.roleTag} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {currentViewFicha.privacidade === 'privada' ? (
                      <Lock size={11} />
                    ) : currentViewFicha.privacidade === 'seguidores' ? (
                      <Users size={11} />
                    ) : (
                      <Globe size={11} />
                    )}{' '}
                    {getPrivacidadeLabel(currentViewFicha.privacidade)}
                  </span>
                  <span className={styles.roleTag}>
                    {currentViewFicha.qtd_leituras || 1}x leitura
                  </span>
                </div>

                <h1 style={{ margin: 0, fontSize: '1.65rem', lineHeight: 1.2 }}>{viewObra.titulo}</h1>
                {viewObra.subtitulo && (
                  <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.96rem', fontStyle: 'italic' }}>
                    {viewObra.subtitulo}
                  </p>
                )}
                <div style={{ marginTop: 8, fontSize: '0.94rem', fontWeight: 600 }}>
                  {viewObra.autor}
                  {viewObra.editora ? ` • ${viewObra.editora}` : ''}
                  {viewObra.ano_publicacao ? ` (${viewObra.ano_publicacao})` : ''}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                  <StarRow value={currentViewFicha.nota_geral} accent={accentHex} size={18} />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                    {currentViewFicha.nota_geral || 0} / 5
                  </span>
                </div>

                {/* Ações da ficha */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
                  {!readOnly && (
                    <>
                      <button
                        type="button"
                        onClick={() => setMode('edit')}
                        className={styles.btnPrimary}
                        style={{ padding: '7px 14px', fontSize: '0.82rem', background: accentHex, borderColor: accentHex }}
                      >
                        <Edit3 size={14} /> Editar ficha
                      </button>
                      <button
                        type="button"
                        onClick={handleRegistrarReleitura}
                        className={styles.btnSecondary}
                        style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                      >
                        <RotateCcw size={14} /> Registrar releitura
                      </button>
                      {onShared && (
                        <button
                          type="button"
                          onClick={() => {
                            onShared(currentViewFicha)
                            setActionMsg('Ficha compartilhada no seu perfil e no feed!')
                          }}
                          className={styles.btnSecondary}
                          style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                        >
                          <Share2 size={14} /> Compartilhar no perfil
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadFichaVisualCard(currentViewFicha)}
                    className={styles.btnSecondary}
                    style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                  >
                    <Download size={14} /> Cartão visual (PNG)
                  </button>
                  {!readOnly && onDeleted && (ficha?.id || ficha?.resenhaId) && (
                    <button
                      type="button"
                      onClick={() => onDeleted(ficha.id, ficha)}
                      className={styles.btnSecondary}
                      style={{ padding: '7px 12px', fontSize: '0.82rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.35)' }}
                    >
                      <Trash2 size={14} /> Excluir
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 1. Informações da obra */}
            <section>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: accentHex }}>1. Informações da obra</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: 10,
                  padding: 14,
                  borderRadius: 12,
                  background: 'rgba(120, 96, 70, 0.06)',
                  border: '1px solid rgba(120, 96, 70, 0.16)',
                  fontSize: '0.85rem',
                }}
              >
                <div><strong>Gênero:</strong> {viewObra.genero || '—'}</div>
                <div><strong>Subgêneros:</strong> {viewObra.subgeneros || '—'}</div>
                <div><strong>Páginas:</strong> {viewObra.num_paginas || '—'}</div>
                <div><strong>Formato:</strong> {getFormatoLabel(viewObra.formato)}</div>
                <div><strong>ISBN:</strong> {viewObra.isbn || '—'}</div>
                <div><strong>Idioma original:</strong> {viewObra.idioma_original || '—'}</div>
                <div><strong>Idioma da edição:</strong> {viewObra.idioma_edicao || '—'}</div>
              </div>
              {viewObra.sinopse && (
                <p className={styles.cardText} style={{ marginTop: 10, fontSize: '0.9rem', lineHeight: 1.55 }}>
                  <strong>Sinopse:</strong> {viewObra.sinopse}
                </p>
              )}
            </section>

            {/* 2. Progresso de leitura */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0, fontSize: '1rem', color: accentHex }}>2. Progresso de leitura</h3>
                {Array.isArray(currentViewFicha.historico_leituras) && currentViewFicha.historico_leituras.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowHistory((p) => !p)}
                    className={styles.btnSecondary}
                    style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  >
                    <History size={13} /> Histórico ({currentViewFicha.historico_leituras.length})
                  </button>
                )}
              </div>
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'rgba(120, 96, 70, 0.06)',
                  border: '1px solid rgba(120, 96, 70, 0.16)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 6 }}>
                  <span>
                    Página <strong>{currentViewFicha.pagina_atual || 0}</strong> de <strong>{viewObra.num_paginas || '—'}</strong>
                  </span>
                  <strong style={{ color: accentHex }}>{currentViewFicha.progresso || 0}%</strong>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'rgba(120,96,70,0.2)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${currentViewFicha.progresso || 0}%`,
                      height: '100%',
                      background: accentHex,
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 10, fontSize: '0.82rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={13} /> Início: {currentViewFicha.data_inicio || '—'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={13} /> Conclusão: {currentViewFicha.data_conclusao || '—'}
                  </span>
                </div>

                {showHistory && currentViewFicha.historico_leituras?.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(120,96,70,0.18)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {currentViewFicha.historico_leituras.map((h, i) => (
                      <div key={i} style={{ fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                        <span>Leitura #{h.leitura_num} • {getStatusLabel(h.status)}</span>
                        <span>{h.data_inicio || '?'} → {h.data_conclusao || '?'} • ★ {h.nota_geral || 0}/5</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 3. Avaliação pessoal */}
            <section>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: accentHex }}>3. Avaliação pessoal</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                {[
                  ['Escrita', currentViewFicha.nota_escrita],
                  ['Personagens', currentViewFicha.nota_personagens],
                  ['Enredo', currentViewFicha.nota_enredo],
                  ['Ritmo', currentViewFicha.nota_ritmo],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'rgba(120, 96, 70, 0.06)',
                      border: '1px solid rgba(120, 96, 70, 0.16)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span>{label}</span>
                    {val ? <StarRow value={val} accent={accentHex} size={13} /> : <span className={styles.cardText}>—</span>}
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Resenha */}
            <section>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: accentHex }}>4. Resenha &amp; Impressões</h3>
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'rgba(120, 96, 70, 0.06)',
                  border: '1px solid rgba(120, 96, 70, 0.16)',
                }}
              >
                <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {currentViewFicha.resenha || 'Nenhuma resenha escrita ainda.'}
                </p>
                {currentViewFicha.impressoes_gerais && (
                  <p className={styles.cardText} style={{ margin: '10px 0 0', fontSize: '0.86rem' }}>
                    <strong>Impressões gerais:</strong> {currentViewFicha.impressoes_gerais}
                  </p>
                )}
              </div>
            </section>

            {/* 5. Personagens */}
            <section>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: accentHex }}>5. Personagens &amp; Momentos</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, fontSize: '0.86rem' }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(120,96,70,0.06)', border: '1px solid rgba(120,96,70,0.16)' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Heart size={13} /> Favorito</strong>
                  <div style={{ marginTop: 4 }}>{currentViewFicha.personagem_favorito || '—'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(120,96,70,0.06)', border: '1px solid rgba(120,96,70,0.16)' }}>
                  <strong>Menos favorito</strong>
                  <div style={{ marginTop: 4 }}>{currentViewFicha.personagem_menos_favorito || '—'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(120,96,70,0.06)', border: '1px solid rgba(120,96,70,0.16)' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Users size={13} /> Casal favorito</strong>
                  <div style={{ marginTop: 4 }}>{currentViewFicha.casal_favorito || '—'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(120,96,70,0.06)', border: '1px solid rgba(120,96,70,0.16)' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Sparkles size={13} /> Momento favorito</strong>
                  <div style={{ marginTop: 4 }}>{currentViewFicha.momento_favorito || '—'}</div>
                </div>
              </div>
            </section>

            {/* 6. Citações favoritas */}
            <section>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: accentHex }}>6. Citações favoritas</h3>
              {(currentViewFicha.citacoes || []).length === 0 ? (
                <p className={styles.cardText} style={{ fontSize: '0.86rem' }}>Nenhuma citação registrada nesta ficha.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {currentViewFicha.citacoes.map((q) => (
                    <blockquote
                      key={q.id}
                      style={{
                        margin: 0,
                        padding: '12px 14px',
                        borderRadius: 10,
                        borderLeft: `3px solid ${accentHex}`,
                        background: 'rgba(120, 96, 70, 0.06)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <p style={{ margin: 0, fontStyle: 'italic', fontSize: '0.92rem', lineHeight: 1.5 }}>
                          “{q.trecho}”
                        </p>
                        {!readOnly && (
                          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                            <button
                              type="button"
                              title="Editar citação"
                              onClick={() => setQuoteDraft(q)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: accentHex, padding: 2 }}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              title="Excluir citação"
                              onClick={() => handleDeleteQuote(q.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 2 }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                      {(q.pagina || q.observacao) && (
                        <div className={styles.cardText} style={{ fontSize: '0.78rem', marginTop: 6 }}>
                          {q.pagina ? `Pág. ${q.pagina}` : ''}
                          {q.pagina && q.observacao ? ' • ' : ''}
                          {q.observacao}
                        </div>
                      )}
                    </blockquote>
                  ))}
                </div>
              )}

              {!readOnly && quoteDraft.id && (
                <div style={{ marginTop: 10, padding: 12, borderRadius: 10, border: `1px solid ${accentHex}44` }}>
                  <input
                    className={styles.input}
                    placeholder="Trecho..."
                    value={quoteDraft.trecho}
                    onChange={(e) => setQuoteDraft({ ...quoteDraft, trecho: e.target.value })}
                    style={{ marginBottom: 8 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className={styles.input}
                      placeholder="Página"
                      value={quoteDraft.pagina}
                      onChange={(e) => setQuoteDraft({ ...quoteDraft, pagina: e.target.value })}
                      style={{ width: 110 }}
                    />
                    <input
                      className={styles.input}
                      placeholder="Observação pessoal..."
                      value={quoteDraft.observacao}
                      onChange={(e) => setQuoteDraft({ ...quoteDraft, observacao: e.target.value })}
                    />
                    <button type="button" onClick={handleSaveQuote} className={styles.btnPrimary} style={{ background: accentHex, borderColor: accentHex }}>
                      Salvar
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 7. Marcadores pessoais */}
            <section>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: accentHex }}>7. Marcadores pessoais</h3>
              {(currentViewFicha.tags || []).length === 0 ? (
                <p className={styles.cardText} style={{ fontSize: '0.86rem' }}>Nenhum marcador adicionado.</p>
              ) : (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {currentViewFicha.tags.map((tag) => (
                    <span
                      key={tag}
                      className={styles.roleTag}
                      style={{ background: `${accentHex}20`, color: accentHex, fontWeight: 600 }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* MODO EDITAR / CRIAR FICHA */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ color: accentHex }}>Identificação da Obra (Catálogo)</strong>
              <button
                type="button"
                onClick={handleLookupBook}
                disabled={lookingUpBook || (!form.titulo.trim() && !form.isbn.trim())}
                className={styles.btnSecondary}
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              >
                <Search size={13} /> {lookingUpBook ? 'Buscando...' : 'Puxar capa e dados (Título ou ISBN)'}
              </button>
            </div>

            {form.capa_url && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 10, background: 'rgba(120,96,70,0.08)' }}>
                <button
                  type="button"
                  onClick={() => setCoverZoomUrl(form.capa_url)}
                  title="Clique para ampliar a capa"
                  style={{
                    padding: 0,
                    border: `2px solid ${accentHex}`,
                    borderRadius: 8,
                    overflow: 'hidden',
                    cursor: 'zoom-in',
                    background: 'transparent',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={form.capa_url}
                    alt={form.titulo || 'Capa'}
                    style={{ width: 64, height: 92, objectFit: 'cover', display: 'block' }}
                  />
                </button>
                <div style={{ fontSize: '0.82rem' }}>
                  <strong style={{ display: 'block', color: accentHex }}>Capa carregada</strong>
                  <span className={styles.cardText}>
                    Clique na capa ao lado para ampliar e conferir se é a edição correta.
                  </span>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              <div className={styles.formGroup} style={{ position: 'relative' }}>
                <label className={styles.label}>Título *</label>
                <input
                  className={styles.input}
                  value={form.titulo}
                  onChange={(e) => {
                    setForm({ ...form, titulo: e.target.value })
                    setShowSuggestions(true)
                  }}
                  placeholder="Digite 4+ letras para sugestões"
                  required
                />
                {showSuggestions && (loadingSuggestions || titleSuggestions.length > 0) && (
                  <div
                    className={styles.card}
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      minWidth: 280,
                      marginTop: 4,
                      maxHeight: 260,
                      overflowY: 'auto',
                      zIndex: 80,
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      background: 'var(--bg-elevated, #1d1612)',
                      border: `1px solid ${accentHex}66`,
                      boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
                    }}
                  >
                    {loadingSuggestions && titleSuggestions.length === 0 && (
                      <div style={{ padding: '8px 10px', fontSize: '0.8rem', opacity: 0.75 }}>
                        Buscando sugestões de livros...
                      </div>
                    )}
                    {titleSuggestions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            titulo: opt.titulo || prev.titulo,
                            subtitulo: opt.subtitulo || prev.subtitulo,
                            autor: opt.autor || prev.autor,
                            editora: opt.editora || prev.editora,
                            ano_publicacao: opt.ano_publicacao || prev.ano_publicacao,
                            isbn: opt.isbn || prev.isbn,
                            sinopse: opt.sinopse || prev.sinopse,
                            genero: opt.genero || prev.genero,
                            idioma_edicao: opt.idioma_edicao || prev.idioma_edicao,
                            num_paginas: opt.num_paginas || prev.num_paginas,
                            capa_url: opt.capa_url || prev.capa_url,
                          }))
                          setShowSuggestions(false)
                          setTitleSuggestions([])
                          setActionMsg('Livro selecionado! Dados e capa preenchidos automaticamente.')
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          textAlign: 'left',
                          padding: '6px 8px',
                          borderRadius: 8,
                          border: 'none',
                          background: 'transparent',
                          color: 'inherit',
                          cursor: 'pointer',
                        }}
                      >
                        {opt.capa_url ? (
                          <img src={opt.capa_url} alt="" style={{ width: 32, height: 46, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                        ) : (
                          <BookOpen size={20} style={{ color: accentHex, flexShrink: 0 }} />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {opt.titulo}
                          </div>
                          <div className={styles.cardText} style={{ fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {opt.autor || 'Autora não informada'} {opt.ano_publicacao ? `• ${opt.ano_publicacao}` : ''}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Subtítulo</label>
                <input
                  className={styles.input}
                  value={form.subtitulo}
                  onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Autor(a) *</label>
                <input
                  className={styles.input}
                  value={form.autor}
                  onChange={(e) => setForm({ ...form, autor: e.target.value })}
                  placeholder="Ex: Jane Austen"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Editora</label>
                <input
                  className={styles.input}
                  value={form.editora}
                  onChange={(e) => setForm({ ...form, editora: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Ano de publicação</label>
                <input
                  className={styles.input}
                  value={form.ano_publicacao}
                  onChange={(e) => setForm({ ...form, ano_publicacao: e.target.value })}
                  placeholder="Ex: 2023"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>ISBN</label>
                <input
                  className={styles.input}
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Gênero</label>
                <input
                  className={styles.input}
                  value={form.genero}
                  onChange={(e) => setForm({ ...form, genero: e.target.value })}
                  placeholder="Ex: Romance"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Subgêneros</label>
                <input
                  className={styles.input}
                  value={form.subgeneros}
                  onChange={(e) => setForm({ ...form, subgeneros: e.target.value })}
                  placeholder="Ex: Época, Clássico"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Idioma original</label>
                <input
                  className={styles.input}
                  value={form.idioma_original}
                  onChange={(e) => setForm({ ...form, idioma_original: e.target.value })}
                  placeholder="Ex: Inglês"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Idioma da edição</label>
                <input
                  className={styles.input}
                  value={form.idioma_edicao}
                  onChange={(e) => setForm({ ...form, idioma_edicao: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nº de páginas</label>
                <input
                  type="number"
                  min="0"
                  className={styles.input}
                  value={form.num_paginas}
                  onChange={(e) => setForm({ ...form, num_paginas: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Formato</label>
                <select
                  className={styles.select}
                  value={form.formato}
                  onChange={(e) => setForm({ ...form, formato: e.target.value })}
                >
                  {FORMATO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Sinopse</label>
              <textarea
                className={styles.textarea}
                rows={2}
                value={form.sinopse}
                onChange={(e) => setForm({ ...form, sinopse: e.target.value })}
              />
            </div>

            <strong style={{ color: accentHex, marginTop: 4 }}>Informações da Leitura</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Status</label>
                <select
                  className={styles.select}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Página atual ({progressoAtual}%)</label>
                <input
                  type="number"
                  min="0"
                  className={styles.input}
                  value={form.pagina_atual}
                  onChange={(e) => setForm({ ...form, pagina_atual: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Data de início</label>
                <input
                  type="date"
                  className={styles.input}
                  value={form.data_inicio}
                  onChange={(e) => setForm({ ...form, data_inicio: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Data de conclusão</label>
                <input
                  type="date"
                  className={styles.input}
                  value={form.data_conclusao}
                  onChange={(e) => setForm({ ...form, data_conclusao: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Leituras realizadas</label>
                <input
                  type="number"
                  min="1"
                  className={styles.input}
                  value={form.qtd_leituras}
                  onChange={(e) => setForm({ ...form, qtd_leituras: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Privacidade da ficha</label>
                <select
                  className={styles.select}
                  value={form.privacidade}
                  onChange={(e) => setForm({ ...form, privacidade: e.target.value })}
                >
                  {PRIVACIDADE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <strong style={{ color: accentHex, marginTop: 4 }}>Avaliação Pessoal &amp; Resenha</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <div>
                <label className={styles.label}>Nota geral (0–5)</label>
                <StarRow value={form.nota_geral} onChange={(v) => setForm({ ...form, nota_geral: v })} accent={accentHex} size={18} />
              </div>
              <div>
                <label className={styles.label}>Escrita (opcional)</label>
                <StarRow value={form.nota_escrita} onChange={(v) => setForm({ ...form, nota_escrita: v })} accent={accentHex} size={15} />
              </div>
              <div>
                <label className={styles.label}>Personagens (opcional)</label>
                <StarRow value={form.nota_personagens} onChange={(v) => setForm({ ...form, nota_personagens: v })} accent={accentHex} size={15} />
              </div>
              <div>
                <label className={styles.label}>Enredo (opcional)</label>
                <StarRow value={form.nota_enredo} onChange={(v) => setForm({ ...form, nota_enredo: v })} accent={accentHex} size={15} />
              </div>
              <div>
                <label className={styles.label}>Ritmo (opcional)</label>
                <StarRow value={form.nota_ritmo} onChange={(v) => setForm({ ...form, nota_ritmo: v })} accent={accentHex} size={15} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Resenha pessoal</label>
              <textarea
                className={styles.textarea}
                rows={3}
                value={form.resenha}
                onChange={(e) => setForm({ ...form, resenha: e.target.value })}
                placeholder="Escreva sua resenha completa..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Personagem favorito</label>
                <input
                  className={styles.input}
                  value={form.personagem_favorito}
                  onChange={(e) => setForm({ ...form, personagem_favorito: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Personagem menos favorito</label>
                <input
                  className={styles.input}
                  value={form.personagem_menos_favorito}
                  onChange={(e) => setForm({ ...form, personagem_menos_favorito: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Casal favorito</label>
                <input
                  className={styles.input}
                  value={form.casal_favorito}
                  onChange={(e) => setForm({ ...form, casal_favorito: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Momento favorito</label>
                <input
                  className={styles.input}
                  value={form.momento_favorito}
                  onChange={(e) => setForm({ ...form, momento_favorito: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Impressões gerais</label>
              <input
                className={styles.input}
                value={form.impressoes_gerais}
                onChange={(e) => setForm({ ...form, impressoes_gerais: e.target.value })}
              />
            </div>

            {/* Citações favoritas */}
            <div>
              <strong style={{ color: accentHex, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Quote size={14} /> Citações favoritas
              </strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 1fr auto', gap: 8, marginTop: 8 }}>
                <input
                  className={styles.input}
                  placeholder="Trecho do livro..."
                  value={quoteDraft.trecho}
                  onChange={(e) => setQuoteDraft({ ...quoteDraft, trecho: e.target.value })}
                />
                <input
                  className={styles.input}
                  placeholder="Pág."
                  value={quoteDraft.pagina}
                  onChange={(e) => setQuoteDraft({ ...quoteDraft, pagina: e.target.value })}
                />
                <input
                  className={styles.input}
                  placeholder="Observação pessoal..."
                  value={quoteDraft.observacao}
                  onChange={(e) => setQuoteDraft({ ...quoteDraft, observacao: e.target.value })}
                />
                <button type="button" onClick={handleSaveQuote} className={styles.btnSecondary}>
                  <Plus size={14} /> {quoteDraft.id ? 'Atualizar' : 'Adicionar'}
                </button>
              </div>
              {(form.citacoes || []).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {form.citacoes.map((q) => (
                    <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', padding: '6px 10px', borderRadius: 8, background: 'rgba(120,96,70,0.08)' }}>
                      <span>“{q.trecho}” {q.pagina ? `(p. ${q.pagina})` : ''}</span>
                      <button type="button" onClick={() => handleDeleteQuote(q.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Marcadores pessoais */}
            <div>
              <strong style={{ color: accentHex, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Tag size={14} /> Marcadores pessoais
              </strong>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input
                  className={styles.input}
                  placeholder="Digite uma tag personalizada e pressione Enter..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(tagInput)
                    }
                  }}
                />
                <button type="button" onClick={() => addTag(tagInput)} className={styles.btnSecondary}>
                  Adicionar tag
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {TAG_SUGESTOES.map((sug) => {
                  const active = (form.tags || []).includes(sug)
                  return (
                    <button
                      key={sug}
                      type="button"
                      onClick={() =>
                        active
                          ? setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== sug) }))
                          : addTag(sug)
                      }
                      className={active ? styles.btnPrimary : styles.btnSecondary}
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.75rem',
                        ...(active ? { background: accentHex, borderColor: accentHex } : {}),
                      }}
                    >
                      #{sug}
                    </button>
                  )
                })}
              </div>
              {(form.tags || []).filter((t) => !TAG_SUGESTOES.includes(t)).length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {form.tags
                    .filter((t) => !TAG_SUGESTOES.includes(t))
                    .map((t) => (
                      <span
                        key={t}
                        className={styles.roleTag}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${accentHex}22`, color: accentHex }}
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, tags: prev.tags.filter((x) => x !== t) }))}
                          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
              {ficha && (
                <button type="button" onClick={() => setMode('view')} className={styles.btnSecondary}>
                  Cancelar
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} style={{ background: accentHex, borderColor: accentHex }}>
                Salvar Ficha Literária
              </button>
            </div>
          </form>
        )}
      </div>

      {coverZoomUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            e.stopPropagation()
            setCoverZoomUrl('')
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            cursor: 'zoom-out',
          }}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '88vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setCoverZoomUrl('')}
              aria-label="Fechar ampliação da capa"
              style={{
                position: 'absolute',
                top: -12,
                right: -12,
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '2px solid #fff',
                background: accentHex,
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
            <img
              src={coverZoomUrl}
              alt="Capa ampliada"
              style={{
                maxWidth: '85vw',
                maxHeight: '82vh',
                borderRadius: 12,
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
                display: 'block',
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

