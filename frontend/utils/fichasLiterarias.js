// Utilitário compartilhado para Fichas Literárias (separação entre Obra global e Ficha de Leitura individual)

const CATALOG_KEY = 'hub_obras_catalogo'

export const STATUS_OPTIONS = [
  { value: 'quero_ler', label: 'Quero ler' },
  { value: 'lendo', label: 'Lendo' },
  { value: 'pausado', label: 'Pausado' },
  { value: 'abandonado', label: 'Abandonado' },
  { value: 'concluido', label: 'Concluído' },
]

export const FORMATO_OPTIONS = [
  { value: 'fisico', label: 'Físico' },
  { value: 'digital', label: 'Digital' },
  { value: 'audiolivro', label: 'Audiolivro' },
]

export const PRIVACIDADE_OPTIONS = [
  { value: 'publica', label: 'Pública' },
  { value: 'seguidores', label: 'Apenas seguidores' },
  { value: 'privada', label: 'Privada' },
]

export const TAG_SUGESTOES = [
  'slow burn',
  'enemies to lovers',
  'found family',
  'comfort book',
  'favoritos',
  'releitura',
  'desenvolvimento lento',
  'romance',
  'fantasia',
]

export function getStatusLabel(status) {
  return STATUS_OPTIONS.find((s) => s.value === status)?.label || 'Quero ler'
}

export function getFormatoLabel(formato) {
  return FORMATO_OPTIONS.find((f) => f.value === formato)?.label || 'Físico'
}

export function getPrivacidadeLabel(priv) {
  return PRIVACIDADE_OPTIONS.find((p) => p.value === priv)?.label || 'Pública'
}

export function calcularProgresso(paginaAtual, numPaginas, status) {
  const total = Number(numPaginas) || 0
  const atual = Number(paginaAtual) || 0
  if (status === 'concluido' && total > 0) return 100
  if (total <= 0) return status === 'concluido' ? 100 : 0
  return Math.max(0, Math.min(100, Math.round((atual / total) * 100)))
}

export function loadCatalogoObras() {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CATALOG_KEY)
    return raw ? JSON.parse(raw) || [] : []
  } catch (_) {
    return []
  }
}

export function saveCatalogoObras(obras) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(obras || []))
  } catch (_) {}
}

/**
 * Reaproveita obra existente no catálogo global (por ISBN ou título+autor normalizados)
 * sem duplicar a obra quando ela já existir.
 */
export function upsertObraCatalogo(obraInput) {
  const titulo = (obraInput.titulo || '').trim()
  const autor = (obraInput.autor || '').trim()
  const isbn = (obraInput.isbn || '').trim().toLowerCase()
  const catalogo = loadCatalogoObras()

  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()

  const existingIdx = catalogo.findIndex((o) => {
    if (isbn && o.isbn && o.isbn.trim().toLowerCase() === isbn) return true
    return norm(o.titulo) === norm(titulo) && norm(o.autor) === norm(autor)
  })

  if (existingIdx >= 0) {
    const merged = {
      ...catalogo[existingIdx],
      ...Object.fromEntries(
        Object.entries(obraInput).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
      ),
      id_obra: catalogo[existingIdx].id_obra,
    }
    const next = [...catalogo]
    next[existingIdx] = merged
    saveCatalogoObras(next)
    return merged
  }

  const created = {
    id_obra: `obra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    capa_url: obraInput.capa_url || '',
    titulo,
    subtitulo: obraInput.subtitulo || '',
    autor,
    editora: obraInput.editora || '',
    ano_publicacao: obraInput.ano_publicacao || '',
    isbn: obraInput.isbn || '',
    sinopse: obraInput.sinopse || '',
    genero: obraInput.genero || '',
    subgeneros: obraInput.subgeneros || '',
    idioma_original: obraInput.idioma_original || '',
    idioma_edicao: obraInput.idioma_edicao || 'Português',
    num_paginas: Number(obraInput.num_paginas) || 0,
    formato: obraInput.formato || 'fisico',
  }
  saveCatalogoObras([created, ...catalogo])
  return created
}

export function loadFichasLeitura(userId) {
  if (typeof window === 'undefined' || !userId) return []
  try {
    const raw = localStorage.getItem(`hub_fichas_leitura_${userId}`)
    const fichas = raw ? JSON.parse(raw) || [] : []
    const catalogo = loadCatalogoObras()
    return fichas.map((f) => {
      const obra = catalogo.find((o) => o.id_obra === f.id_obra) || f.obra_snapshot || {}
      return { ...f, obra }
    })
  } catch (_) {
    return []
  }
}

export function saveFichasLeitura(userId, fichas) {
  if (typeof window === 'undefined' || !userId) return
  try {
    const clean = (fichas || []).map(({ obra, ...rest }) => ({
      ...rest,
      obra_snapshot: obra || rest.obra_snapshot || {},
    }))
    localStorage.setItem(`hub_fichas_leitura_${userId}`, JSON.stringify(clean))
  } catch (_) {}
}

export function saveFichaCompleta(user, obraData, leituraData, existingFichaId = null) {
  if (!user?.id) return null
  const obra = upsertObraCatalogo(obraData)
  const existing = loadFichasLeitura(user.id)

  const numPaginas = Number(obra.num_paginas) || Number(obraData.num_paginas) || 0
  const paginaAtual = Math.max(0, Number(leituraData.pagina_atual) || 0)
  const status = leituraData.status || 'quero_ler'
  const progresso = calcularProgresso(paginaAtual, numPaginas, status)

  const baseFicha = {
    id: existingFichaId || `ficha-${Date.now()}`,
    id_obra: obra.id_obra,
    user_id: user.id,
    user_name: user.nome || 'Leitora',
    privacidade: leituraData.privacidade || 'publica',
    status,
    data_inicio: leituraData.data_inicio || '',
    data_conclusao: leituraData.data_conclusao || '',
    pagina_atual: paginaAtual,
    progresso,
    qtd_leituras: Math.max(1, Number(leituraData.qtd_leituras) || 1),
    historico_leituras: Array.isArray(leituraData.historico_leituras) ? leituraData.historico_leituras : [],
    nota_geral: Number(leituraData.nota_geral) || 0,
    nota_escrita: leituraData.nota_escrita ? Number(leituraData.nota_escrita) : 0,
    nota_personagens: leituraData.nota_personagens ? Number(leituraData.nota_personagens) : 0,
    nota_enredo: leituraData.nota_enredo ? Number(leituraData.nota_enredo) : 0,
    nota_ritmo: leituraData.nota_ritmo ? Number(leituraData.nota_ritmo) : 0,
    resenha: (leituraData.resenha || '').trim(),
    personagem_favorito: (leituraData.personagem_favorito || '').trim(),
    personagem_menos_favorito: (leituraData.personagem_menos_favorito || '').trim(),
    casal_favorito: (leituraData.casal_favorito || '').trim(),
    momento_favorito: (leituraData.momento_favorito || '').trim(),
    impressoes_gerais: (leituraData.impressoes_gerais || '').trim(),
    citacoes: Array.isArray(leituraData.citacoes) ? leituraData.citacoes : [],
    tags: Array.isArray(leituraData.tags) ? leituraData.tags : [],
    compartilhada_no_perfil: Boolean(leituraData.compartilhada_no_perfil),
    atualizado_em: new Date().toISOString(),
    obra,
  }

  let next
  const idx = existing.findIndex((f) => f.id === baseFicha.id || f.id_obra === obra.id_obra)
  if (idx >= 0) {
    next = [...existing]
    next[idx] = { ...existing[idx], ...baseFicha, id: existing[idx].id }
  } else {
    next = [baseFicha, ...existing]
  }
  saveFichasLeitura(user.id, next)
  return baseFicha
}

export function deleteFichaFromEstante(userId, fichaId) {
  if (!userId) return []
  const existing = loadFichasLeitura(userId)
  const next = existing.filter((f) => f.id !== fichaId)
  saveFichasLeitura(userId, next)
  return next
}

const LOCAL_SUGGESTIONS_CATALOG = [
  { id: 'loc-orgulho', titulo: 'Orgulho e Preconceito', autor: 'Jane Austen', genero: 'Romance Clássico', ano_publicacao: '1813', num_paginas: 424, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788544001820-L.jpg' },
  { id: 'loc-dom', titulo: 'Dom Casmurro', autor: 'Machado de Assis', genero: 'Clássico Brasileiro', ano_publicacao: '1899', num_paginas: 256, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788535910663-L.jpg' },
  { id: 'loc-como-eu-era', titulo: 'Como Eu Era Antes de Você', autor: 'Jojo Moyes', genero: 'Romance', ano_publicacao: '2012', num_paginas: 320, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788580573299-L.jpg' },
  { id: 'loc-1984', titulo: '1984', autor: 'George Orwell', genero: 'Ficção Distópica', ano_publicacao: '1949', num_paginas: 416, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788535914849-L.jpg' },
  { id: 'loc-biblioteca', titulo: 'A Biblioteca da Meia-Noite', autor: 'Matt Haig', genero: 'Ficção Contemporânea', ano_publicacao: '2020', num_paginas: 308, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9786558380542-L.jpg' },
  { id: 'loc-evelyn', titulo: 'Os Sete Maridos de Evelyn Hugo', autor: 'Taylor Jenkins Reid', genero: 'Ficção Histórica', ano_publicacao: '2017', num_paginas: 360, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788584391509-L.jpg' },
  { id: 'loc-acotar', titulo: 'Corte de Espinhos e Rosas', autor: 'Sarah J. Maas', genero: 'Fantasia', ano_publicacao: '2015', num_paginas: 434, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788501105875-L.jpg' },
  { id: 'loc-assim-acaba', titulo: 'É Assim que Acaba', autor: 'Colleen Hoover', genero: 'Romance', ano_publicacao: '2016', num_paginas: 368, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788501112514-L.jpg' },
  { id: 'loc-verity', titulo: 'Verity', autor: 'Colleen Hoover', genero: 'Suspense', ano_publicacao: '2018', num_paginas: 320, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788501117847-L.jpg' },
  { id: 'loc-principe', titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry', genero: 'Clássico', ano_publicacao: '1943', num_paginas: 96, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788522031443-L.jpg' },
  { id: 'loc-jane-eyre', titulo: 'Jane Eyre', autor: 'Charlotte Brontë', genero: 'Romance Clássico', ano_publicacao: '1847', num_paginas: 532, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788544001882-L.jpg' },
  { id: 'loc-duna', titulo: 'Duna', autor: 'Frank Herbert', genero: 'Ficção Científica', ano_publicacao: '1965', num_paginas: 680, idioma_edicao: 'Português', capa_url: 'https://covers.openlibrary.org/b/isbn/9788576573135-L.jpg' },
]

export async function buscarOpcoesLivros(queryOrIsbn) {
  const raw = (queryOrIsbn || '').trim()
  if (raw.length < 3) return []

  const norm = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const squash = (s) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/(.)\1+/g, '$1')
  const normSquash = squash(raw)

  const localMatches = LOCAL_SUGGESTIONS_CATALOG.filter((b) => {
    const t = b.titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const a = b.autor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    return (
      t.includes(norm) ||
      a.includes(norm) ||
      squash(b.titulo).includes(normSquash) ||
      squash(b.autor).includes(normSquash)
    )
  })

  const cleanIsbn = raw.replace(/[^0-9Xx]/g, '')
  const isIsbn = cleanIsbn.length === 10 || cleanIsbn.length === 13
  const gbQuery = isIsbn ? `isbn:${cleanIsbn}` : raw
  const olUrl = isIsbn
    ? `https://openlibrary.org/search.json?isbn=${encodeURIComponent(cleanIsbn)}&limit=5`
    : `https://openlibrary.org/search.json?q=${encodeURIComponent(raw)}&limit=5`
  const olAuthorUrl = isIsbn
    ? null
    : `https://openlibrary.org/search.json?author=${encodeURIComponent(raw)}&limit=5`

  const langMap = { pt: 'Português', en: 'Inglês', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão' }

  const mapOlDocs = (docs) =>
    Array.isArray(docs)
      ? docs.map((d) => ({
          id: d.key || `${d.title}-${d.cover_i || Math.random()}`,
          titulo: d.title || raw,
          subtitulo: '',
          autor: d.author_name?.[0] || '',
          editora: d.publisher?.[0] || '',
          ano_publicacao: d.first_publish_year ? String(d.first_publish_year) : '',
          isbn: d.isbn?.[0] || '',
          sinopse: '',
          genero: '',
          idioma_edicao: 'Português',
          num_paginas: d.number_of_pages_median || 0,
          capa_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
        }))
      : []

  try {
    const [gbRes, olRes, olAuthRes] = await Promise.allSettled([
      fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(gbQuery)}&maxResults=6`).then((r) => r.json()),
      fetch(olUrl).then((r) => r.json()),
      olAuthorUrl ? fetch(olAuthorUrl).then((r) => r.json()) : Promise.resolve({ docs: [] }),
    ])

    const gbItems =
      gbRes.status === 'fulfilled' && Array.isArray(gbRes.value?.items)
        ? gbRes.value.items.map((it) => {
            const v = it.volumeInfo || {}
            const covRaw = v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || ''
            const isbnVal =
              v.industryIdentifiers?.find((x) => x.type === 'ISBN_13')?.identifier ||
              v.industryIdentifiers?.[0]?.identifier ||
              ''
            return {
              id: it.id || `${v.title}-${isbnVal}`,
              titulo: v.title || raw,
              subtitulo: v.subtitle || '',
              autor: v.authors?.[0] || '',
              editora: v.publisher || '',
              ano_publicacao: v.publishedDate ? String(v.publishedDate).slice(0, 4) : '',
              isbn: isbnVal,
              sinopse: v.description || '',
              genero: v.categories?.[0] || '',
              idioma_edicao: langMap[v.language] || 'Português',
              num_paginas: v.pageCount || 0,
              capa_url: covRaw ? covRaw.replace(/^http:/, 'https:').replace('&edge=curl', '') : '',
            }
          })
        : []

    const olItems = [
      ...(olRes.status === 'fulfilled' ? mapOlDocs(olRes.value?.docs) : []),
      ...(olAuthRes.status === 'fulfilled' ? mapOlDocs(olAuthRes.value?.docs) : []),
    ]

    const seen = new Set()
    const merged = []
    for (const item of [...gbItems, ...olItems.filter((x) => x.capa_url), ...localMatches, ...olItems.filter((x) => !x.capa_url)]) {
      const key = `${(item.titulo || '').toLowerCase()}::${(item.autor || '').toLowerCase()}`
      if (!seen.has(key)) {
        seen.add(key)
        merged.push(item)
      }
    }
    return merged.slice(0, 10)
  } catch (_) {
    return localMatches
  }
}

export async function buscarDadosLivroPorTitulo(queryOrIsbn) {
  const raw = (queryOrIsbn || '').trim()
  if (raw.length < 2) return null

  const cleanIsbn = raw.replace(/[^0-9Xx]/g, '')
  const isIsbn = cleanIsbn.length === 10 || cleanIsbn.length === 13
  const gbQuery = isIsbn ? `isbn:${cleanIsbn}` : raw
  const olUrl = isIsbn
    ? `https://openlibrary.org/search.json?isbn=${encodeURIComponent(cleanIsbn)}&limit=5`
    : `https://openlibrary.org/search.json?q=${encodeURIComponent(raw)}&limit=5`

  try {
    const [gbRes, olRes, itunesRes] = await Promise.allSettled([
      fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(gbQuery)}&maxResults=5`).then((r) => r.json()),
      fetch(olUrl).then((r) => r.json()),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(raw)}&media=ebook&limit=3`).then((r) => r.json()),
    ])

    const gbItems = gbRes.status === 'fulfilled' && Array.isArray(gbRes.value?.items) ? gbRes.value.items : []
    const gbVol = (gbItems.find((it) => it.volumeInfo?.imageLinks) || gbItems[0])?.volumeInfo || null

    const docs = olRes.status === 'fulfilled' && Array.isArray(olRes.value?.docs) ? olRes.value.docs : []
    const docWithCover = docs.find((d) => d.cover_i) || docs[0] || null

    const itunesBook =
      itunesRes.status === 'fulfilled' && Array.isArray(itunesRes.value?.results)
        ? itunesRes.value.results[0] || null
        : null

    if (!gbVol && !docWithCover && !itunesBook) return null

    const gbCoverRaw = gbVol?.imageLinks?.thumbnail || gbVol?.imageLinks?.smallThumbnail || ''
    const gbCover = gbCoverRaw ? gbCoverRaw.replace(/^http:/, 'https:').replace('&edge=curl', '') : ''
    const olCover = docWithCover?.cover_i ? `https://covers.openlibrary.org/b/id/${docWithCover.cover_i}-L.jpg` : ''
    const itunesCover = itunesBook?.artworkUrl100
      ? String(itunesBook.artworkUrl100).replace('100x100bb', '600x600bb')
      : ''

    const gbIsbn =
      gbVol?.industryIdentifiers?.find((x) => x.type === 'ISBN_13')?.identifier ||
      gbVol?.industryIdentifiers?.[0]?.identifier ||
      ''

    const langMap = { pt: 'Português', en: 'Inglês', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão' }

    return {
      titulo: gbVol?.title || docWithCover?.title || itunesBook?.trackName || raw,
      subtitulo: gbVol?.subtitle || '',
      autor: gbVol?.authors?.[0] || docWithCover?.author_name?.[0] || itunesBook?.artistName || '',
      editora: gbVol?.publisher || docWithCover?.publisher?.[0] || '',
      ano_publicacao: gbVol?.publishedDate
        ? String(gbVol.publishedDate).slice(0, 4)
        : docWithCover?.first_publish_year
        ? String(docWithCover.first_publish_year)
        : itunesBook?.releaseDate
        ? String(itunesBook.releaseDate).slice(0, 4)
        : '',
      isbn: gbIsbn || (isIsbn ? cleanIsbn : docWithCover?.isbn?.[0] || ''),
      sinopse: gbVol?.description || '',
      genero: gbVol?.categories?.[0] || '',
      idioma_edicao: langMap[gbVol?.language] || 'Português',
      num_paginas: gbVol?.pageCount || docWithCover?.number_of_pages_median || 0,
      capa_url: gbCover || olCover || itunesCover || '',
    }
  } catch (_) {
    return null
  }
}

export function createEmptyFichaForm(initial = {}) {
  return {
    // Obra
    capa_url: initial.capa_url || '',
    titulo: initial.titulo || '',
    subtitulo: initial.subtitulo || '',
    autor: initial.autor || '',
    editora: initial.editora || '',
    ano_publicacao: initial.ano_publicacao || '',
    isbn: initial.isbn || '',
    sinopse: initial.sinopse || '',
    genero: initial.genero || '',
    subgeneros: initial.subgeneros || '',
    idioma_original: initial.idioma_original || '',
    idioma_edicao: initial.idioma_edicao || 'Português',
    num_paginas: initial.num_paginas || '',
    formato: initial.formato || 'fisico',
    // Leitura
    privacidade: initial.privacidade || 'publica',
    status: initial.status || 'concluido',
    data_inicio: initial.data_inicio || '',
    data_conclusao: initial.data_conclusao || '',
    pagina_atual: initial.pagina_atual || '',
    qtd_leituras: initial.qtd_leituras || 1,
    historico_leituras: initial.historico_leituras || [],
    nota_geral: initial.nota_geral ?? 5,
    nota_escrita: initial.nota_escrita || 0,
    nota_personagens: initial.nota_personagens || 0,
    nota_enredo: initial.nota_enredo || 0,
    nota_ritmo: initial.nota_ritmo || 0,
    resenha: initial.resenha || '',
    personagem_favorito: initial.personagem_favorito || '',
    personagem_menos_favorito: initial.personagem_menos_favorito || '',
    casal_favorito: initial.casal_favorito || '',
    momento_favorito: initial.momento_favorito || '',
    impressoes_gerais: initial.impressoes_gerais || '',
    citacoes: initial.citacoes || [],
    tags: initial.tags || [],
    compartilhada_no_perfil: initial.compartilhada_no_perfil ?? true,
  }
}

