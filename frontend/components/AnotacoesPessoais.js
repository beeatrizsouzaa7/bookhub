import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import {
  BookOpen,
  Feather,
  Heart,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  List,
  Lock,
  Pencil,
  Pin,
  Plus,
  Quote,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import styles from '../styles/hub.module.css'

export const ANOTACAO_CATEGORIAS = [
  {
    id: 'diario_leitura',
    label: 'Diário de leitura',
    desc: 'Impressões, capítulos, expectativas e pensamentos durante a leitura.',
    cor: '#9E4B28',
    icon: BookOpen,
  },
  {
    id: 'frases_favoritas',
    label: 'Frases favoritas',
    desc: 'Trechos marcantes com obra, autora e página.',
    cor: '#B47B38',
    icon: Quote,
  },
  {
    id: 'ideias_inspiracoes',
    label: 'Ideias e inspirações',
    desc: 'Enredos, personagens, nomes e projetos criativos.',
    cor: '#4A6B5D',
    icon: Lightbulb,
  },
  {
    id: 'diario_pessoal',
    label: 'Diário pessoal',
    desc: 'Acontecimentos, sentimentos e reflexões do cotidiano.',
    cor: '#7D3B56',
    icon: Feather,
  },
  {
    id: 'teorias_literarias',
    label: 'Teorias literárias',
    desc: 'Suspeitas, previsões, pistas e teorias sobre histórias.',
    cor: '#50637A',
    icon: Sparkles,
  },
  {
    id: 'listas_pessoais',
    label: 'Listas pessoais',
    desc: 'Livros desejados, autoras favoritas e metas literárias.',
    cor: '#6D4C41',
    icon: List,
  },
]

const NOTE_COLORS = ['#9E4B28', '#B47B38', '#4A6B5D', '#7D3B56', '#50637A', '#6D4C41']

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function formatNoteDate(val) {
  if (!val) return ''
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function compressNoteImage(file, maxWidth = 900) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      const raw = String(reader.result || '')
      const img = new window.Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round((img.width || maxWidth) * scale)
        canvas.height = Math.round((img.height || maxWidth) * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return resolve(raw)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = () => resolve(raw)
      img.src = raw
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}

export default function AnotacoesPessoais({ user }) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategoria, setSelectedCategoria] = useState('todas')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('updated_desc')
  const [viewScope, setViewScope] = useState('todas') // 'todas' | 'favoritas'

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingNoteId, setEditingNoteId] = useState(null)
  const [draft, setDraft] = useState({
    titulo: '',
    conteudo: '',
    categoria: 'diario_leitura',
    etiquetas: [],
    cor: '#9E4B28',
    imagens: [],
    favorita: false,
    fixada: false,
    livro_titulo: '',
    livro_autora: '',
    livro_pagina: '',
    created_at: null,
    updated_at: null,
  })
  const [tagInput, setTagInput] = useState('')
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [listItemInput, setListItemInput] = useState('')
  const [autosaveStatus, setAutosaveStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const editorRef = useRef(null)
  const autosaveTimerRef = useRef(null)

  const storageKey = user?.id ? `hub_anotacoes_pessoais_${user.id}` : null

  const persistLocal = (list) => {
    if (!storageKey) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(list))
    } catch (_) {}
  }

  useEffect(() => {
    if (!user?.id) {
      setNotes([])
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)

    const load = async () => {
      try {
        const res = await axios.get('/anotacoes')
        if (!active) return
        if (Array.isArray(res.data)) {
          setNotes(res.data)
          persistLocal(res.data)
          setLoading(false)
          return
        }
      } catch (_) {
        // Fallback para cache privado da própria usuária se API estiver offline
      }

      if (!active) return
      try {
        const raw = localStorage.getItem(storageKey)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) setNotes(parsed)
        } else {
          setNotes([])
        }
      } catch (_) {
        setNotes([])
      } finally {
        setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [user?.id])

  const openNewEditor = (presetCategoria = 'diario_leitura') => {
    const catObj = ANOTACAO_CATEGORIAS.find((c) => c.id === presetCategoria) || ANOTACAO_CATEGORIAS[0]
    setEditingNoteId(null)
    setDraft({
      titulo: '',
      conteudo: '',
      categoria: catObj.id,
      etiquetas: [],
      cor: catObj.cor,
      imagens: [],
      favorita: false,
      fixada: false,
      livro_titulo: '',
      livro_autora: '',
      livro_pagina: '',
      created_at: null,
      updated_at: null,
    })
    setTagInput('')
    setImageUrlInput('')
    setAutosaveStatus('')
    setEditorOpen(true)
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = ''
    }, 30)
  }

  const openEditEditor = (note) => {
    setEditingNoteId(note.id)
    setDraft({
      titulo: note.titulo || '',
      conteudo: note.conteudo || '',
      categoria: note.categoria || 'diario_leitura',
      etiquetas: Array.isArray(note.etiquetas) ? note.etiquetas : [],
      cor: note.cor || '#9E4B28',
      imagens: Array.isArray(note.imagens) ? note.imagens : [],
      favorita: Boolean(note.favorita),
      fixada: Boolean(note.fixada),
      livro_titulo: note.livro_titulo || '',
      livro_autora: note.livro_autora || '',
      livro_pagina: note.livro_pagina || '',
      created_at: note.created_at || null,
      updated_at: note.updated_at || null,
    })
    setTagInput('')
    setImageUrlInput('')
    setAutosaveStatus('')
    setEditorOpen(true)
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = note.conteudo || ''
    }, 30)
  }

  const saveNotePayload = async (payload, isAuto = false) => {
    if (!user?.id || !payload.titulo.trim()) return null
    if (!isAuto) setSaving(true)
    const nowIso = new Date().toISOString()

    try {
      let savedNote
      if (editingNoteId) {
        try {
          const res = await axios.put(`/anotacoes/${editingNoteId}`, payload)
          savedNote = res.data
        } catch (_) {
          savedNote = {
            ...payload,
            id: editingNoteId,
            id_usuario: user.id,
            created_at: payload.created_at || nowIso,
            updated_at: nowIso,
          }
        }
        setNotes((prev) => {
          const next = prev.map((n) => (n.id === editingNoteId ? savedNote : n))
          persistLocal(next)
          return next
        })
      } else {
        try {
          const res = await axios.post('/anotacoes', payload)
          savedNote = res.data
        } catch (_) {
          savedNote = {
            ...payload,
            id: Date.now(),
            id_usuario: user.id,
            created_at: nowIso,
            updated_at: nowIso,
          }
        }
        setEditingNoteId(savedNote.id)
        setNotes((prev) => {
          const next = [savedNote, ...prev]
          persistLocal(next)
          return next
        })
      }

      setDraft((prev) => ({
        ...prev,
        created_at: savedNote.created_at || prev.created_at || nowIso,
        updated_at: savedNote.updated_at || nowIso,
      }))
      const hhmm = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      setAutosaveStatus(isAuto ? `Salvo automaticamente às ${hhmm}` : `Salvo às ${hhmm}`)
      return savedNote
    } finally {
      if (!isAuto) setSaving(false)
    }
  }

  // Salvamento automático (autosave) enquanto edita uma anotação com título preenchido
  useEffect(() => {
    if (!editorOpen || !editingNoteId || !draft.titulo.trim()) return
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current)
    autosaveTimerRef.current = setTimeout(() => {
      saveNotePayload(draft, true)
    }, 850)
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current)
    }
  }, [
    editorOpen,
    editingNoteId,
    draft.titulo,
    draft.conteudo,
    draft.categoria,
    draft.etiquetas,
    draft.cor,
    draft.imagens,
    draft.favorita,
    draft.fixada,
    draft.livro_titulo,
    draft.livro_autora,
    draft.livro_pagina,
  ])

  const toggleQuickFlag = async (note, field) => {
    const updatedPayload = {
      ...note,
      [field]: !note[field],
    }
    let saved = { ...updatedPayload, updated_at: new Date().toISOString() }
    try {
      const res = await axios.put(`/anotacoes/${note.id}`, updatedPayload)
      if (res.data?.id) saved = res.data
    } catch (_) {}
    setNotes((prev) => {
      const next = prev.map((n) => (n.id === note.id ? saved : n))
      persistLocal(next)
      return next
    })
  }

  const handleDeleteNote = async (noteId) => {
    try {
      await axios.delete(`/anotacoes/${noteId}`)
    } catch (_) {}
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId)
      persistLocal(next)
      return next
    })
  }

  const applyFormat = (cmd, value = null) => {
    if (!editorRef.current) return
    editorRef.current.focus()
    document.execCommand(cmd, false, value)
    setDraft((prev) => ({ ...prev, conteudo: editorRef.current?.innerHTML || '' }))
  }

  const addTag = () => {
    const clean = tagInput.trim().replace(/^#/, '')
    if (!clean) return
    if (!draft.etiquetas.includes(clean)) {
      setDraft((prev) => ({ ...prev, etiquetas: [...prev.etiquetas, clean] }))
    }
    setTagInput('')
  }

  const favoriteNotes = useMemo(() => notes.filter((n) => n.favorita), [notes])
  const recentNotes = useMemo(
    () =>
      [...notes]
        .sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0))
        .slice(0, 3),
    [notes]
  )

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = notes.filter((n) => {
      if (viewScope === 'favoritas' && !n.favorita) return false
      if (selectedCategoria !== 'todas' && n.categoria !== selectedCategoria) return false
      if (q) {
        const titleMatch = (n.titulo || '').toLowerCase().includes(q)
        const contentMatch = stripHtml(n.conteudo).toLowerCase().includes(q)
        const tagMatch = (n.etiquetas || []).some((t) => t.toLowerCase().includes(q))
        const bookMatch = (n.livro_titulo || '').toLowerCase().includes(q)
        if (!titleMatch && !contentMatch && !tagMatch && !bookMatch) return false
      }
      return true
    })

    list.sort((a, b) => {
      if (Boolean(b.fixada) !== Boolean(a.fixada)) return b.fixada ? 1 : -1
      if (sortBy === 'created_desc') {
        return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      }
      if (sortBy === 'created_asc') {
        return new Date(a.created_at || 0) - new Date(b.created_at || 0)
      }
      return new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0)
    })

    return list
  }, [notes, viewScope, selectedCategoria, searchQuery, sortBy])

  if (!user?.id) {
    return (
      <section className={styles.feedPostCard} style={{ textAlign: 'center', padding: 32 }}>
        <Lock size={28} style={{ color: '#9E4B28', marginBottom: 10 }} />
        <h2 className={styles.cardTitle}>Anotações Pessoais</h2>
        <p className={styles.cardText} style={{ maxWidth: 420, margin: '8px auto 0' }}>
          Faça login na sua conta para acessar seu diário digital privado. Apenas você pode visualizar, editar ou excluir suas anotações.
        </p>
      </section>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Cabeçalho compacto + Indicadores dinâmicos */}
      <section className={styles.feedPostCard} style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#C67D53', fontWeight: 700, marginBottom: 2 }}>
              <Lock size={11} /> Espaço privado • somente você
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.38rem', margin: 0 }}>Anotações Pessoais</h1>
              <span className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                Seu diário literário particular para ideias, leituras e reflexões.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openNewEditor(selectedCategoria !== 'todas' ? selectedCategoria : 'diario_leitura')}
            className={styles.btnPrimary}
            style={{ padding: '8px 16px', fontSize: '0.84rem', whiteSpace: 'nowrap' }}
          >
            <Plus size={15} /> Nova anotação
          </button>
        </div>

        {/* Indicadores dinâmicos */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: 'rgba(120, 96, 70, 0.06)', border: '1px solid rgba(120, 96, 70, 0.14)' }}>
            <span className={styles.cardText} style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Feather size={13} style={{ color: '#C67D53' }} /> Total de anotações
            </span>
            <strong style={{ fontSize: '1rem', color: '#C67D53' }}>{notes.length}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: 'rgba(120, 96, 70, 0.06)', border: '1px solid rgba(120, 96, 70, 0.14)' }}>
            <span className={styles.cardText} style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Heart size={13} color="#ef4444" fill="#ef4444" /> Favoritas
            </span>
            <strong style={{ fontSize: '1rem', color: '#ef4444' }}>{favoriteNotes.length}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: 'rgba(120, 96, 70, 0.06)', border: '1px solid rgba(120, 96, 70, 0.14)' }}>
            <span className={styles.cardText} style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Layers size={13} style={{ color: '#B47B38' }} /> Categorias
            </span>
            <strong style={{ fontSize: '1rem', color: '#B47B38' }}>{ANOTACAO_CATEGORIAS.length}</strong>
          </div>
        </div>
      </section>

      {/* Layout principal: Menu lateral + Área de anotações */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'flex-start',
        }}
      >
        {/* Menu lateral de categorias */}
        <aside
          className={styles.feedPostCard}
          style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 220px', maxWidth: 260 }}
        >
          <span className={styles.cardText} style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '4px 8px' }}>
            Categorias
          </span>

          <button
            type="button"
            onClick={() => {
              setViewScope('todas')
              setSelectedCategoria('todas')
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 10,
              border: 'none',
              background: viewScope === 'todas' && selectedCategoria === 'todas' ? 'rgba(198, 125, 83, 0.16)' : 'transparent',
              color: viewScope === 'todas' && selectedCategoria === 'todas' ? '#C67D53' : 'inherit',
              fontWeight: viewScope === 'todas' && selectedCategoria === 'todas' ? 700 : 500,
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Layers size={15} /> Todas as anotações
            </span>
            <span className={styles.roleTag} style={{ fontSize: '0.7rem' }}>{notes.length}</span>
          </button>

          {ANOTACAO_CATEGORIAS.map((cat) => {
            const Icon = cat.icon
            const count = notes.filter((n) => n.categoria === cat.id).length
            const active = viewScope === 'todas' && selectedCategoria === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setViewScope('todas')
                  setSelectedCategoria(cat.id)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: 'none',
                  background: active ? `${cat.cor}22` : 'transparent',
                  color: active ? cat.cor : 'inherit',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Icon size={15} style={{ color: cat.cor, flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.label}</span>
                </span>
                <span className={styles.roleTag} style={{ fontSize: '0.7rem' }}>{count}</span>
              </button>
            )
          })}

          <div style={{ borderTop: '1px solid rgba(120, 96, 70, 0.16)', margin: '4px 0' }} />

          <button
            type="button"
            onClick={() => {
              setSelectedCategoria('todas')
              setViewScope('favoritas')
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 10,
              border: 'none',
              background: viewScope === 'favoritas' ? 'rgba(239, 68, 68, 0.14)' : 'transparent',
              color: viewScope === 'favoritas' ? '#ef4444' : 'inherit',
              fontWeight: viewScope === 'favoritas' ? 700 : 500,
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Heart size={15} color="#ef4444" fill={viewScope === 'favoritas' ? '#ef4444' : 'none'} /> Favoritas
            </span>
            <span className={styles.roleTag} style={{ fontSize: '0.7rem' }}>{favoriteNotes.length}</span>
          </button>
        </aside>

        {/* Área principal (barra única de busca/filtros + acesso rápido favoritas + grid de cards) */}
        <div style={{ flex: '999 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Barra única de pesquisa e filtros */}
          <section className={styles.feedPostCard} style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#8A7E72' }} />
                <input
                  className={styles.input}
                  style={{ paddingLeft: 32, fontSize: '0.84rem' }}
                  placeholder="Pesquisar pelo título ou conteúdo..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className={styles.select}
                value={selectedCategoria}
                onChange={(e) => {
                  setViewScope('todas')
                  setSelectedCategoria(e.target.value)
                }}
                style={{ width: 'auto', fontSize: '0.82rem' }}
              >
                <option value="todas">Todas as categorias</option>
                {ANOTACAO_CATEGORIAS.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <select
                className={styles.select}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ width: 'auto', fontSize: '0.82rem' }}
              >
                <option value="updated_desc">Últimas atualizações</option>
                <option value="created_desc">Mais recentes</option>
                <option value="created_asc">Mais antigas</option>
              </select>
            </div>
          </section>

          {/* Acesso rápido às favoritas (sem duplicar registros) */}
          {favoriteNotes.length > 0 && viewScope !== 'favoritas' && (
            <section className={styles.feedPostCard} style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
                  <Heart size={14} color="#ef4444" fill="#ef4444" /> Acesso rápido às favoritas
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoria('todas')
                    setViewScope('favoritas')
                  }}
                  className={styles.btnSecondary}
                  style={{ padding: '3px 10px', fontSize: '0.72rem' }}
                >
                  Ver todas ({favoriteNotes.length})
                </button>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {favoriteNotes.slice(0, 4).map((fn) => (
                  <button
                    key={fn.id}
                    type="button"
                    onClick={() => openEditEditor(fn)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(120, 96, 70, 0.22)',
                      borderLeft: `3px solid ${fn.cor || '#9E4B28'}`,
                      background: 'rgba(120, 96, 70, 0.05)',
                      color: 'inherit',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {fn.titulo}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Área principal dos cards */}
          <section className={styles.feedPostCard} style={{ padding: 18 }}>
            {loading ? (
              <p className={styles.cardText}>Carregando suas anotações privadas...</p>
            ) : filteredNotes.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '38px 18px',
                  borderRadius: 14,
                  border: '1px dashed rgba(198, 125, 83, 0.32)',
                  background: 'rgba(158, 75, 40, 0.03)',
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    margin: '0 auto 12px',
                    borderRadius: '50%',
                    background: 'rgba(198, 125, 83, 0.14)',
                    border: '1px solid rgba(198, 125, 83, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#C67D53',
                  }}
                >
                  <Feather size={24} />
                </div>
                <h3 className={styles.cardTitle} style={{ margin: '0 0 6px' }}>
                  {notes.length === 0 ? 'Seu diário literário aguarda a primeira página' : 'Nenhuma anotação encontrada'}
                </h3>
                <p className={styles.cardText} style={{ maxWidth: 420, margin: '0 auto', fontSize: '0.86rem', lineHeight: 1.5 }}>
                  {notes.length === 0
                    ? 'Guarde impressões de leitura, frases inesquecíveis, teorias e pensamentos do seu dia em um espaço só seu.'
                    : 'Tente ajustar o termo pesquisado ou selecionar outra categoria no menu ao lado.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
                {filteredNotes.map((note) => {
                  const cat = ANOTACAO_CATEGORIAS.find((c) => c.id === note.categoria) || ANOTACAO_CATEGORIAS[0]
                  const noteColor = note.cor || cat.cor
                  const previewText = stripHtml(note.conteudo)
                  return (
                    <article
                      key={note.id}
                      onClick={() => openEditEditor(note)}
                      style={{
                        padding: 15,
                        borderRadius: 14,
                        border: '1px solid rgba(120, 96, 70, 0.22)',
                        borderTop: `3px solid ${noteColor}`,
                        background: 'rgba(120, 96, 70, 0.04)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span
                          className={styles.roleTag}
                          style={{ background: `${noteColor}22`, color: noteColor, fontSize: '0.7rem' }}
                        >
                          {cat.label}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            title={note.fixada ? 'Desafixar do topo' : 'Fixar no topo'}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleQuickFlag(note, 'fixada')
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 4,
                              color: note.fixada ? noteColor : '#8A7E72',
                            }}
                          >
                            <Pin size={14} />
                          </button>
                          <button
                            type="button"
                            title={note.favorita ? 'Remover dos favoritos' : 'Favoritar'}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleQuickFlag(note, 'favorita')
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 4,
                              color: note.favorita ? '#ef4444' : '#8A7E72',
                            }}
                          >
                            <Heart size={14} fill={note.favorita ? '#ef4444' : 'none'} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <strong style={{ fontSize: '1rem', display: 'block', lineHeight: 1.3 }}>{note.titulo}</strong>
                        {note.livro_titulo && (
                          <span className={styles.cardText} style={{ fontSize: '0.76rem', display: 'block', marginTop: 3 }}>
                            📖 {note.livro_titulo}
                            {note.livro_autora ? ` — ${note.livro_autora}` : ''}
                            {note.livro_pagina ? ` (pág. ${note.livro_pagina})` : ''}
                          </span>
                        )}
                      </div>

                      {previewText && (
                        <p
                          className={styles.cardText}
                          style={{
                            margin: 0,
                            fontSize: '0.83rem',
                            lineHeight: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {previewText}
                        </p>
                      )}

                      {Array.isArray(note.imagens) && note.imagens.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {note.imagens.slice(0, 3).map((imgUrl, idx) => (
                            <img
                              key={idx}
                              src={imgUrl}
                              alt="Anexo da anotação"
                              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8, border: '1px solid rgba(120,96,70,0.25)' }}
                            />
                          ))}
                        </div>
                      )}

                      {Array.isArray(note.etiquetas) && note.etiquetas.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {note.etiquetas.map((t) => (
                            <span key={t} className={styles.roleTag} style={{ fontSize: '0.68rem' }}>
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}

                      <div
                        style={{
                          marginTop: 'auto',
                          paddingTop: 8,
                          borderTop: '1px solid rgba(120, 96, 70, 0.14)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.72rem',
                        }}
                      >
                        <span className={styles.cardText}>
                          {formatNoteDate(note.updated_at || note.created_at)}
                        </span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              openEditEditor(note)
                            }}
                            className={styles.btnSecondary}
                            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                          >
                            <Pencil size={12} /> Editar
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteNote(note.id)
                            }}
                            className={styles.btnSecondary}
                            style={{ padding: '4px 8px', fontSize: '0.72rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal do Editor de Anotações */}
      {editorOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 9, 6, 0.76)',
            backdropFilter: 'blur(4px)',
            zIndex: 1350,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setEditorOpen(false)}
        >
          <form
            className={styles.card}
            style={{
              width: '100%',
              maxWidth: 740,
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
              borderRadius: 16,
              background: 'var(--bg-elevated, #1d1612)',
              borderTop: `4px solid ${draft.cor}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault()
              if (!draft.titulo.trim()) return
              await saveNotePayload(draft, false)
              setEditorOpen(false)
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '1.08rem' }}>
                  {draft.categoria === 'frases_favoritas'
                    ? editingNoteId ? 'Editar Frase Favorita' : 'Salvar Frase Favorita'
                    : draft.categoria === 'diario_leitura'
                    ? editingNoteId ? 'Editar Diário de Leitura' : 'Registro no Diário de Leitura'
                    : draft.categoria === 'ideias_inspiracoes'
                    ? editingNoteId ? 'Editar Ideia e Inspiração' : 'Nova Ideia ou Inspiração'
                    : draft.categoria === 'diario_pessoal'
                    ? editingNoteId ? 'Editar Página do Diário' : 'Página do Diário Pessoal'
                    : draft.categoria === 'teorias_literarias'
                    ? editingNoteId ? 'Editar Teoria Literária' : 'Nova Teoria Literária'
                    : editingNoteId ? 'Editar Lista Pessoal' : 'Nova Lista Pessoal'}
                </strong>
                {autosaveStatus && (
                  <span style={{ fontSize: '0.74rem', color: '#22c55e' }}>• {autosaveStatus}</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, fixada: !prev.fixada }))}
                  className={draft.fixada ? styles.btnPrimary : styles.btnSecondary}
                  style={{ padding: '5px 10px', fontSize: '0.76rem', ...(draft.fixada ? { background: draft.cor, borderColor: draft.cor } : {}) }}
                >
                  <Pin size={13} /> {draft.fixada ? 'Fixada' : 'Fixar'}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, favorita: !prev.favorita }))}
                  className={styles.btnSecondary}
                  style={{ padding: '5px 10px', fontSize: '0.76rem', color: draft.favorita ? '#ef4444' : 'inherit' }}
                >
                  <Heart size={13} fill={draft.favorita ? '#ef4444' : 'none'} /> {draft.favorita ? 'Favorita' : 'Favoritar'}
                </button>
                <button type="button" onClick={() => setEditorOpen(false)} className={styles.btnSecondary} style={{ padding: '5px 8px' }}>
                  <X size={15} />
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(180px, 1fr)', gap: 12 }}>
              <div>
                <label className={styles.label}>
                  {draft.categoria === 'frases_favoritas'
                    ? 'Resumo ou tema da frase *'
                    : draft.categoria === 'listas_pessoais'
                    ? 'Nome da lista *'
                    : draft.categoria === 'diario_pessoal'
                    ? 'Título da página *'
                    : 'Título *'}
                </label>
                <input
                  className={styles.input}
                  placeholder={
                    draft.categoria === 'frases_favoritas'
                      ? 'Ex: Sobre a coragem de continuar...'
                      : draft.categoria === 'listas_pessoais'
                      ? 'Ex: Livros desejados para 2026...'
                      : draft.categoria === 'diario_pessoal'
                      ? 'Ex: Uma tarde chuvosa e tranquila...'
                      : draft.categoria === 'teorias_literarias'
                      ? 'Ex: A verdadeira identidade do herdeiro...'
                      : 'Dê um título à sua anotação...'
                  }
                  value={draft.titulo}
                  onChange={(e) => setDraft((prev) => ({ ...prev, titulo: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className={styles.label}>Categoria</label>
                <select
                  className={styles.select}
                  value={draft.categoria}
                  onChange={(e) => {
                    const cat = ANOTACAO_CATEGORIAS.find((c) => c.id === e.target.value)
                    setDraft((prev) => ({ ...prev, categoria: e.target.value, cor: cat?.cor || prev.cor }))
                  }}
                >
                  {ANOTACAO_CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Campos específicos por categoria */}
            {draft.categoria === 'diario_leitura' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <div>
                  <label className={styles.label}>Livro que está lendo</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Orgulho e Preconceito"
                    value={draft.livro_titulo}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_titulo: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Autora / Autor</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Jane Austen"
                    value={draft.livro_autora}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_autora: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Capítulo ou Página atual</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Cap. 14 / Pág. 120"
                    value={draft.livro_pagina}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_pagina: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {draft.categoria === 'frases_favoritas' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <div>
                  <label className={styles.label}>Título da obra *</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: A Hora da Estrela"
                    value={draft.livro_titulo}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_titulo: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Autora / Autor</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Clarice Lispector"
                    value={draft.livro_autora}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_autora: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Página</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: 42"
                    value={draft.livro_pagina}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_pagina: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {draft.categoria === 'ideias_inspiracoes' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <div>
                  <label className={styles.label}>Tipo de ideia</label>
                  <select
                    className={styles.select}
                    value={draft.livro_autora || 'Enredo'}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_autora: e.target.value }))}
                  >
                    <option value="Enredo">Enredo</option>
                    <option value="Personagem">Personagem</option>
                    <option value="Nome / Título">Nome / Título</option>
                    <option value="Cenário / Mundo">Cenário / Mundo</option>
                    <option value="Projeto criativo">Projeto criativo</option>
                  </select>
                </div>
                <div>
                  <label className={styles.label}>Projeto ou história relacionada</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Conto de Fantasia, Romance..."
                    value={draft.livro_titulo}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_titulo: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {draft.categoria === 'diario_pessoal' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <div>
                  <label className={styles.label}>Momento do dia</label>
                  <select
                    className={styles.select}
                    value={draft.livro_pagina || 'Noite'}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_pagina: e.target.value }))}
                  >
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                    <option value="Madrugada">Madrugada</option>
                  </select>
                </div>
                <div>
                  <label className={styles.label}>Como estou me sentindo</label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {['🌿 Calma', '✨ Inspirada', '💭 Reflexiva', '☀️ Grata', '🌧️ Sensível'].map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, livro_autora: prev.livro_autora === mood ? '' : mood }))}
                        className={draft.livro_autora === mood ? styles.btnPrimary : styles.btnSecondary}
                        style={{
                          padding: '4px 9px',
                          fontSize: '0.74rem',
                          ...(draft.livro_autora === mood ? { background: draft.cor, borderColor: draft.cor } : {}),
                        }}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {draft.categoria === 'teorias_literarias' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <div>
                  <label className={styles.label}>Obra ou Série</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Trilogia da Neblina"
                    value={draft.livro_titulo}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_titulo: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Personagens envolvidos</label>
                  <input
                    className={styles.input}
                    placeholder="Ex: Helena e Arthur"
                    value={draft.livro_autora}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_autora: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={styles.label}>Nível de certeza</label>
                  <select
                    className={styles.select}
                    value={draft.livro_pagina || 'Suspeita forte'}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_pagina: e.target.value }))}
                  >
                    <option value="Palpite">Palpite</option>
                    <option value="Suspeita forte">Suspeita forte</option>
                    <option value="Quase certeza">Quase certeza</option>
                  </select>
                </div>
              </div>
            )}

            {draft.categoria === 'listas_pessoais' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <label className={styles.label}>Tipo de lista</label>
                  <select
                    className={styles.select}
                    value={draft.livro_titulo || 'Livros desejados'}
                    onChange={(e) => setDraft((prev) => ({ ...prev, livro_titulo: e.target.value }))}
                  >
                    <option value="Livros desejados">Livros desejados</option>
                    <option value="Autoras favoritas">Autoras favoritas</option>
                    <option value="Personagens preferidos">Personagens preferidos</option>
                    <option value="Metas literárias">Metas literárias</option>
                    <option value="Lista personalizada">Lista personalizada</option>
                  </select>
                </div>
                <div>
                  <label className={styles.label}>Adicionar item rápido à lista</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className={styles.input}
                      placeholder="Ex: Ler 12 clássicos neste ano..."
                      value={listItemInput}
                      onChange={(e) => setListItemInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          if (!listItemInput.trim()) return
                          if (editorRef.current) {
                            const li = `<li>☐ ${listItemInput.trim()}</li>`
                            const current = editorRef.current.innerHTML || ''
                            const nextHtml = current.includes('</ul>')
                              ? current.replace('</ul>', `${li}</ul>`)
                              : `${current}<ul>${li}</ul>`
                            editorRef.current.innerHTML = nextHtml
                            setDraft((prev) => ({ ...prev, conteudo: nextHtml }))
                          }
                          setListItemInput('')
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!listItemInput.trim()) return
                        if (editorRef.current) {
                          const li = `<li>☐ ${listItemInput.trim()}</li>`
                          const current = editorRef.current.innerHTML || ''
                          const nextHtml = current.includes('</ul>')
                            ? current.replace('</ul>', `${li}</ul>`)
                            : `${current}<ul>${li}</ul>`
                          editorRef.current.innerHTML = nextHtml
                          setDraft((prev) => ({ ...prev, conteudo: nextHtml }))
                        }
                        setListItemInput('')
                      }}
                      className={styles.btnSecondary}
                      style={{ padding: '6px 12px', whiteSpace: 'nowrap' }}
                    >
                      <Plus size={14} /> Item
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Barra de formatação + editor de texto rico (adaptado ao tipo de anotação) */}
            <div>
              <label className={styles.label}>
                {draft.categoria === 'frases_favoritas'
                  ? 'Trecho / Citação favorita'
                  : draft.categoria === 'listas_pessoais'
                  ? 'Itens e detalhes da lista'
                  : draft.categoria === 'teorias_literarias'
                  ? 'Pistas e teoria'
                  : 'Conteúdo'}
              </label>
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  flexWrap: 'wrap',
                  padding: '6px 8px',
                  borderRadius: '10px 10px 0 0',
                  border: '1px solid rgba(120, 96, 70, 0.28)',
                  borderBottom: 'none',
                  background: 'rgba(120, 96, 70, 0.08)',
                }}
              >
                <button type="button" onClick={() => applyFormat('bold')} className={styles.btnSecondary} style={{ padding: '4px 9px', fontSize: '0.78rem', fontWeight: 700 }}>Negrito</button>
                <button type="button" onClick={() => applyFormat('italic')} className={styles.btnSecondary} style={{ padding: '4px 9px', fontSize: '0.78rem', fontStyle: 'italic' }}>Itálico</button>
                {draft.categoria !== 'frases_favoritas' && (
                  <>
                    <button type="button" onClick={() => applyFormat('formatBlock', 'h3')} className={styles.btnSecondary} style={{ padding: '4px 9px', fontSize: '0.78rem' }}>Título</button>
                    <button type="button" onClick={() => applyFormat('insertUnorderedList')} className={styles.btnSecondary} style={{ padding: '4px 9px', fontSize: '0.78rem' }}>• Lista</button>
                  </>
                )}
                <button type="button" onClick={() => applyFormat('formatBlock', 'blockquote')} className={styles.btnSecondary} style={{ padding: '4px 9px', fontSize: '0.78rem' }}>Citação</button>
              </div>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={() => setDraft((prev) => ({ ...prev, conteudo: editorRef.current?.innerHTML || '' }))}
                style={{
                  minHeight: draft.categoria === 'frases_favoritas' ? 120 : 170,
                  maxHeight: 300,
                  overflowY: 'auto',
                  padding: 12,
                  borderRadius: '0 0 10px 10px',
                  border: '1px solid rgba(120, 96, 70, 0.28)',
                  borderLeft: draft.categoria === 'frases_favoritas' ? `4px solid ${draft.cor}` : '1px solid rgba(120, 96, 70, 0.28)',
                  fontStyle: draft.categoria === 'frases_favoritas' ? 'italic' : 'normal',
                  background: 'rgba(18, 13, 10, 0.22)',
                  lineHeight: 1.6,
                  fontSize: '0.92rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Imagens (oculto em frases favoritas e listas pessoais) */}
            {draft.categoria !== 'frases_favoritas' && draft.categoria !== 'listas_pessoais' && (
            <div>
              <label className={styles.label}>Imagens (opcional)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <label className={styles.btnSecondary} style={{ cursor: 'pointer', fontSize: '0.8rem', padding: '6px 12px' }}>
                  <ImageIcon size={14} /> Enviar imagem
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      const dataUrl = await compressNoteImage(f)
                      if (dataUrl) {
                        setDraft((prev) => ({ ...prev, imagens: [...prev.imagens, dataUrl] }))
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
                <input
                  className={styles.input}
                  style={{ flex: 1, minWidth: 180, fontSize: '0.82rem' }}
                  placeholder="Ou cole a URL de uma imagem e clique em Adicionar"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!imageUrlInput.trim()) return
                    setDraft((prev) => ({ ...prev, imagens: [...prev.imagens, imageUrlInput.trim()] }))
                    setImageUrlInput('')
                  }}
                  className={styles.btnSecondary}
                  style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                >
                  Adicionar
                </button>
              </div>
              {draft.imagens.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  {draft.imagens.map((url, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <img src={url} alt="Anexo" style={{ width: 68, height: 68, objectFit: 'cover', borderRadius: 8 }} />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, imagens: prev.imagens.filter((_, i) => i !== idx) }))
                        }
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: 'none',
                          background: '#ef4444',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '0.7rem',
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Etiquetas + Cor */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div>
                <label className={styles.label}>Etiquetas personalizadas</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className={styles.input}
                    placeholder="Ex: inspiração, releitura..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                  />
                  <button type="button" onClick={addTag} className={styles.btnSecondary} style={{ padding: '6px 12px' }}>
                    <Tag size={14} />
                  </button>
                </div>
                {draft.etiquetas.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {draft.etiquetas.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, etiquetas: prev.etiquetas.filter((x) => x !== t) }))
                        }
                        className={styles.roleTag}
                        style={{ cursor: 'pointer', border: 'none' }}
                      >
                        #{t} ×
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className={styles.label}>Cor do registro</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {NOTE_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, cor: hex }))}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: hex,
                        border: draft.cor === hex ? '2px solid #fff' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.cor}
                    onChange={(e) => setDraft((prev) => ({ ...prev, cor: e.target.value }))}
                    style={{ width: 32, height: 28, border: 'none', background: 'transparent', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>

            {editingNoteId && (
              <div className={styles.cardText} style={{ fontSize: '0.74rem', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <span>Criada em: {formatNoteDate(draft.created_at)}</span>
                <span>Última atualização: {formatNoteDate(draft.updated_at || draft.created_at)}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 10, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
              <button type="button" onClick={() => setEditorOpen(false)} className={styles.btnSecondary}>
                Fechar
              </button>
              <button type="submit" disabled={saving} className={styles.btnPrimary} style={{ background: draft.cor, borderColor: draft.cor }}>
                {saving ? 'Salvando...' : 'Salvar anotação'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

