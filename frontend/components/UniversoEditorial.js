import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Feather,
  Heart,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import styles from '../styles/hub.module.css'

const EDITORIAL_ACCENTS = ['#9E4B28', '#B47B38', '#4A6B5D', '#7D3B56', '#50637A', '#6D4C41']

function getMonogram(name) {
  return (
    String(name || 'E')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'E'
  )
}

export default function UniversoEditorial({
  editoras = [],
  publicacoes = [],
  edicoes = [],
  isFavorite,
  toggleFavorite,
  isFollowingPerson,
  toggleFollowPerson,
  onSelectEditoraForFeed,
  onOpenAssinatura,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchScope, setSearchScope] = useState('todos') // 'todos' | 'editora' | 'autora' | 'obra'
  const [generoFilter, setGeneroFilter] = useState('Todos')
  const [sortBy, setSortBy] = useState('az') // 'az' | 'recentes'
  const [viewingEditoraId, setViewingEditoraId] = useState(null)

  const editorialPubs = useMemo(
    () => publicacoes.filter((p) => !p.isReaderPost && p.nome_editora !== 'Leitora'),
    [publicacoes]
  )

  const generosDisponiveis = useMemo(() => {
    const set = new Set(['Todos'])
    editorialPubs.forEach((p) => {
      const g = p.categoria || p.tipo
      if (g) set.add(String(g))
    })
    return Array.from(set)
  }, [editorialPubs])

  const enrichedEditoras = useMemo(() => {
    return editoras.map((ed, idx) => {
      const edPubs = editorialPubs.filter(
        (p) =>
          String(p.id_empresa) === String(ed.id) ||
          (p.nome_editora || '').toLowerCase() === (ed.nome || '').toLowerCase()
      )
      const edEdicoes = edicoes.filter((e) => String(e.id_empresa) === String(ed.id))
      const autorasSet = new Set(edPubs.map((p) => p.criador_nome).filter(Boolean))
      const autorasCount = Math.max(autorasSet.size, Number(ed.total_membros || 0))
      const obrasCount = Math.max(edPubs.length, Number(ed.total_publicacoes || 0))
      const generos = Array.from(new Set(edPubs.map((p) => p.categoria || p.tipo).filter(Boolean)))
      const accent = ed.cor_identidade || EDITORIAL_ACCENTS[idx % EDITORIAL_ACCENTS.length]

      return {
        ...ed,
        accent,
        pubs: edPubs,
        edicoes: edEdicoes,
        autoras: Array.from(autorasSet),
        autorasCount,
        obrasCount,
        generos,
      }
    })
  }, [editoras, editorialPubs, edicoes])

  const totalAutoras = useMemo(() => {
    const allAuthors = new Set()
    editorialPubs.forEach((p) => {
      if (p.criador_nome) allAuthors.add(p.criador_nome)
    })
    const sumMembers = editoras.reduce((acc, ed) => acc + Number(ed.total_membros || 0), 0)
    return Math.max(allAuthors.size, sumMembers)
  }, [editoras, editorialPubs])

  const totalObras = useMemo(() => {
    const sumPubs = editoras.reduce((acc, ed) => acc + Number(ed.total_publicacoes || 0), 0)
    return Math.max(editorialPubs.length, sumPubs)
  }, [editoras, editorialPubs])

  const filteredEditoras = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = enrichedEditoras.filter((ed) => {
      if (generoFilter !== 'Todos') {
        const hasGenero = ed.generos.some((g) => g.toLowerCase() === generoFilter.toLowerCase())
        if (!hasGenero) return false
      }
      if (!q) return true

      const matchEditora =
        (ed.nome || '').toLowerCase().includes(q) ||
        (ed.razao_social || '').toLowerCase().includes(q) ||
        (ed.descricao || '').toLowerCase().includes(q)
      const matchAutora = ed.autoras.some((a) => a.toLowerCase().includes(q))
      const matchObra = ed.pubs.some((p) => (p.nome || '').toLowerCase().includes(q))

      if (searchScope === 'editora') return matchEditora
      if (searchScope === 'autora') return matchAutora
      if (searchScope === 'obra') return matchObra
      return matchEditora || matchAutora || matchObra
    })

    const sorted = [...list]
    if (sortBy === 'az') {
      sorted.sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'))
    } else {
      sorted.sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
    }
    return sorted
  }, [enrichedEditoras, generoFilter, searchQuery, searchScope, sortBy])

  const viewingEditora = useMemo(
    () => enrichedEditoras.find((ed) => String(ed.id) === String(viewingEditoraId)) || null,
    [enrichedEditoras, viewingEditoraId]
  )

  // Página individual da editora
  if (viewingEditora) {
    const fav = isFavorite?.(`editora-${viewingEditora.id}`)
    const following = isFollowingPerson?.(viewingEditora.nome)

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <button
            type="button"
            onClick={() => setViewingEditoraId(null)}
            className={styles.btnSecondary}
            style={{ padding: '7px 14px', fontSize: '0.84rem' }}
          >
            <ArrowLeft size={15} /> Voltar ao Universo Editorial
          </button>
        </div>

        {/* Apresentação da editora: banner, logo, descrição e ações */}
        <section
          className={styles.feedPostCard}
          style={{ padding: 0, overflow: 'hidden', border: `1px solid ${viewingEditora.accent}55` }}
        >
          <div
            style={{
              height: 120,
              background: `linear-gradient(125deg, ${viewingEditora.accent}66 0%, rgba(24, 17, 13, 0.92) 70%)`,
              position: 'relative',
            }}
          />
          <div style={{ padding: '0 22px 22px', marginTop: -34 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 16,
                    background: viewingEditora.accent,
                    border: '3px solid var(--bg-elevated, #1d1612)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.35rem',
                    boxShadow: '0 10px 24px rgba(0, 0, 0, 0.45)',
                    flexShrink: 0,
                  }}
                >
                  {getMonogram(viewingEditora.nome)}
                </div>
                <div>
                  <h1 style={{ fontSize: '1.55rem', margin: 0 }}>{viewingEditora.nome}</h1>
                  <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.86rem' }}>
                    {viewingEditora.razao_social || viewingEditora.descricao || 'Casa editorial independente no HubLiterary'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() =>
                    toggleFavorite?.({
                      key: `editora-${viewingEditora.id}`,
                      tipo: 'editora',
                      id: viewingEditora.id,
                      nome: viewingEditora.nome,
                      extra: `${viewingEditora.obrasCount} obras`,
                    })
                  }
                  className={styles.btnSecondary}
                  style={{
                    padding: '8px 14px',
                    fontSize: '0.82rem',
                    color: fav ? '#C46D3B' : 'inherit',
                    borderColor: fav ? '#C46D3B' : undefined,
                  }}
                >
                  <Heart size={14} fill={fav ? '#C46D3B' : 'none'} /> {fav ? 'Favoritada' : 'Favoritar'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleFollowPerson?.({
                      criador_nome: viewingEditora.nome,
                      nome_editora: viewingEditora.razao_social || 'Editora',
                    })
                  }
                  className={following ? styles.btnSecondary : styles.btnPrimary}
                  style={{
                    padding: '8px 14px',
                    fontSize: '0.82rem',
                    ...(following ? {} : { background: viewingEditora.accent, borderColor: viewingEditora.accent }),
                  }}
                >
                  <UserPlus size={14} /> {following ? 'Seguindo' : 'Seguir editora'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAssinatura?.(viewingEditora.id)}
                  className={styles.btnSecondary}
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  Assinatura / Candidatura
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <span className={styles.roleTag} style={{ background: `${viewingEditora.accent}22`, color: viewingEditora.accent }}>
                {viewingEditora.obrasCount} obras publicadas
              </span>
              <span className={styles.roleTag}>
                {viewingEditora.autorasCount} autoras e membros
              </span>
              {viewingEditora.generos.map((g) => (
                <span key={g} className={styles.roleTag} style={{ textTransform: 'capitalize' }}>
                  {g}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Catálogo de Obras */}
        <section className={styles.feedPostCard} style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <h2 className={styles.cardTitle} style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={17} style={{ color: viewingEditora.accent }} /> Catálogo de obras ({viewingEditora.pubs.length})
            </h2>
            {viewingEditora.pubs.length > 0 && (
              <button
                type="button"
                onClick={() => onSelectEditoraForFeed?.(viewingEditora.id)}
                className={styles.btnSecondary}
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
              >
                Filtrar no For You
              </button>
            )}
          </div>

          {viewingEditora.pubs.length === 0 ? (
            <p className={styles.cardText} style={{ margin: 0 }}>
              Esta editora ainda não possui obras listadas no catálogo público.
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
              {viewingEditora.pubs.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    border: '1px solid rgba(120, 96, 70, 0.22)',
                    background: 'rgba(120, 96, 70, 0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  {p.capa_url && (
                    <img
                      src={p.capa_url}
                      alt={p.nome}
                      style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 8 }}
                    />
                  )}
                  <strong style={{ fontSize: '0.96rem' }}>{p.nome}</strong>
                  <span className={styles.cardText} style={{ fontSize: '0.78rem' }}>
                    {p.criador_nome || viewingEditora.nome} • {p.tipo || 'Obra'}
                  </span>
                  <Link
                    href={`/publicacoes/${p.id}`}
                    className={styles.btnPrimary}
                    style={{
                      marginTop: 'auto',
                      background: viewingEditora.accent,
                      borderColor: viewingEditora.accent,
                      padding: '6px 12px',
                      fontSize: '0.78rem',
                      textAlign: 'center',
                    }}
                  >
                    Ler obra
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Autoras + Novidades */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          <section className={styles.feedPostCard} style={{ padding: 18 }}>
            <h2 className={styles.cardTitle} style={{ margin: '0 0 12px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Feather size={16} style={{ color: viewingEditora.accent }} /> Autoras vinculadas ({viewingEditora.autoras.length})
            </h2>
            {viewingEditora.autoras.length === 0 ? (
              <p className={styles.cardText} style={{ margin: 0, fontSize: '0.84rem' }}>
                Nenhuma autora vinculada às publicações desta editora até o momento.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {viewingEditora.autoras.map((autora) => (
                  <Link
                    key={autora}
                    href={`/perfil?autor=${encodeURIComponent(autora)}&tipo=escritora`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(120, 96, 70, 0.2)',
                      background: 'rgba(120, 96, 70, 0.04)',
                      color: 'inherit',
                      textDecoration: 'none',
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem' }}>{autora}</strong>
                    <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>Ver perfil →</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className={styles.feedPostCard} style={{ padding: 18 }}>
            <h2 className={styles.cardTitle} style={{ margin: '0 0 12px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} style={{ color: viewingEditora.accent }} /> Novidades e lançamentos
            </h2>
            {viewingEditora.edicoes.length === 0 && viewingEditora.pubs.length === 0 ? (
              <p className={styles.cardText} style={{ margin: 0, fontSize: '0.84rem' }}>
                Sem lançamentos recentes registrados para esta editora.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...viewingEditora.edicoes, ...viewingEditora.pubs].slice(0, 4).map((nov, i) => (
                  <div
                    key={`${nov.id}-${i}`}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      borderLeft: `3px solid ${viewingEditora.accent}`,
                      background: 'rgba(120, 96, 70, 0.05)',
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>{nov.titulo || nov.nome}</strong>
                    <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>
                      {nov.nome_publicacao || nov.criador_nome || viewingEditora.nome}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Cabeçalho + Indicadores Dinâmicos */}
      <section className={styles.feedPostCard} style={{ padding: '18px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', margin: '0 0 4px' }}>Universo Editorial</h1>
            <p className={styles.cardText} style={{ margin: 0, fontSize: '0.9rem' }}>
              Explore editoras, descubra novas vozes e encontre histórias para chamar de suas.
            </p>
          </div>
        </div>

        {/* Indicadores reais do sistema */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginTop: 14 }}>
          <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(158, 75, 40, 0.08)', border: '1px solid rgba(158, 75, 40, 0.22)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.cardText} style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={14} style={{ color: '#C67D53' }} /> Editoras
            </span>
            <strong style={{ fontSize: '1.08rem', color: '#C67D53' }}>{editoras.length}</strong>
          </div>
          <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(120, 96, 70, 0.06)', border: '1px solid rgba(120, 96, 70, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.cardText} style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={14} style={{ color: '#B47B38' }} /> Autoras
            </span>
            <strong style={{ fontSize: '1.08rem', color: '#B47B38' }}>{totalAutoras}</strong>
          </div>
          <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(120, 96, 70, 0.06)', border: '1px solid rgba(120, 96, 70, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.cardText} style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={14} style={{ color: '#4A6B5D' }} /> Obras publicadas
            </span>
            <strong style={{ fontSize: '1.08rem', color: '#4A6B5D' }}>{totalObras}</strong>
          </div>
        </div>
      </section>

      {/* Barra unificada de pesquisa e filtros */}
      <section className={styles.feedPostCard} style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }} />
            <input
              className={styles.input}
              style={{ paddingLeft: 36, fontSize: '0.86rem' }}
              placeholder="Pesquisar editoras, autoras ou obras..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className={styles.select}
            value={searchScope}
            onChange={(e) => setSearchScope(e.target.value)}
            style={{ width: 'auto', fontSize: '0.82rem' }}
          >
            <option value="todos">Buscar em tudo</option>
            <option value="editora">Por editora</option>
            <option value="autora">Por autora</option>
            <option value="obra">Por título de obra</option>
          </select>
          <select
            className={styles.select}
            value={generoFilter}
            onChange={(e) => setGeneroFilter(e.target.value)}
            style={{ width: 'auto', fontSize: '0.82rem' }}
          >
            {generosDisponiveis.map((g) => (
              <option key={g} value={g}>{g === 'Todos' ? 'Todos os gêneros' : g}</option>
            ))}
          </select>
          <select
            className={styles.select}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto', fontSize: '0.82rem' }}
          >
            <option value="az">Ordem alfabética (A–Z)</option>
            <option value="recentes">Mais recentes</option>
          </select>
        </div>
      </section>

      {/* Catálogo de Editoras */}
      {filteredEditoras.length === 0 ? (
        <div className={styles.feedPostCard} style={{ textAlign: 'center', padding: 28 }}>
          <Building2 size={28} style={{ color: '#C67D53', opacity: 0.65, marginBottom: 8 }} />
          <p className={styles.cardText} style={{ margin: 0 }}>
            Nenhuma editora encontrada com os filtros atuais.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filteredEditoras.map((ed) => {
            const fav = isFavorite?.(`editora-${ed.id}`)
            return (
              <article
                key={ed.id}
                onClick={() => setViewingEditoraId(ed.id)}
                className={styles.feedPostCard}
                style={{
                  padding: 18,
                  cursor: 'pointer',
                  borderTop: `3px solid ${ed.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: `${ed.accent}24`,
                        border: `1px solid ${ed.accent}66`,
                        color: ed.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        flexShrink: 0,
                      }}
                    >
                      {getMonogram(ed.nome)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 className={styles.cardTitle} style={{ margin: 0, fontSize: '1.05rem' }}>{ed.nome}</h2>
                      <span className={styles.cardText} style={{ fontSize: '0.78rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ed.razao_social || 'Casa editorial independente'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    title={fav ? 'Remover dos favoritos' : 'Salvar editora nos favoritos'}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite?.({
                        key: `editora-${ed.id}`,
                        tipo: 'editora',
                        id: ed.id,
                        nome: ed.nome,
                        extra: `${ed.obrasCount} obras`,
                      })
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: fav ? '#C46D3B' : '#8A7E72',
                      padding: 4,
                      flexShrink: 0,
                    }}
                  >
                    <Heart size={16} fill={fav ? '#C46D3B' : 'none'} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className={styles.roleTag} style={{ background: `${ed.accent}20`, color: ed.accent, fontSize: '0.72rem' }}>
                    {ed.obrasCount} {ed.obrasCount === 1 ? 'obra' : 'obras'}
                  </span>
                  <span className={styles.roleTag} style={{ fontSize: '0.72rem' }}>
                    {ed.autorasCount} {ed.autorasCount === 1 ? 'autora' : 'autoras'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setViewingEditoraId(ed.id)
                    }}
                    className={styles.btnPrimary}
                    style={{ flex: 1, background: ed.accent, borderColor: ed.accent, padding: '8px 12px', fontSize: '0.82rem' }}
                  >
                    Explorar editora
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpenAssinatura?.(ed.id)
                    }}
                    className={styles.btnSecondary}
                    style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                  >
                    Assinatura
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

