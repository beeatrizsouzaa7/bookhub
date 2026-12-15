import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import {
  ArrowLeft,
  User,
  Building2,
  Shield,
  Feather,
  Moon,
  Sun,
  Pencil,
  Camera,
  Link2,
  X,
  Users,
  ChevronLeft,
  ChevronRight,
  Plus,
  FileText,
  Image as ImageIcon,
  Trash2,
  Heart,
  BookOpen,
  Star,
  Send,
  Search,
  MessageCircle,
  Bookmark,
  Share2,
  Globe,
  Lock,
  MoreVertical,
} from 'lucide-react'
import { useThemeMode } from '../utils/theme'
import FichaLiterariaModal from '../components/FichaLiterariaModal'
import {
  PRIVACIDADE_OPTIONS,
  STATUS_OPTIONS,
  TAG_SUGESTOES,
  buscarDadosLivroPorTitulo,
  buscarOpcoesLivros,
  calcularProgresso,
  deleteFichaFromEstante,
  getStatusLabel,
  loadFichasLeitura,
  saveFichaCompleta,
} from '../utils/fichasLiterarias'
import styles from '../styles/hub.module.css'

const TASTE_PHOTO_OPTIONS = [
  { label: 'Fantasia & Neblina', url: '/img/covers/cronicas-neblina.jpg' },
  { label: 'Jardim Literário', url: '/img/covers/jardim-sinais.jpg' },
  { label: 'Cartas de Outono', url: '/img/covers/cartas-outono.jpg' },
  { label: 'Revista Editorial', url: '/img/covers/revista-vertice.jpg' },
  { label: 'Diário Atlântico', url: '/img/covers/diario-atlantico.jpg' },
]

const POST_TYPE_LABELS = {
  reacao: 'Reação na leitura',
  resenha: 'Resenha',
  citacao: 'Trecho / Citação',
  nota: 'Pensamento',
}

const REACTION_EMOJIS = ['📖', '😍', '😭', '🤯', '🔥', '💔', '✨']

const VISITED_PROFILES = {
  'Manu Silva': {
    cor: '#4A6B5D',
    bio: 'Leitora de mistérios botânicos, thrillers psicológicos e cafés da tarde.',
    seguidores: 128,
    seguindo: 84,
    posts: [
      {
        id: 'm1',
        tipo: 'reacao',
        livro: 'O Jardim dos Sinais',
        nota: null,
        emoji: '😭',
        texto: 'A sensação de finalmente entender todas as pistas da estufa... eu não estava preparada para essa reviravolta!',
        imagem: '/img/covers/jardim-sinais.jpg',
        curtidas: 93,
        curtido: false,
        criadoEm: 'Há 2 horas',
      },
      {
        id: 'm2',
        tipo: 'resenha',
        livro: 'A Sombra do Vento',
        nota: 5,
        emoji: '📖',
        texto: 'Um daqueles livros que fazem você querer andar por livrarias antigas em dias de chuva. Escrita hipnotizante.',
        imagem: '',
        curtidas: 41,
        curtido: false,
        criadoEm: '3 dez',
      },
    ],
    tastes: [
      {
        id: 'mt1',
        titulo: 'O Jardim dos Sinais',
        categoria: 'Mistério Botânico',
        descricao: 'Leitura favorita do mês — atmosfera envolvente.',
        foto: '/img/covers/jardim-sinais.jpg',
      },
      {
        id: 'mt2',
        titulo: 'Trilha Indie de Outono',
        categoria: 'Música',
        descricao: 'Para ler em tardes nubladas com chá quente.',
        foto: '/img/covers/cartas-outono.jpg',
      },
    ],
    fichas: [
      {
        id: 'mf1',
        privacidade: 'publica',
        status: 'concluido',
        progresso: 100,
        pagina_atual: 312,
        qtd_leituras: 1,
        nota_geral: 5,
        resenha: 'Mistério impecável do início ao fim.',
        personagem_favorito: 'Clara',
        tags: ['mistério', 'favoritos'],
        obra: { titulo: 'O Jardim dos Sinais', autor: 'Clara Monteiro', num_paginas: 312, capa_url: '/img/covers/jardim-sinais.jpg', genero: 'Mistério' },
      },
    ],
  },
  'Anne Oliveira': {
    cor: '#7D3B56',
    bio: 'Resenhista independente • Defensora da cultura acessível, clássicos e crônicas.',
    seguidores: 312,
    seguindo: 145,
    posts: [
      {
        id: 'a1',
        tipo: 'resenha',
        livro: 'Cartas de Outono',
        nota: 5,
        emoji: '📖',
        texto: 'Acho um absurdo livros e cultura serem caros, histórias assim tinham que chegar em todo mundo. Leitura leve, poética e perfeita para acompanhar um café.',
        imagem: '/img/covers/cartas-outono.jpg',
        curtidas: 64,
        curtido: false,
        criadoEm: '6 de dez.',
      },
      {
        id: 'a2',
        tipo: 'citacao',
        livro: 'Orgulho e Preconceito',
        nota: null,
        emoji: '✨',
        texto: '"Não há charme igual à ternura do coração."',
        imagem: '',
        curtidas: 38,
        curtido: false,
        criadoEm: '2 dez',
      },
    ],
    tastes: [
      {
        id: 'at1',
        titulo: 'Cartas de Outono',
        categoria: 'Crônicas',
        descricao: 'Um abraço em forma de livro.',
        foto: '/img/covers/cartas-outono.jpg',
      },
    ],
    fichas: [
      {
        id: 'af1',
        privacidade: 'publica',
        status: 'concluido',
        progresso: 100,
        pagina_atual: 196,
        qtd_leituras: 2,
        nota_geral: 5,
        resenha: 'Leitura leve, poética e inesquecível.',
        personagem_favorito: 'Helena',
        tags: ['comfort book', 'releitura'],
        obra: { titulo: 'Cartas de Outono', autor: 'Beatriz Linhares', num_paginas: 196, capa_url: '/img/covers/cartas-outono.jpg', genero: 'Crônica' },
      },
    ],
  },
  'Luna Ribeiro': {
    cor: '#50637A',
    bio: 'Colecionadora de marca-páginas, dumps literários e diários de leitura.',
    seguidores: 94,
    seguindo: 61,
    posts: [
      {
        id: 'l1',
        tipo: 'nota',
        livro: 'Leituras da Semana',
        nota: null,
        emoji: '✨',
        texto: 'Dump literário da semana: leituras no café, marca-páginas novos e anotações de outono ✨📚',
        imagem: '/img/covers/cronicas-neblina.jpg',
        curtidas: 87,
        curtido: false,
        criadoEm: 'agora',
      },
    ],
    tastes: [
      {
        id: 'lt1',
        titulo: 'Diário Atlântico',
        categoria: 'Literatura Nacional',
        descricao: 'Prosa poética à beira-mar.',
        foto: '/img/covers/diario-atlantico.jpg',
      },
    ],
    fichas: [],
  },
  'Helena Vasconcelos': {
    cor: '#9E4B28',
    bio: 'Autora de Crônicas da Neblina • Escrevo fantasia atmosférica e histórias sobre memória.',
    seguidores: 1420,
    seguindo: 98,
    posts: [
      {
        id: 'h1',
        tipo: 'nota',
        livro: 'Crônicas da Neblina',
        nota: null,
        emoji: '📖',
        texto: 'Novo capítulo revisado pela Editora Aurora! Quem já leu o prólogo na plataforma?',
        imagem: '/img/covers/cronicas-neblina.jpg',
        curtidas: 148,
        curtido: false,
        criadoEm: 'Há 4 horas',
      },
    ],
    tastes: [],
    fichas: [],
  },
  'Beatriz Linhares': {
    cor: '#8C5A32',
    bio: 'Cronista e contista • Publicando Cartas de Outono pelo Selo Atlântico.',
    seguidores: 680,
    seguindo: 112,
    posts: [
      {
        id: 'b1',
        tipo: 'citacao',
        livro: 'Cartas de Outono',
        nota: null,
        emoji: '✨',
        texto: 'Trecho novo de Cartas de Outono já disponível para leitura no For You!',
        imagem: '/img/covers/cartas-outono.jpg',
        curtidas: 112,
        curtido: false,
        criadoEm: 'Há 1 dia',
      },
    ],
    tastes: [],
    fichas: [],
  },
  'Mariana Costa': {
    cor: '#6B4C3B',
    bio: 'Editora e ensaísta na Casa Vértice • Curadoria de literatura contemporânea.',
    seguidores: 890,
    seguindo: 205,
    posts: [
      {
        id: 'mc1',
        tipo: 'nota',
        livro: 'Revista Vértice — Edição #14',
        nota: null,
        emoji: '📖',
        texto: 'Edição #14 no ar com entrevistas inéditas de autoras independentes.',
        imagem: '/img/covers/revista-vertice.jpg',
        curtidas: 79,
        curtido: false,
        criadoEm: 'Há 2 dias',
      },
    ],
    tastes: [],
    fichas: [],
  },
}

function getVisitedProfileData(name, tipo, editora) {
  if (VISITED_PROFILES[name]) return VISITED_PROFILES[name]
  return {
    cor: tipo === 'escritora' ? '#9E4B28' : '#6A4F4B',
    bio: tipo === 'escritora'
      ? `Autora e criadora na ${editora || 'HubLiterary'}.`
      : 'Leitora e participante da comunidade HubLiterary.',
    seguidores: 42,
    seguindo: 27,
    posts: [
      {
        id: `vp-${name}`,
        tipo: 'nota',
        livro: '',
        nota: null,
        emoji: '📖',
        texto: `Acompanhando novas publicações e resenhas no HubLiterary.`,
        imagem: '',
        curtidas: 11,
        curtido: false,
        criadoEm: 'Recentemente',
      },
    ],
    tastes: [
      {
        id: `vt-${name}`,
        titulo: 'Revista Vértice',
        categoria: 'Leitura atual',
        descricao: 'Explorando novos textos da comunidade.',
        foto: '/img/covers/revista-vertice.jpg',
      },
    ],
    fichas: [],
  }
}

const DEFAULT_DEMO_POSTS = [
  {
    id: 9001,
    tipo: 'resenha',
    livro: 'Crônicas da Neblina',
    nota: 5,
    emoji: '📖',
    texto: 'Terminei agora e estou completamente encantada com a construção de mundo! A atmosfera das florestas antigas e os mistérios entre as cartas fazem cada capítulo passar voando.',
    imagem: '/img/covers/cronicas-neblina.jpg',
    curtidas: 0,
    curtido: false,
    criadoEm: 'Hoje, 10:20',
  },
  {
    id: 9002,
    tipo: 'reacao',
    livro: 'O Jardim dos Sinais',
    nota: null,
    emoji: '😭',
    texto: 'Cheguei no capítulo 12 e não estava preparada para aquela reviravolta na estufa... precisando de um tempo para processar antes de continuar a leitura!',
    imagem: '',
    curtidas: 0,
    curtido: false,
    criadoEm: 'Ontem, 21:45',
  },
  {
    id: 9003,
    tipo: 'citacao',
    livro: 'Cartas de Outono',
    nota: null,
    emoji: '✨',
    texto: '"Há histórias que não pedem pressa — apenas um café morno, uma janela entreaberta e alguém disposto a ouvir o silêncio entre as linhas."',
    imagem: '/img/covers/cartas-outono.jpg',
    curtidas: 0,
    curtido: false,
    criadoEm: '12 dez',
  },
]

function compressImageToDataUrl(file, maxWidth = 900) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      const raw = String(reader.result || '')
      const img = new window.Image()
      img.onload = () => {
        try {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1
          const w = Math.max(1, Math.round(img.width * scale))
          const h = Math.max(1, Math.round(img.height * scale))
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d')
          if (!ctx) return resolve(raw)
          ctx.drawImage(img, 0, 0, w, h)
          resolve(canvas.toDataURL('image/jpeg', 0.82))
        } catch (_) {
          resolve(raw)
        }
      }
      img.onerror = () => resolve(raw)
      img.src = raw
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}

export default function PerfilPage({ auth }) {
  const router = useRouter()
  const { theme, toggleTheme } = useThemeMode()
  const { user, selectedBase, bases = [] } = auth || {}
  const avatarInputRef = useRef(null)
  const bannerInputRef = useRef(null)

  const [showEditModal, setShowEditModal] = useState(false)
  const [profileTab, setProfileTab] = useState('publicacoes')
  const [followModalTab, setFollowModalTab] = useState(null)
  const [followingList, setFollowingList] = useState([])
  const [favoriteProfiles, setFavoriteProfiles] = useState([])
  const [followersList] = useState([])
  const [tasteSlide, setTasteSlide] = useState(0)
  const [showAddTaste, setShowAddTaste] = useState(false)
  const [tasteItems, setTasteItems] = useState([])
  const [newTaste, setNewTaste] = useState({
    titulo: '',
    categoria: '',
    descricao: '',
    foto: '/img/covers/jardim-sinais.jpg',
  })
  const [coverResults, setCoverResults] = useState([])
  const [searchingCovers, setSearchingCovers] = useState(false)
  const [coverSearchMsg, setCoverSearchMsg] = useState('')
  const [tasteCoverZoom, setTasteCoverZoom] = useState(null)

  const searchCoverSuggestions = async (queryText, categoryText = '') => {
    const q = (queryText || '').trim()
    if (q.length < 2) return
    setSearchingCovers(true)
    setCoverSearchMsg('')
    try {
      const [booksRes, mediaRes] = await Promise.allSettled([
        fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=4`).then((r) => r.json()),
        fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&limit=4`).then((r) => r.json()),
      ])

      const bookCovers =
        booksRes.status === 'fulfilled' && Array.isArray(booksRes.value?.docs)
          ? booksRes.value.docs
              .filter((d) => d.cover_i)
              .map((d) => ({
                label: d.title || q,
                subtitle: d.author_name?.[0] || 'Livro',
                url: `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg`,
              }))
          : []

      const mediaCovers =
        mediaRes.status === 'fulfilled' && Array.isArray(mediaRes.value?.results)
          ? mediaRes.value.results
              .filter((m) => m.artworkUrl100)
              .map((m) => ({
                label: m.trackName || m.collectionName || q,
                subtitle: m.artistName || 'Música / Mídia',
                url: String(m.artworkUrl100).replace('100x100bb', '600x600bb'),
              }))
          : []

      const cat = (categoryText || '').toLowerCase()
      const preferMedia = /músic|music|álbum|album|cantor|banda|filme|série|serie|podcast/.test(cat)
      const combined = (preferMedia ? [...mediaCovers, ...bookCovers] : [...bookCovers, ...mediaCovers]).slice(0, 6)

      setCoverResults(combined)
      if (combined.length > 0) {
        setNewTaste((prev) => ({ ...prev, foto: combined[0].url }))
        setCoverSearchMsg(`${combined.length} capa(s) encontrada(s) automaticamente`)
      } else {
        setCoverSearchMsg('Nenhuma capa encontrada para esse nome; escolha uma opção abaixo.')
      }
    } catch (_) {
      setCoverSearchMsg('Não foi possível buscar capas agora; escolha uma opção abaixo.')
    } finally {
      setSearchingCovers(false)
    }
  }

  useEffect(() => {
    if (!showAddTaste) return
    const q = newTaste.titulo.trim()
    if (q.length < 3) {
      setCoverResults([])
      setCoverSearchMsg('')
      return
    }
    const timer = setTimeout(() => {
      searchCoverSuggestions(q, newTaste.categoria)
    }, 600)
    return () => clearTimeout(timer)
  }, [newTaste.titulo, newTaste.categoria, showAddTaste])

  const [writerSlide, setWriterSlide] = useState(0)
  const [showAddDoc, setShowAddDoc] = useState(false)
  const [writerDocs, setWriterDocs] = useState([])
  const [newDoc, setNewDoc] = useState({ titulo: '', tipo: 'canva', url: '' })
  const docPdfRef = useRef(null)

  const [profilePosts, setProfilePosts] = useState([])
  const [showComposer, setShowComposer] = useState(false)
  const [newPost, setNewPost] = useState({
    tipo: 'reacao',
    livro: '',
    nota: 5,
    emoji: '📖',
    texto: '',
    imagem: '',
  })
  const postFileRef = useRef(null)

  const [fichasEstante, setFichasEstante] = useState([])
  const [activeFichaModal, setActiveFichaModal] = useState({ open: false, ficha: null, mode: 'view', readOnly: false })
  const [showPickResenhaModal, setShowPickResenhaModal] = useState(false)
  const [abaResenhasProntas, setAbaResenhasProntas] = useState([])
  const [estantesList, setEstantesList] = useState([])
  const [showEstanteModal, setShowEstanteModal] = useState(false)
  const [editingEstanteId, setEditingEstanteId] = useState(null)
  const [estanteForm, setEstanteForm] = useState({
    nome: '',
    descricao: '',
    cor: '#9E4B28',
    visibilidade: 'Aberta para todos',
  })
  const estanteColorRef = useRef(null)
  const [bookSearchEstanteId, setBookSearchEstanteId] = useState(null)
  const [bookSearchQuery, setBookSearchQuery] = useState('')
  const [bookSearchResults, setBookSearchResults] = useState([])
  const [bookSearching, setBookSearching] = useState(false)
  const [bookFilterFormato, setBookFilterFormato] = useState('Todos')
  const [bookFilterIdioma, setBookFilterIdioma] = useState('Todos')
  const [estanteMenuOpenId, setEstanteMenuOpenId] = useState(null)
  const [shelfBookMenu, setShelfBookMenu] = useState(null)
  const [shelfBookSubmenu, setShelfBookSubmenu] = useState(null)
  const [quickSynopsisBook, setQuickSynopsisBook] = useState(null)
  const [progressModalBook, setProgressModalBook] = useState(null)
  const [progressForm, setProgressForm] = useState({
    modo: 'paginas',
    valor: 0,
    data: '',
    emocao: '',
    notaRapida: '',
  })
  const [historyModalBook, setHistoryModalBook] = useState(null)
  const [historyTab, setHistoryTab] = useState('registros')
  const [bookHistoryMap, setBookHistoryMap] = useState({})
  const [showManualBookForm, setShowManualBookForm] = useState(false)
  const [manualBookForm, setManualBookForm] = useState({
    titulo: '',
    autor: '',
    num_paginas: '',
    formato: 'Físico',
    idioma: 'Português',
    genero: '',
    capa_url: '',
  })

  useEffect(() => {
    if (bookSearchEstanteId === null) {
      setShowManualBookForm(false)
      return
    }
    const q = bookSearchQuery.trim()
    if (q.length < 3) {
      setBookSearchResults([])
      return
    }
    const timer = setTimeout(async () => {
      setBookSearching(true)
      try {
        const cleanIsbn = q.replace(/[^0-9Xx]/g, '')
        const isIsbn = cleanIsbn.length === 10 || cleanIsbn.length === 13
        const olTitleUrl = isIsbn
          ? `https://openlibrary.org/search.json?isbn=${encodeURIComponent(cleanIsbn)}&limit=6`
          : `https://openlibrary.org/search.json?title=${encodeURIComponent(q)}&limit=8`

        const [baseList, olTitleRes] = await Promise.allSettled([
          buscarOpcoesLivros(q),
          fetch(olTitleUrl).then((r) => r.json()),
        ])

        const fromBase =
          baseList.status === 'fulfilled' && Array.isArray(baseList.value)
            ? baseList.value.map((it) => ({
                id: it.id || `${it.titulo}-${Math.random()}`,
                titulo: it.titulo || q,
                autor: it.autor || 'Autora não informada',
                num_paginas: Number(it.num_paginas) || 220,
                formato: it.formato || 'Físico',
                idioma: it.idioma_edicao || it.idioma || 'Português',
                capa_url: it.capa_url || '',
                editora: it.editora || '',
                ano_publicacao: it.ano_publicacao || '',
                sinopse: it.sinopse || '',
                isbn: it.isbn || '',
                genero: it.genero || '',
              }))
            : []

        const olTitleList =
          olTitleRes.status === 'fulfilled' && Array.isArray(olTitleRes.value?.docs)
            ? olTitleRes.value.docs.map((d) => ({
                id: `ol-${d.key || `${d.title}-${d.cover_i || Math.random()}`}`,
                titulo: d.title || q,
                autor: d.author_name?.[0] || 'Autora não informada',
                num_paginas: d.number_of_pages_median || 220,
                formato: 'Físico',
                idioma: 'Português',
                capa_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
                editora: d.publisher?.[0] || '',
                ano_publicacao: d.first_publish_year ? String(d.first_publish_year) : '',
                sinopse: '',
                isbn: d.isbn?.[0] || '',
                genero: '',
              }))
            : []

        const normQ = q.toLowerCase()
        const words = normQ.split(/\s+/).filter((w) => w.length >= 2)
        const seen = new Set()
        const merged = []
        for (const item of [...fromBase, ...olTitleList]) {
          const key = `${(item.titulo || '').toLowerCase().trim()}::${(item.autor || '').toLowerCase().trim()}`
          if (!seen.has(key)) {
            seen.add(key)
            merged.push(item)
          }
        }

        const scoreBook = (b) => {
          const t = (b.titulo || '').toLowerCase()
          const a = (b.autor || '').toLowerCase()
          let s = 0
          if (t === normQ) s += 100
          if (t.startsWith(normQ)) s += 60
          if (t.includes(normQ)) s += 40
          for (const w of words) {
            if (t.includes(w)) s += 12
            if (a.includes(w)) s += 6
          }
          if (b.capa_url) s += 55
          return s
        }

        merged.sort((a, b) => scoreBook(b) - scoreBook(a))
        setBookSearchResults(merged.slice(0, 10))
      } catch (_) {
        setBookSearchResults([])
      } finally {
        setBookSearching(false)
      }
    }, 280)
    return () => clearTimeout(timer)
  }, [bookSearchQuery, bookSearchEstanteId])
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null)
  const [commentDraft, setCommentDraft] = useState('')
  const [postComments, setPostComments] = useState({})
  const [savedProfilePostIds, setSavedProfilePostIds] = useState({})
  const [savedSectionPublic, setSavedSectionPublic] = useState(true)
  const [selectedSavedPost, setSelectedSavedPost] = useState(null)
  const [sharedPostId, setSharedPostId] = useState(null)
  const [resenhaFicha, setResenhaFicha] = useState({
    titulo: '',
    autor: '',
    capa_url: '',
    num_paginas: '',
    pagina_atual: '',
    status: 'concluido',
    privacidade: 'publica',
    nota_geral: 5,
    personagem_favorito: '',
    momento_favorito: '',
    citacao: '',
    tags: [],
  })
  const [buscandoLivroResenha, setBuscandoLivroResenha] = useState(false)
  const [profileForm, setProfileForm] = useState({
    nomeExibicao: '',
    username: '',
    bio: '',
    link: '',
    corAvatar: '#9E4B28',
    fotoPerfil: '',
    bannerUrl: '',
    seguidores: 0,
    seguindo: 0,
  })
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => {
    if (auth?.loading) return
    if (!user) {
      router.replace('/login')
      return
    }
    const baseUsername =
      user.username ||
      `@${(user.email || user.nome || 'usuario').split('@')[0].toLowerCase().replace(/[^a-z0-9._]/g, '')}`

    try {
      const folRaw = localStorage.getItem(`hub_following_${user.id}`)
      if (folRaw) setFollowingList(JSON.parse(folRaw) || [])
      const favRaw = localStorage.getItem(`hub_favorites_${user.id}`)
      if (favRaw) setFavoriteProfiles(JSON.parse(favRaw) || [])
    } catch (_) {}

    try {
      const tRaw = localStorage.getItem(`hub_tastes_${user.id}`)
      if (tRaw !== null) setTasteItems(JSON.parse(tRaw) || [])
      else setTasteItems([])
      const dRaw = localStorage.getItem(`hub_writer_docs_${user.id}`)
      if (dRaw !== null) setWriterDocs(JSON.parse(dRaw) || [])
      else setWriterDocs([])
      const pRaw = localStorage.getItem(`hub_profile_posts_${user.id}`)
      if (pRaw !== null) {
        const parsedPosts = JSON.parse(pRaw) || []
        const seenReposts = new Set()
        const cleanedPosts = parsedPosts
          .filter((item) => {
            if ((item.texto || '').startsWith('Republicado de ')) {
              const key = `${item.livro || ''}|${item.texto}`
              if (seenReposts.has(key)) return false
              seenReposts.add(key)
            }
            return true
          })
          .map((item) => {
            let normalized = item
            if (
              (normalized.id === 9001 && normalized.curtidas === 14) ||
              (normalized.id === 9002 && (normalized.curtidas === 8 || normalized.curtidas === 9)) ||
              (normalized.id === 9003 && normalized.curtidas === 22)
            ) {
              normalized = { ...normalized, curtidas: 0, curtido: false }
            }
            const todayShort = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
            if (normalized.criadoEm === 'agora' && typeof normalized.id === 'number' && normalized.id > 1000000000000) {
              const d = new Date(normalized.id)
              const isToday = d.toDateString() === new Date().toDateString()
              const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              return {
                ...normalized,
                criadoEm: isToday
                  ? `Hoje, ${timeStr}`
                  : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
              }
            }
            if (typeof normalized.criadoEm === 'string' && normalized.criadoEm.startsWith(todayShort)) {
              return {
                ...normalized,
                criadoEm: normalized.criadoEm.replace(todayShort, 'Hoje'),
              }
            }
            return normalized
          })
        setProfilePosts(cleanedPosts)
        localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(cleanedPosts))
      } else {
        setProfilePosts([])
      }
      const sRaw = localStorage.getItem(`hub_saved_posts_${user.id}`)
      if (sRaw) setSavedProfilePostIds(JSON.parse(sRaw) || {})
      const bhRaw = localStorage.getItem(`hub_book_history_${user.id}`)
      if (bhRaw) setBookHistoryMap(JSON.parse(bhRaw) || {})
      const spRaw = localStorage.getItem(`hub_saved_public_${user.id}`)
      if (spRaw !== null) setSavedSectionPublic(spRaw === 'true')
      const estRaw = localStorage.getItem(`hub_estantes_${user.id}`)
      if (estRaw) setEstantesList(JSON.parse(estRaw) || [])
      setFichasEstante(loadFichasLeitura(user.id))
    } catch (_) {}

    try {
      const raw = localStorage.getItem(`hub_profile_${user.id}`)
      if (raw) {
        const parsed = JSON.parse(raw)
        setProfileForm({
          nomeExibicao: parsed.nomeExibicao || user.nome || '',
          username: parsed.username || baseUsername,
          bio: parsed.bio || '',
          link: parsed.link || '',
          corAvatar: parsed.corAvatar || '#9E4B28',
          fotoPerfil: parsed.fotoPerfil || '',
          bannerUrl: parsed.bannerUrl || '',
          seguidores: Number(parsed.seguidores ?? 0),
          seguindo: Number(parsed.seguindo ?? 0),
        })
      } else {
        setProfileForm({
          nomeExibicao: user.nome || '',
          username: baseUsername,
          bio: '',
          link: '',
          corAvatar: '#9E4B28',
          fotoPerfil: '',
          bannerUrl: '',
          seguidores: 0,
          seguindo: 0,
        })
      }
    } catch (_) {}
  }, [auth?.loading, user, router])

  const visitedAutor =
    typeof router.query?.autor === 'string'
      ? router.query.autor.trim()
      : typeof router.query?.visitar === 'string'
      ? router.query.visitar.trim()
      : ''
  const visitedId = typeof router.query?.id === 'string' ? router.query.id.trim() : ''
  const visitedUsernameParam = typeof router.query?.username === 'string' ? router.query.username.trim() : ''
  const visitedTipo = router.query?.tipo === 'escritora' ? 'escritora' : 'leitora'
  const visitedEditora = typeof router.query?.editora === 'string' ? router.query.editora.trim() : ''
  const isVisiting = Boolean(visitedAutor)

  const storedVisitedData = (() => {
    if (!isVisiting || typeof window === 'undefined') return null
    try {
      let matchedId = visitedId
      let matchedProfile = null
      if (matchedId) {
        const raw = localStorage.getItem(`hub_profile_${matchedId}`)
        if (raw) matchedProfile = JSON.parse(raw)
      }
      if (!matchedProfile) {
        const normName = visitedAutor.toLowerCase()
        const normUser = visitedUsernameParam.replace(/^@/, '').toLowerCase()
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i)
          if (k && k.startsWith('hub_profile_') && !k.startsWith('hub_profile_posts_')) {
            const p = JSON.parse(localStorage.getItem(k) || '{}')
            const pName = (p.nomeExibicao || p.nome || '').toLowerCase()
            const pUser = (p.username || '').replace(/^@/, '').toLowerCase()
            if ((normUser && pUser === normUser) || (normName && pName === normName)) {
              matchedProfile = p
              matchedId = k.replace('hub_profile_', '')
              break
            }
          }
        }
      }
      if (!matchedProfile && !visitedId) return null
      const pRaw = matchedId ? localStorage.getItem(`hub_profile_posts_${matchedId}`) : null
      const tRaw = matchedId ? localStorage.getItem(`hub_tastes_${matchedId}`) : null
      const fRaw = matchedId ? localStorage.getItem(`hub_fichas_leitura_${matchedId}`) : null
      const folRaw = matchedId ? localStorage.getItem(`hub_following_${matchedId}`) : null
      return {
        nome: matchedProfile?.nomeExibicao || visitedAutor,
        username: matchedProfile?.username || visitedUsernameParam || '',
        bio: matchedProfile?.bio || '',
        cor: matchedProfile?.corAvatar || '#9E4B28',
        fotoPerfil: matchedProfile?.fotoPerfil || '',
        bannerUrl: matchedProfile?.bannerUrl || '',
        posts: pRaw ? JSON.parse(pRaw) || [] : [],
        tastes: tRaw ? JSON.parse(tRaw) || [] : [],
        fichas: fRaw ? JSON.parse(fRaw) || [] : [],
        seguidores: 0,
        seguindo: folRaw ? (JSON.parse(folRaw) || []).length : 0,
      }
    } catch (_) {
      return null
    }
  })()

  const [remoteVisitedProfile, setRemoteVisitedProfile] = useState(null)
  const [loadingVisited, setLoadingVisited] = useState(false)
  const [ownDbCounts, setOwnDbCounts] = useState({ seguidores: 0, seguindo: 0 })

  useEffect(() => {
    if (isVisiting || !user?.id) return
    let active = true
    axios
      .get('/feed/perfil', { params: { id: user.id } })
      .then((res) => {
        if (active && res.data) {
          setOwnDbCounts({
            seguidores: Number(res.data.seguidores || 0),
            seguindo: Number(res.data.seguindo || 0),
          })
          if (Array.isArray(res.data.seguidoresList)) {
            setFollowersList(res.data.seguidoresList)
            try {
              localStorage.setItem(`hub_followers_${user.id}`, JSON.stringify(res.data.seguidoresList))
            } catch (_) {}
          }
          if (Array.isArray(res.data.seguindoList) && res.data.seguindoList.length > 0) {
            setFollowingList((prev) => {
              const seen = new Set(prev.map((x) => x.key))
              const merged = [...prev]
              for (const item of res.data.seguindoList) {
                if (!seen.has(item.key)) {
                  seen.add(item.key)
                  merged.push(item)
                }
              }
              return merged
            })
          }
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isVisiting, user?.id])

  useEffect(() => {
    if (!isVisiting) {
      setRemoteVisitedProfile(null)
      setLoadingVisited(false)
      return
    }
    const cacheKey = `hub_profile_cache_${visitedId || visitedAutor}`
    let hasCache = false
    try {
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (parsed?.id) {
          setRemoteVisitedProfile(parsed)
          hasCache = true
        }
      }
    } catch (_) {}

    let active = true
    if (!hasCache) setLoadingVisited(true)
    const loadRemote = async () => {
      try {
        const res = await axios.get('/feed/perfil', {
          params: {
            ...(visitedId ? { id: visitedId } : {}),
            ...(visitedAutor ? { nome: visitedAutor } : {}),
          },
        })
        if (active && res.data?.id) {
          setRemoteVisitedProfile(res.data)
          try {
            localStorage.setItem(cacheKey, JSON.stringify(res.data))
          } catch (_) {}
        }
      } catch (_) {
      } finally {
        if (active) setLoadingVisited(false)
      }
    }
    loadRemote()
    return () => {
      active = false
    }
  }, [isVisiting, visitedId, visitedAutor])

  useEffect(() => {
    if (isVisiting || !user?.id) return
    const timer = setTimeout(() => {
      axios
        .put('/feed/meu-perfil', {
          ...profileForm,
          posts: profilePosts,
          tastes: tasteItems,
          fichas: fichasEstante,
        })
        .catch(() => {})
    }, 400)
    return () => clearTimeout(timer)
  }, [isVisiting, user?.id, profileForm, profilePosts, tasteItems, fichasEstante])

  const visitedData = isVisiting
    ? remoteVisitedProfile || storedVisitedData || (loadingVisited ? null : getVisitedProfileData(visitedAutor, visitedTipo, visitedEditora))
    : null

  if (!user && !isVisiting) return null

  const ownDisplayName = profileForm.nomeExibicao.trim() || user?.nome || 'Usuária'
  const displayName = isVisiting ? (visitedData?.nome || visitedAutor) : ownDisplayName
  const shownUsername = isVisiting
    ? visitedData?.username ||
      visitedUsernameParam ||
      `@${visitedAutor
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')}`
    : profileForm.username
  const isWriter = isVisiting
    ? visitedTipo === 'escritora'
    : user?.tipo_perfil === 'escritora' ||
      user?.tipo_perfil === 'ambos' ||
      Boolean(user?.is_super_admin)
  const activeWriterBase = isVisiting
    ? visitedEditora
      ? { nome_base: visitedEditora, cargo: 'Escritora' }
      : null
    : selectedBase || bases[0] || null
  const safeHex = isVisiting
    ? visitedData?.cor || '#9E4B28'
    : /^#[0-9A-Fa-f]{6}$/.test(profileForm.corAvatar)
    ? profileForm.corAvatar
    : '#9E4B28'

  const shownPosts = isVisiting ? visitedData?.posts || [] : profilePosts
  const shownTastes = isVisiting ? visitedData?.tastes || [] : tasteItems
  const shownFichas = isVisiting ? visitedData?.fichas || [] : fichasEstante
  const isFollowingVisited = isVisiting
    ? followingList.some((f) => f.key === `autor-${visitedAutor}`)
    : false

  const shownFollowersCount = isVisiting
    ? Math.max(visitedData?.seguidores || 0, isFollowingVisited ? 1 : 0)
    : Math.max(followersList.length, ownDbCounts.seguidores)
  const shownFollowingCount = isVisiting
    ? visitedData?.seguindo || 0
    : Math.max(followingList.length, ownDbCounts.seguindo)

  const isFavoritedVisited = isVisiting
    ? favoriteProfiles.some((f) => f.key === `autor-${visitedAutor}`)
    : false

  const toggleFollowVisited = async () => {
    if (!isVisiting || !user) return
    const key = `autor-${visitedAutor}`
    const willFollow = !isFollowingVisited
    const next = willFollow
      ? [
          ...followingList,
          {
            key,
            tipo: 'autor',
            nome: visitedAutor,
            extra: visitedEditora || visitedTipo,
          },
        ]
      : followingList.filter((f) => f.key !== key)
    setFollowingList(next)
    try {
      localStorage.setItem(`hub_following_${user.id}`, JSON.stringify(next))
    } catch (_) {}

    setRemoteVisitedProfile((prev) =>
      prev
        ? {
            ...prev,
            seguidores: Math.max(0, Number(prev.seguidores || 0) + (willFollow ? 1 : -1)),
          }
        : prev
    )

    try {
      const res = await axios.post('/feed/seguir', {
        id_seguido: visitedData?.id || visitedId || null,
        nome_seguido: visitedAutor,
      })
      if (typeof res.data?.seguidores === 'number') {
        setRemoteVisitedProfile((prev) => {
          const updated = prev ? { ...prev, seguidores: res.data.seguidores } : prev
          if (updated) {
            try {
              localStorage.setItem(`hub_profile_cache_${visitedId || visitedAutor}`, JSON.stringify(updated))
            } catch (_) {}
          }
          return updated
        })
      }
    } catch (_) {}
  }

  const toggleFavoriteVisited = () => {
    if (!isVisiting || !user) return
    const key = `autor-${visitedAutor}`
    const next = isFavoritedVisited
      ? favoriteProfiles.filter((f) => f.key !== key)
      : [
          ...favoriteProfiles,
          {
            key,
            tipo: 'autor',
            nome: visitedAutor,
            extra: visitedEditora || visitedTipo,
          },
        ]
    setFavoriteProfiles(next)
    try {
      localStorage.setItem(`hub_favorites_${user.id}`, JSON.stringify(next))
    } catch (_) {}
  }

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')

  const handleImagePick = (file, field) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const next = { ...profileForm, [field]: String(reader.result || '') }
      setProfileForm(next)
      try {
        localStorage.setItem(`hub_profile_${user.id}`, JSON.stringify(next))
      } catch (_) {}
    }
    reader.readAsDataURL(file)
  }

  const handleSalvarPerfil = (e) => {
    e.preventDefault()
    try {
      localStorage.setItem(`hub_profile_${user.id}`, JSON.stringify(profileForm))
      setSavedMsg('Perfil personalizado e salvo com sucesso!')
      setShowEditModal(false)
      setTimeout(() => setSavedMsg(''), 3500)
    } catch (_) {}
  }

  return (
    <div className={styles.page}>
      {/* Banner retangular de ponta a ponta da tela */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 270,
          background: (isVisiting ? visitedData?.bannerUrl : profileForm.bannerUrl)
            ? `url(${isVisiting ? visitedData?.bannerUrl : profileForm.bannerUrl}) center/cover no-repeat`
            : `linear-gradient(120deg, ${safeHex} 0%, #3A2218 55%, #1F1510 100%)`,
          borderBottom: '1px solid rgba(120, 96, 70, 0.28)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.45) 100%)',
          }}
        />

        {/* Topo do banner (sobreposto) */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: 28,
            right: 28,
            zIndex: 3,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Link
            href="/explorar"
            className={styles.themeToggleBtn}
            aria-label="Voltar"
            title="Voltar"
          >
            <ArrowLeft size={18} />
          </Link>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!isVisiting && (
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className={styles.themeToggleBtn}
                title="Editar perfil"
                aria-label="Editar perfil"
              >
                <Pencil size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeToggleBtn}
              title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        {/* Conteúdo do banner centralizado verticalmente + Foto circular grande na direita */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 44px',
            gap: 20,
          }}
        >
          <div style={{ color: '#FFFFFF', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '2rem', color: '#FFFFFF' }}>{displayName}</h1>
              <span
                style={{
                  padding: '3px 11px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.18)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
              >
                {isVisiting ? visitedTipo : user?.is_super_admin ? 'Super Administrador' : user?.tipo_perfil || 'leitora'}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.9rem', color: 'rgba(255,255,255,0.88)', marginTop: 6 }}>
              <span>{shownUsername}</span>
            </div>

            {/* Seguidores e Seguindo clicáveis */}
            <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: '0.9rem', color: 'rgba(255,255,255,0.94)' }}>
              <button
                type="button"
                onClick={() => setFollowModalTab('seguidores')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                  font: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <strong>{shownFollowersCount}</strong> seguidores
              </button>
              <button
                type="button"
                onClick={() => setFollowModalTab('seguindo')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                  font: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <strong>{shownFollowingCount}</strong> seguindo
              </button>
            </div>

            {(isVisiting ? visitedData?.bio : profileForm.bio) && (
              <p style={{ margin: '8px 0 0', fontSize: '0.88rem', color: 'rgba(255,255,255,0.86)', maxWidth: 640 }}>
                {isVisiting ? visitedData?.bio : profileForm.bio}
              </p>
            )}

            {isVisiting && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={toggleFollowVisited}
                  className={isFollowingVisited ? styles.btnSecondary : styles.btnPrimary}
                  style={{
                    padding: '7px 16px',
                    fontSize: '0.84rem',
                    ...(isFollowingVisited ? {} : { background: safeHex, borderColor: safeHex }),
                  }}
                >
                  {isFollowingVisited ? 'Seguindo' : 'Seguir'}
                </button>
                <button
                  type="button"
                  onClick={toggleFavoriteVisited}
                  className={styles.themeToggleBtn}
                  title={isFavoritedVisited ? 'Remover dos favoritos' : 'Favoritar perfil'}
                  aria-label="Favoritar perfil"
                  style={{
                    width: 'auto',
                    padding: '0 12px',
                    gap: 6,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    ...(isFavoritedVisited
                      ? { background: '#F59E0B', color: '#FFFFFF', borderColor: '#F59E0B' }
                      : {}),
                  }}
                >
                  <Star size={15} fill={isFavoritedVisited ? '#FFFFFF' : 'none'} />
                  {isFavoritedVisited ? 'Favorita' : 'Favoritar'}
                </button>
              </div>
            )}

            {!isVisiting && profileForm.link && (
              <div style={{ marginTop: 6 }}>
                <a
                  href={profileForm.link.startsWith('http') ? profileForm.link : `https://${profileForm.link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.84rem',
                    color: '#FDE68A',
                    textDecoration: 'underline',
                  }}
                >
                  <Link2 size={13} /> {profileForm.link}
                </a>
              </div>
            )}
          </div>

          {/* Foto de perfil circular grande e centralizada na direita */}
          <div style={{ position: 'relative', flexShrink: 0, marginRight: 72 }}>
            <button
              type="button"
              onClick={() => {
                if (!isVisiting) avatarInputRef.current?.click()
              }}
              title={isVisiting ? displayName : 'Alterar foto de perfil'}
              style={{
                width: 174,
                height: 174,
                borderRadius: '50%',
                border: '4px solid rgba(245, 239, 226, 0.95)',
                background: (isVisiting ? visitedData?.fotoPerfil : profileForm.fotoPerfil)
                  ? `url(${isVisiting ? visitedData?.fotoPerfil : profileForm.fotoPerfil}) center/cover no-repeat`
                  : safeHex,
                color: '#FFFFFF',
                fontSize: '2.7rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isVisiting ? 'default' : 'pointer',
                boxShadow: '0 14px 32px rgba(0, 0, 0, 0.38)',
                overflow: 'hidden',
              }}
            >
              {!(isVisiting ? visitedData?.fotoPerfil : profileForm.fotoPerfil) && initials}
            </button>
            {!isVisiting && (
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Trocar foto de perfil"
                style={{
                  position: 'absolute',
                  right: 10,
                  bottom: 10,
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: '2px solid #FFFFFF',
                  background: safeHex,
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Camera size={15} />
              </button>
            )}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleImagePick(e.target.files?.[0], 'fotoPerfil')}
            />
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleImagePick(e.target.files?.[0], 'bannerUrl')}
            />
          </div>
        </div>
      </div>

      <main style={{ width: '100%', padding: '22px 28px 56px', boxSizing: 'border-box' }}>
        {savedMsg && <div className={styles.alertSuccess}>{savedMsg}</div>}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.85fr) minmax(300px, 1fr)',
            gap: 20,
            alignItems: 'start',
          }}
        >
          {/* Coluna Esquerda: Barra superior de filtros/abas + Feed de postagens */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <section className={styles.card} style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    {
                      id: 'publicacoes',
                      label: `Feed (${shownPosts.filter((p) => p.tipo !== 'resenha' && p.emoji !== '🔁' && p.tipo !== 'republicado' && !(p.texto || '').startsWith('Republicado')).length})`,
                    },
                    { id: 'resenhas', label: 'Resenhas' },
                    { id: 'reacoes', label: 'Reações' },
                    { id: 'estante', label: 'Estante' },
                  ].map((t) => {
                    const isFeedActive =
                      t.id === 'publicacoes' &&
                      (profileTab === 'publicacoes' || profileTab === 'curtidas' || profileTab === 'republicados')
                    const active = profileTab === t.id || isFeedActive
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setProfileTab(t.id)}
                        className={active ? styles.btnPrimary : styles.btnSecondary}
                        style={{
                          padding: '8px 14px',
                          fontSize: '0.84rem',
                          ...(active ? { background: safeHex, borderColor: safeHex } : {}),
                        }}
                      >
                        {t.label}
                      </button>
                    )
                  })}
                </div>

                {!isVisiting && (
                  <button
                    type="button"
                    onClick={() => {
                      if (profileTab === 'estante') setProfileTab('publicacoes')
                      setShowComposer((p) => !p)
                    }}
                    className={styles.btnPrimary}
                    style={{
                      padding: '8px 14px',
                      fontSize: '0.84rem',
                      background: safeHex,
                      borderColor: safeHex,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Plus size={14} /> {showComposer ? 'Fechar' : 'Nova postagem'}
                  </button>
                )}
              </div>
            </section>

            <section className={styles.card} style={{ minHeight: 380, borderTop: `3px solid ${safeHex}` }}>
              {(profileTab === 'publicacoes' || profileTab === 'curtidas' || profileTab === 'republicados') && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    borderBottom: '1px solid rgba(120, 96, 70, 0.22)',
                    marginBottom: 16,
                  }}
                >
                  {[
                    { id: 'publicacoes', label: 'Posts' },
                    { id: 'curtidas', label: 'Curtidas' },
                    { id: 'republicados', label: 'Republicados' },
                  ].map((sub) => {
                    const active = profileTab === sub.id
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setProfileTab(sub.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          borderBottom: active ? `2px solid ${safeHex}` : '2px solid transparent',
                          color: active ? safeHex : '#8A7E72',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          padding: '6px 4px 10px',
                          cursor: 'pointer',
                          marginBottom: -1,
                          transition: 'color 0.15s ease, border-color 0.15s ease',
                        }}
                      >
                        {sub.label}
                      </button>
                    )
                  })}
                </div>
              )}

              {showComposer && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (newPost.tipo === 'resenha') {
                      if (!resenhaFicha.titulo.trim() || !newPost.texto.trim()) return
                      const savedFicha = saveFichaCompleta(
                        user,
                        {
                          titulo: resenhaFicha.titulo,
                          autor: resenhaFicha.autor || 'Autora não informada',
                          capa_url: resenhaFicha.capa_url,
                          num_paginas: Number(resenhaFicha.num_paginas) || 0,
                        },
                        {
                          status: resenhaFicha.status,
                          privacidade: resenhaFicha.privacidade,
                          pagina_atual: Number(resenhaFicha.pagina_atual) || 0,
                          nota_geral: Number(resenhaFicha.nota_geral) || 5,
                          resenha: newPost.texto.trim(),
                          personagem_favorito: resenhaFicha.personagem_favorito,
                          momento_favorito: resenhaFicha.momento_favorito,
                          citacoes: resenhaFicha.citacao.trim()
                            ? [{ id: `q-${Date.now()}`, trecho: resenhaFicha.citacao.trim(), pagina: '', observacao: '' }]
                            : [],
                          tags: resenhaFicha.tags,
                          compartilhada_no_perfil: true,
                        }
                      )
                      if (savedFicha) setFichasEstante(loadFichasLeitura(user.id))

                      const created = {
                        id: Date.now(),
                        fichaId: savedFicha?.id,
                        tipo: 'resenha',
                        livro: resenhaFicha.titulo.trim(),
                        autorLivro: resenhaFicha.autor.trim(),
                        nota: Number(resenhaFicha.nota_geral || 5),
                        statusLeitura: getStatusLabel(resenhaFicha.status),
                        personagemFavorito: resenhaFicha.personagem_favorito.trim(),
                        citacao: resenhaFicha.citacao.trim(),
                        tags: resenhaFicha.tags,
                        emoji: '📖',
                        texto: newPost.texto.trim(),
                        imagem: resenhaFicha.capa_url || newPost.imagem,
                        curtidas: 0,
                        curtido: false,
                        criadoEm: `Hoje, ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                      }
                      const next = [created, ...profilePosts]
                      setProfilePosts(next)
                      try {
                        localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                      } catch (_) {}
                      setResenhaFicha({
                        titulo: '', autor: '', capa_url: '', num_paginas: '', pagina_atual: '',
                        status: 'concluido', privacidade: 'publica', nota_geral: 5,
                        personagem_favorito: '', momento_favorito: '', citacao: '', tags: [],
                      })
                      setNewPost({ tipo: 'reacao', livro: '', nota: 5, emoji: '📖', texto: '', imagem: '' })
                      setShowComposer(false)
                      setProfileTab('publicacoes')
                      return
                    }

                    if (!newPost.texto.trim()) return
                    const created = {
                      id: Date.now(),
                      tipo: newPost.tipo,
                      livro: newPost.livro.trim(),
                      nota: null,
                      emoji: newPost.emoji,
                      texto: newPost.texto.trim(),
                      imagem: newPost.imagem,
                      curtidas: 0,
                      curtido: false,
                      criadoEm: `Hoje, ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                    }
                    const next = [created, ...profilePosts]
                    setProfilePosts(next)
                    try {
                      localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                    } catch (_) {}
                    setNewPost({ tipo: 'reacao', livro: '', nota: 5, emoji: '📖', texto: '', imagem: '' })
                    setShowComposer(false)
                    setProfileTab('publicacoes')
                  }}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: `1px solid ${safeHex}44`,
                    background: 'rgba(120, 96, 70, 0.06)',
                    marginBottom: 18,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <strong style={{ fontSize: '0.96rem' }}>Publicar no seu feed</strong>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {Object.entries(POST_TYPE_LABELS).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setNewPost({ ...newPost, tipo: key })}
                          className={newPost.tipo === key ? styles.btnPrimary : styles.btnSecondary}
                          style={{
                            padding: '5px 10px',
                            fontSize: '0.76rem',
                            ...(newPost.tipo === key ? { background: safeHex, borderColor: safeHex } : {}),
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {newPost.tipo === 'resenha' ? (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        marginBottom: 10,
                        padding: 12,
                        borderRadius: 12,
                        border: `1px solid ${safeHex}35`,
                        background: 'rgba(120, 96, 70, 0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <strong style={{ fontSize: '0.86rem', color: safeHex }}>
                          Modelo de Ficha Literária (salva na Estante e no Feed)
                        </strong>
                        <button
                          type="button"
                          onClick={() => setActiveFichaModal({ open: true, ficha: null, mode: 'edit' })}
                          className={styles.btnSecondary}
                          style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                        >
                          Abrir ficha completa (13+ campos)
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                        <input
                          className={styles.input}
                          placeholder="Título do livro *"
                          value={resenhaFicha.titulo}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, titulo: e.target.value })}
                          required
                        />
                        <input
                          className={styles.input}
                          placeholder="Autor(a)"
                          value={resenhaFicha.autor}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, autor: e.target.value })}
                        />
                        <button
                          type="button"
                          disabled={buscandoLivroResenha || !resenhaFicha.titulo.trim()}
                          onClick={async () => {
                            setBuscandoLivroResenha(true)
                            const found = await buscarDadosLivroPorTitulo(resenhaFicha.titulo)
                            setBuscandoLivroResenha(false)
                            if (found) {
                              setResenhaFicha((prev) => ({
                                ...prev,
                                autor: prev.autor || found.autor,
                                capa_url: prev.capa_url || found.capa_url,
                                num_paginas: prev.num_paginas || found.num_paginas || '',
                              }))
                            }
                          }}
                          className={styles.btnSecondary}
                          style={{ padding: '0 10px', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
                        >
                          {buscandoLivroResenha ? 'Buscando...' : 'Puxar capa'}
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
                        <select
                          className={styles.select}
                          value={resenhaFicha.status}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, status: e.target.value })}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="0"
                          className={styles.input}
                          placeholder="Página atual"
                          value={resenhaFicha.pagina_atual}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, pagina_atual: e.target.value })}
                        />
                        <input
                          type="number"
                          min="0"
                          className={styles.input}
                          placeholder="Total páginas"
                          value={resenhaFicha.num_paginas}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, num_paginas: e.target.value })}
                        />
                        <select
                          className={styles.select}
                          value={resenhaFicha.privacidade}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, privacidade: e.target.value })}
                        >
                          {PRIVACIDADE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Nota geral:</span>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setResenhaFicha({ ...resenhaFicha, nota_geral: n })}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                              title={`${n} estrelas`}
                            >
                              <Star
                                size={16}
                                fill={n <= resenhaFicha.nota_geral ? safeHex : 'transparent'}
                                color={n <= resenhaFicha.nota_geral ? safeHex : '#9ca3af'}
                              />
                            </button>
                          ))}
                        </div>
                        <span style={{ fontSize: '0.78rem', color: safeHex, fontWeight: 600 }}>
                          Progresso: {calcularProgresso(resenhaFicha.pagina_atual, resenhaFicha.num_paginas, resenhaFicha.status)}%
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input
                          className={styles.input}
                          placeholder="Personagem favorito (opcional)"
                          value={resenhaFicha.personagem_favorito}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, personagem_favorito: e.target.value })}
                        />
                        <input
                          className={styles.input}
                          placeholder="Momento favorito (opcional)"
                          value={resenhaFicha.momento_favorito}
                          onChange={(e) => setResenhaFicha({ ...resenhaFicha, momento_favorito: e.target.value })}
                        />
                      </div>

                      <input
                        className={styles.input}
                        placeholder="Citação favorita do livro (opcional)..."
                        value={resenhaFicha.citacao}
                        onChange={(e) => setResenhaFicha({ ...resenhaFicha, citacao: e.target.value })}
                      />

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {TAG_SUGESTOES.slice(0, 6).map((tag) => {
                          const active = resenhaFicha.tags.includes(tag)
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() =>
                                setResenhaFicha((prev) => ({
                                  ...prev,
                                  tags: active ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
                                }))
                              }
                              className={active ? styles.btnPrimary : styles.btnSecondary}
                              style={{
                                padding: '3px 9px',
                                fontSize: '0.72rem',
                                ...(active ? { background: safeHex, borderColor: safeHex } : {}),
                              }}
                            >
                              #{tag}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, marginBottom: 10 }}>
                      <input
                        className={styles.input}
                        placeholder="Livro, texto ou obra (opcional)..."
                        value={newPost.livro}
                        onChange={(e) => setNewPost({ ...newPost, livro: e.target.value })}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {REACTION_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setNewPost({ ...newPost, emoji: em })}
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              border: newPost.emoji === em ? `2px solid ${safeHex}` : '1px solid rgba(120, 96, 70, 0.25)',
                              background: 'transparent',
                              cursor: 'pointer',
                              fontSize: '0.95rem',
                            }}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <textarea
                    className={styles.input}
                    rows={3}
                    placeholder={
                      newPost.tipo === 'resenha'
                        ? 'Escreva sua resenha pessoal para a ficha literária...'
                        : 'Compartilhe sua reação em um capítulo, um trecho marcante ou o que está achando da leitura...'
                    }
                    value={newPost.texto}
                    onChange={(e) => setNewPost({ ...newPost, texto: e.target.value })}
                    required
                    style={{ resize: 'vertical', marginBottom: 10 }}
                  />

                  {newPost.imagem && (
                    <div style={{ position: 'relative', display: 'inline-block', marginBottom: 10 }}>
                      <img
                        src={newPost.imagem}
                        alt="Prévia do anexo"
                        style={{ maxHeight: 140, borderRadius: 10, border: `1px solid ${safeHex}` }}
                      />
                      <button
                        type="button"
                        onClick={() => setNewPost({ ...newPost, imagem: '' })}
                        style={{
                          position: 'absolute', top: 6, right: 6,
                          width: 24, height: 24, borderRadius: '50%',
                          border: 'none', background: 'rgba(0,0,0,0.65)', color: '#fff',
                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => postFileRef.current?.click()}
                      style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                    >
                      <ImageIcon size={14} /> Adicionar foto
                    </button>
                    <input
                      ref={postFileRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const f = e.target.files?.[0]
                        e.target.value = ''
                        if (!f) return
                        const dataUrl = await compressImageToDataUrl(f, 960)
                        if (dataUrl) setNewPost((prev) => ({ ...prev, imagem: dataUrl }))
                      }}
                    />

                    <button
                      type="submit"
                      className={styles.btnPrimary}
                      style={{ background: safeHex, borderColor: safeHex, padding: '8px 18px', fontSize: '0.84rem' }}
                    >
                      <Send size={14} /> Publicar
                    </button>
                  </div>
                </form>
              )}

              {profileTab === 'resenhas' && (() => {
                const resenhaPosts = shownPosts.filter((p) => p.tipo === 'resenha')
                const mappedFromPosts = resenhaPosts.map((post) => {
                  const matchedFicha = shownFichas.find(
                    (f) =>
                      (post.fichaId && f.id === post.fichaId) ||
                      (post.livro && (f.obra?.titulo || '').toLowerCase() === post.livro.toLowerCase())
                  )
                  return {
                    id: post.id,
                    source: 'post',
                    post,
                    ficha: matchedFicha || null,
                    titulo: post.livro || matchedFicha?.obra?.titulo || 'Obra sem título',
                    autor: post.autorLivro || matchedFicha?.obra?.autor || displayName,
                    data: post.criadoEm || 'Recente',
                    genero: (post.genero || matchedFicha?.obra?.genero || 'RESENHA').toUpperCase(),
                    nota: Number(post.nota || matchedFicha?.notaGeral || matchedFicha?.nota_geral || 5),
                    texto: post.texto || matchedFicha?.resenha || '',
                    capa: post.imagem || matchedFicha?.obra?.capa_url || '',
                  }
                })

                const postFichaIds = new Set(mappedFromPosts.map((r) => r.ficha?.id).filter(Boolean))
                const mappedFromFichas = isVisiting
                  ? shownFichas
                      .filter((f) => f.resenha && !postFichaIds.has(f.id))
                      .map((f) => ({
                        id: `ficha_${f.id}`,
                        source: 'ficha',
                        post: null,
                        ficha: f,
                        titulo: f.obra?.titulo || 'Obra sem título',
                        autor: f.obra?.autor || displayName,
                        data: f.dataConclusao || f.dataInicio || 'Estante',
                        genero: (f.obra?.genero || 'RESENHA').toUpperCase(),
                        nota: Number(f.notaGeral || f.nota_geral || 5),
                        texto: f.resenha,
                        capa: f.obra?.capa_url || '',
                      }))
                  : []

                const resenhaItems = [...mappedFromPosts, ...mappedFromFichas]

                const openReviewFicha = (item) => {
                  if (item.ficha) {
                    setActiveFichaModal({ open: true, ficha: item.ficha, mode: 'view', readOnly: true })
                    return
                  }
                  setActiveFichaModal({
                    open: true,
                    readOnly: true,
                    ficha: {
                      obra: {
                        titulo: item.titulo,
                        autor: item.autor,
                        capa_url: item.capa || '',
                        genero: item.genero !== 'RESENHA' ? item.genero : '',
                      },
                      nota_geral: item.nota || 5,
                      resenha: item.texto || '',
                      status: 'concluido',
                      privacidade: 'publica',
                    },
                    mode: 'view',
                  })
                }

                const openPickResenha = () => {
                  let storedAba = []
                  try {
                    const raw = localStorage.getItem(`hub_aba_resenhas_${user?.id}`)
                    if (raw) {
                      const parsed = JSON.parse(raw)
                      if (Array.isArray(parsed)) {
                        storedAba = parsed.filter((r) => !(r.id === 1 || r.id === 2 || r.id === 3))
                      }
                    }
                  } catch (_) {}

                  const fromFichas = fichasEstante
                    .filter((f) => f.resenha)
                    .map((f) => ({
                      id: `ficha_${f.id}`,
                      fichaId: f.id,
                      obra: f.obra?.titulo || 'Livro',
                      autor: f.obra?.autor || displayName,
                      genero: f.obra?.genero || 'Resenha',
                      nota: Number(f.nota_geral || f.notaGeral || 5),
                      mes: 'Dez',
                      capa_url: f.obra?.capa_url || '',
                      texto: f.resenha,
                    }))

                  const seen = new Set()
                  const merged = []
                  for (const r of [...fromFichas, ...storedAba]) {
                    const key = (r.obra || '').toLowerCase().trim()
                    if (key && !seen.has(key)) {
                      seen.add(key)
                      merged.push(r)
                    }
                  }
                  setAbaResenhasProntas(merged)
                  setShowPickResenhaModal(true)
                }

                if (resenhaItems.length === 0) {
                  return (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <h2 className={styles.cardTitle} style={{ margin: 0 }}>Resenhas</h2>
                        {!isVisiting && (
                          <button
                            type="button"
                            onClick={openPickResenha}
                            className={styles.btnPrimary}
                            style={{ background: safeHex, borderColor: safeHex, padding: '8px 16px', fontSize: '0.84rem' }}
                          >
                            <Plus size={14} /> Resenhas
                          </button>
                        )}
                      </div>
                      <p className={styles.cardText} style={{ marginTop: 10 }}>
                        {isVisiting
                          ? `${displayName} ainda não publicou resenhas.`
                          : 'Adicione aqui as resenhas prontas criadas na aba de Resenhas. No perfil elas ficam disponíveis apenas para visualização.'}
                      </p>
                      <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                        {!isVisiting && (
                          <button
                            type="button"
                            onClick={openPickResenha}
                            className={styles.btnPrimary}
                            style={{ background: safeHex, borderColor: safeHex }}
                          >
                            <Plus size={14} /> Resenhas
                          </button>
                        )}
                        <Link href="/explorar?section=resenhas" className={styles.btnSecondary}>
                          Ir para aba de Resenhas
                        </Link>
                      </div>
                    </div>
                  )
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {!isVisiting && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span className={styles.cardText} style={{ fontSize: '0.84rem' }}>
                          Visualização somente leitura no perfil. Para editar ou criar novas, acesse a aba de Resenhas.
                        </span>
                        <button
                          type="button"
                          onClick={openPickResenha}
                          className={styles.btnPrimary}
                          style={{ background: safeHex, borderColor: safeHex, padding: '8px 16px', fontSize: '0.84rem' }}
                        >
                          <Plus size={14} /> Resenhas
                        </button>
                      </div>
                    )}
                    {resenhaItems.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => openReviewFicha(item)}
                        style={{
                          padding: 16,
                          borderRadius: 14,
                          border: '1px solid rgba(120, 96, 70, 0.2)',
                          background: 'rgba(120, 96, 70, 0.04)',
                          display: 'grid',
                          gridTemplateColumns: '96px minmax(0, 1fr)',
                          gap: 16,
                          alignItems: 'start',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            width: 96,
                            height: 132,
                            borderRadius: 10,
                            overflow: 'hidden',
                            background: 'rgba(120, 96, 70, 0.12)',
                            border: '1px solid rgba(120, 96, 70, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {item.capa ? (
                            <img
                              src={item.capa}
                              alt={`Capa de ${item.titulo}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <BookOpen size={28} style={{ opacity: 0.45 }} />
                          )}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <div>
                              <strong style={{ fontSize: '1.05rem', display: 'block' }}>{item.titulo}</strong>
                              <span className={styles.cardText} style={{ fontSize: '0.84rem' }}>
                                {item.autor} • {item.data}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span className={styles.roleTag}>{item.genero}</span>
                              <span className={styles.roleTag} style={{ color: '#F59E0B' }}>
                                {'★'.repeat(Math.max(1, Math.min(5, Math.round(item.nota || 5))))}
                              </span>
                            </div>
                          </div>

                          {item.texto && (
                            <p className={styles.cardText} style={{ margin: '8px 0 0', lineHeight: 1.55 }}>
                              {item.texto}
                            </p>
                          )}

                          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                openReviewFicha(item)
                              }}
                              className={styles.btnSecondary}
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            >
                              <BookOpen size={13} /> Abrir Ficha Literária
                            </button>
                            {!isVisiting && item.source === 'post' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  const next = profilePosts.filter((p) => p.id !== item.post.id)
                                  setProfilePosts(next)
                                  try {
                                    localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                                  } catch (_) {}
                                }}
                                className={styles.btnSecondary}
                                style={{
                                  padding: '6px 12px',
                                  fontSize: '0.8rem',
                                  color: '#ef4444',
                                  borderColor: 'rgba(239, 68, 68, 0.35)',
                                }}
                              >
                                <Trash2 size={13} /> Excluir
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )
              })()}

              {(profileTab === 'publicacoes' ||
                profileTab === 'reacoes' ||
                profileTab === 'curtidas' ||
                profileTab === 'republicados') && (() => {
                const isPostRepost = (p) =>
                  p.emoji === '🔁' || p.tipo === 'republicado' || (p.texto || '').startsWith('Republicado')
                const filteredPosts = shownPosts.filter((p) => {
                  if (profileTab === 'reacoes') return (p.tipo === 'reacao' || p.tipo === 'citacao' || p.tipo === 'nota') && !isPostRepost(p)
                  if (profileTab === 'curtidas') return Boolean(p.curtido)
                  if (profileTab === 'republicados') return isPostRepost(p)
                  return !isPostRepost(p) && p.tipo !== 'resenha'
                })

                if (filteredPosts.length === 0) {
                  return (
                    <div>
                      <h2 className={styles.cardTitle}>
                        {profileTab === 'reacoes'
                          ? 'Reações'
                          : profileTab === 'curtidas'
                          ? 'Curtidas'
                          : profileTab === 'republicados'
                          ? 'Republicados'
                          : 'Feed de Postagens'}
                      </h2>
                      <p className={styles.cardText} style={{ marginTop: 8 }}>
                        {isVisiting
                          ? `${displayName} ainda não possui itens nesta aba.`
                          : profileTab === 'curtidas'
                          ? 'Aqui aparecem as postagens que você curtiu.'
                          : profileTab === 'republicados'
                          ? 'Aqui aparecem as postagens que você republicou.'
                          : 'Aqui aparecem suas postagens, trechos favoritos e reações durante a leitura.'}
                      </p>
                      <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                        {!isVisiting && profileTab !== 'curtidas' && profileTab !== 'republicados' && (
                          <button
                            type="button"
                            onClick={() => setShowComposer(true)}
                            className={styles.btnPrimary}
                            style={{ background: safeHex, borderColor: safeHex }}
                          >
                            <Plus size={14} /> Escrever primeira postagem
                          </button>
                        )}
                        <Link href="/explorar" className={styles.btnSecondary}>
                          Explorar no For You
                        </Link>
                      </div>
                    </div>
                  )
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {filteredPosts.map((post) => {
                      const isRepost =
                        post.emoji === '🔁' ||
                        post.tipo === 'republicado' ||
                        (post.texto || '').startsWith('Republicado de ')
                      const legacyRepostMatch = isRepost
                        ? (post.texto || '').match(/^Republicado de ([^:]+):\s*([\s\S]*)$/)
                        : null
                      const cardAuthorName = isRepost
                        ? post.autorOriginalNome || legacyRepostMatch?.[1]?.trim() || 'Autora'
                        : displayName
                      const cardAuthorHandle = isRepost
                        ? post.autorOriginalHandle ||
                          `@${cardAuthorName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
                        : shownUsername
                      const cardAuthorAvatar = isRepost
                        ? post.autorOriginalAvatar || ''
                        : !isVisiting
                        ? profileForm.fotoPerfil
                        : ''
                      const cardInitials =
                        cardAuthorName
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')
                          .toUpperCase() || 'A'
                      const cardText = isRepost && legacyRepostMatch ? legacyRepostMatch[2] : post.texto

                      return (
                      <article
                        key={post.id}
                        style={{
                          padding: 16,
                          borderRadius: 14,
                          border: '1px solid rgba(120, 96, 70, 0.2)',
                          background: 'rgba(120, 96, 70, 0.04)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                background: cardAuthorAvatar
                                  ? `url(${cardAuthorAvatar}) center/cover`
                                  : safeHex,
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                flexShrink: 0,
                              }}
                            >
                              {!cardAuthorAvatar && cardInitials}
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                {isRepost ? (
                                  <Link
                                    href={`/perfil?visitar=${encodeURIComponent(cardAuthorName)}`}
                                    style={{ fontSize: '0.92rem', fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                                  >
                                    {cardAuthorName}
                                  </Link>
                                ) : (
                                  <strong style={{ fontSize: '0.92rem' }}>{cardAuthorName}</strong>
                                )}
                                <span className={styles.cardText} style={{ fontSize: '0.78rem' }}>
                                  {cardAuthorHandle}
                                </span>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '2px 8px',
                                    borderRadius: 999,
                                    background: `${safeHex}22`,
                                    color: safeHex,
                                    fontWeight: 600,
                                  }}
                                >
                                  {post.emoji ? `${post.emoji} ` : ''}
                                  {POST_TYPE_LABELS[post.tipo] || 'Postagem'}
                                </span>
                              </div>
                              <div className={styles.cardText} style={{ fontSize: '0.75rem', marginTop: 2 }}>
                                {post.criadoEm}
                              </div>
                            </div>
                          </div>

                          {!isVisiting && (
                            <button
                              type="button"
                              title="Excluir postagem"
                              onClick={() => {
                                const next = profilePosts.filter((item) => item.id !== post.id)
                                setProfilePosts(next)
                                try {
                                  localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                                } catch (_) {}
                              }}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                color: '#ef4444',
                                cursor: 'pointer',
                                padding: 4,
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>

                        {(post.livro || post.nota) && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                            {post.livro && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  color: safeHex,
                                }}
                              >
                                <BookOpen size={13} /> {post.livro}
                              </span>
                            )}
                            {post.nota && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    size={13}
                                    fill={n <= post.nota ? safeHex : 'transparent'}
                                    color={n <= post.nota ? safeHex : '#9ca3af'}
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                        )}

                        <p style={{ margin: '10px 0 0', fontSize: '0.92rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                          {cardText}
                        </p>

                        {(post.personagemFavorito || post.citacao || (post.tags && post.tags.length > 0)) && (
                          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {post.personagemFavorito && (
                              <div className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                                <strong>Personagem favorito:</strong> {post.personagemFavorito}
                              </div>
                            )}
                            {post.citacao && (
                              <blockquote
                                style={{
                                  margin: 0,
                                  padding: '6px 10px',
                                  borderLeft: `3px solid ${safeHex}`,
                                  fontStyle: 'italic',
                                  fontSize: '0.84rem',
                                  background: 'rgba(120, 96, 70, 0.06)',
                                  borderRadius: 6,
                                }}
                              >
                                “{post.citacao}”
                              </blockquote>
                            )}
                            {post.tags && post.tags.length > 0 && (
                              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {post.tags.map((t) => (
                                  <span key={t} className={styles.roleTag} style={{ fontSize: '0.7rem' }}>
                                    #{t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {post.fichaId && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                const found = fichasEstante.find((f) => f.id === post.fichaId)
                                if (found) setActiveFichaModal({ open: true, ficha: found, mode: 'view' })
                              }}
                              className={styles.btnSecondary}
                              style={{ padding: '5px 12px', fontSize: '0.78rem', borderColor: safeHex, color: safeHex }}
                            >
                              <BookOpen size={13} /> Abrir Ficha Literária
                            </button>
                          </div>
                        )}

                        {post.imagem && (
                          <img
                            src={post.imagem}
                            alt="Imagem da postagem"
                            style={{
                              marginTop: 10,
                              maxHeight: 280,
                              width: '100%',
                              objectFit: 'cover',
                              borderRadius: 12,
                            }}
                          />
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 12, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const next = profilePosts.map((item) =>
                                item.id === post.id
                                  ? {
                                      ...item,
                                      curtido: !item.curtido,
                                      curtidas: Math.max(0, (item.curtidas || 0) + (item.curtido ? -1 : 1)),
                                    }
                                  : item
                              )
                              setProfilePosts(next)
                              try {
                                localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                              } catch (_) {}
                            }}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: post.curtido ? '#ef4444' : 'inherit',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <Heart size={14} fill={post.curtido ? '#ef4444' : 'transparent'} />
                            {post.curtidas || 0}
                          </button>

                          <button
                            type="button"
                            onClick={() => setOpenCommentsPostId((prev) => (prev === post.id ? null : post.id))}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: openCommentsPostId === post.id ? safeHex : 'inherit',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <MessageCircle size={14} />
                            {(postComments[post.id] || []).length} comentários
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSavedProfilePostIds((prev) => {
                                const next = { ...prev, [post.id]: !prev[post.id] }
                                try {
                                  if (user?.id) localStorage.setItem(`hub_saved_posts_${user.id}`, JSON.stringify(next))
                                } catch (_) {}
                                return next
                              })
                            }}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: savedProfilePostIds[post.id] ? safeHex : 'inherit',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <Bookmark size={14} fill={savedProfilePostIds[post.id] ? safeHex : 'transparent'} />
                            {savedProfilePostIds[post.id] ? 'Salvo' : 'Salvar'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const shareText = `${displayName}${post.livro ? ` sobre ${post.livro}` : ''}: ${post.texto}`
                              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                navigator.clipboard.writeText(shareText).catch(() => {})
                              }
                              setSharedPostId(post.id)
                              setTimeout(() => setSharedPostId(null), 2000)
                            }}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: sharedPostId === post.id ? safeHex : 'inherit',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <Share2 size={14} />
                            {sharedPostId === post.id ? 'Copiado!' : 'Compartilhar'}
                          </button>
                        </div>

                        {openCommentsPostId === post.id && (
                          <div
                            style={{
                              marginTop: 12,
                              paddingTop: 10,
                              borderTop: '1px solid rgba(120, 96, 70, 0.16)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8,
                            }}
                          >
                            {(postComments[post.id] || []).length === 0 ? (
                              <div className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                                Nenhum comentário ainda. Seja a primeira a comentar!
                              </div>
                            ) : (
                              (postComments[post.id] || []).map((c) => (
                                <div
                                  key={c.id}
                                  style={{
                                    padding: '7px 10px',
                                    borderRadius: 8,
                                    background: 'rgba(120, 96, 70, 0.08)',
                                    fontSize: '0.82rem',
                                  }}
                                >
                                  <strong>{c.autor}</strong>{' '}
                                  <span className={styles.cardText} style={{ fontSize: '0.72rem' }}>• {c.hora}</span>
                                  <div style={{ marginTop: 2 }}>{c.texto}</div>
                                </div>
                              ))
                            )}

                            <form
                              onSubmit={(e) => {
                                e.preventDefault()
                                if (!commentDraft.trim()) return
                                const newComment = {
                                  id: Date.now(),
                                  autor: ownDisplayName || user?.nome || 'Leitora',
                                  texto: commentDraft.trim(),
                                  hora: 'agora',
                                }
                                setPostComments((prev) => ({
                                  ...prev,
                                  [post.id]: [...(prev[post.id] || []), newComment],
                                }))
                                setCommentDraft('')
                              }}
                              style={{ display: 'flex', gap: 8 }}
                            >
                              <input
                                className={styles.input}
                                placeholder="Escreva um comentário..."
                                value={commentDraft}
                                onChange={(e) => setCommentDraft(e.target.value)}
                                style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                              />
                              <button
                                type="submit"
                                className={styles.btnPrimary}
                                style={{ padding: '7px 12px', fontSize: '0.8rem', background: safeHex, borderColor: safeHex }}
                              >
                                Enviar
                              </button>
                            </form>
                          </div>
                        )}
                      </article>
                      )
                    })}
                  </div>
                )
              })()}

              {profileTab === 'estante' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                    <div>
                      <h2 className={styles.cardTitle} style={{ margin: 0 }}>Minha Estante</h2>
                      <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.86rem' }}>
                        Crie prateleiras personalizadas por tema, mês ou gênero e organize suas leituras.
                      </p>
                    </div>
                    {!isVisiting && (
                      <button
                        type="button"
                        onClick={() => setShowEstanteModal(true)}
                        className={styles.btnPrimary}
                        style={{ background: safeHex, borderColor: safeHex, padding: '8px 14px', fontSize: '0.82rem' }}
                      >
                        <Plus size={14} /> Criar estante
                      </button>
                    )}
                  </div>

                  {estantesList.filter((e) => !isVisiting || !String(e.visibilidade || '').startsWith('Privado')).length === 0 ? (
                    <p className={styles.cardText}>
                      Nenhuma estante criada ainda. Clique em “Criar estante” para montar sua primeira prateleira.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 18 }}>
                      {estantesList
                        .filter((e) => e.showInProfile !== false && (!isVisiting || !String(e.visibilidade || '').startsWith('Privado')))
                        .map((est) => {
                          const shelfColor = est.cor || safeHex
                          const livros = Array.isArray(est.livros) ? est.livros : []
                          const lidosCount = livros.filter((lv) => {
                            const ficha = shownFichas.find((f) => (f.obra?.titulo || '').toLowerCase() === (lv.titulo || '').toLowerCase())
                            return ficha ? ficha.status === 'concluido' || ficha.progresso === 100 : false
                          }).length

                          return (
                            <div
                              key={est.id}
                              style={{
                                padding: '16px 18px',
                                borderRadius: 14,
                                border: `1px solid ${shelfColor}`,
                                background: 'rgba(120, 96, 70, 0.04)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 14,
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                                <div>
                                  <strong style={{ fontSize: '1.08rem', display: 'block' }}>{est.nome}</strong>
                                  {est.descricao && (
                                    <p className={styles.cardText} style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
                                      {est.descricao}
                                    </p>
                                  )}
                                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                    <span
                                      className={styles.roleTag}
                                      style={{ background: `${shelfColor}30`, color: shelfColor, fontWeight: 700, fontSize: '0.72rem' }}
                                    >
                                      {lidosCount} lidos
                                    </span>
                                    <span
                                      className={styles.roleTag}
                                      style={{ background: `${shelfColor}30`, color: shelfColor, fontWeight: 700, fontSize: '0.72rem' }}
                                    >
                                      {livros.length} {livros.length === 1 ? 'livro' : 'livros'}
                                    </span>
                                  </div>
                                </div>

                                {!isVisiting && (
                                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setBookSearchQuery('')
                                        setBookSearchResults([])
                                        setBookFilterFormato('Todos')
                                        setBookFilterIdioma('Todos')
                                        setBookSearchEstanteId(est.id)
                                      }}
                                      className={styles.btnPrimary}
                                      style={{ background: shelfColor, borderColor: shelfColor, padding: '7px 14px', fontSize: '0.82rem' }}
                                    >
                                      <Plus size={14} /> Adicionar livro
                                    </button>
                                    <button
                                      type="button"
                                      aria-label="Opções da estante"
                                      onClick={() => setEstanteMenuOpenId((prev) => (prev === est.id ? null : est.id))}
                                      className={styles.themeToggleBtn}
                                      style={{ width: 34, height: 34, borderRadius: 10 }}
                                    >
                                      <MoreVertical size={15} />
                                    </button>
                                    {estanteMenuOpenId === est.id && (
                                      <div
                                        className={styles.card}
                                        style={{
                                          position: 'absolute',
                                          top: '100%',
                                          right: 0,
                                          marginTop: 6,
                                          minWidth: 168,
                                          padding: 6,
                                          zIndex: 25,
                                        }}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingEstanteId(est.id)
                                            setEstanteForm({
                                              nome: est.nome || '',
                                              descricao: est.descricao || '',
                                              cor: est.cor || '#9E4B28',
                                              visibilidade: est.visibilidade || 'Aberta para todos',
                                            })
                                            setEstanteMenuOpenId(null)
                                            setShowEstanteModal(true)
                                          }}
                                          style={{
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '7px 10px',
                                            borderRadius: 8,
                                            border: 'none',
                                            background: 'transparent',
                                            color: 'inherit',
                                            fontSize: '0.82rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                          }}
                                        >
                                          <Pencil size={13} /> Editar prateleira
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const next = est.createdInProfile
                                              ? estantesList.filter((x) => x.id !== est.id)
                                              : estantesList.map((x) => (x.id === est.id ? { ...x, showInProfile: false } : x))
                                            setEstantesList(next)
                                            setEstanteMenuOpenId(null)
                                            try {
                                              localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                                            } catch (_) {}
                                          }}
                                          style={{
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '7px 10px',
                                            borderRadius: 8,
                                            border: 'none',
                                            background: 'transparent',
                                            color: '#ef4444',
                                            fontSize: '0.82rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                          }}
                                        >
                                          <Trash2 size={13} /> Excluir estante
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              {livros.length === 0 ? (
                                <div style={{ padding: '26px 12px', textAlign: 'center' }}>
                                  <BookOpen size={42} style={{ color: shelfColor, opacity: 0.75, marginBottom: 8 }} />
                                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Adicione seus livros.</div>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                                  {livros.map((lv) => {
                                    const matchingFicha = shownFichas.find(
                                      (f) => (f.obra?.titulo || '').toLowerCase() === (lv.titulo || '').toLowerCase()
                                    )
                                    const pct = matchingFicha ? matchingFicha.progresso || 0 : 0
                                    return (
                                      <div
                                        key={lv.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => {
                                          if (isVisiting) {
                                            if (matchingFicha) {
                                              setActiveFichaModal({ open: true, ficha: matchingFicha, mode: 'view', readOnly: true })
                                            }
                                            return
                                          }
                                          setShelfBookSubmenu(null)
                                          setShelfBookMenu({
                                            estanteId: est.id,
                                            book: lv,
                                            ficha: matchingFicha || null,
                                            shelfColor,
                                          })
                                        }}
                                        title={`${lv.titulo} — ${lv.autor}`}
                                        style={{
                                          width: 108,
                                          cursor: !isVisiting || matchingFicha ? 'pointer' : 'default',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: 6,
                                        }}
                                      >
                                        <div
                                          style={{
                                            width: 108,
                                            height: 156,
                                            borderRadius: 8,
                                            overflow: 'hidden',
                                            border: '1px solid rgba(120, 96, 70, 0.28)',
                                            background: 'rgba(18, 13, 10, 0.4)',
                                          }}
                                        >
                                          {lv.capa_url ? (
                                            <img
                                              src={lv.capa_url}
                                              alt={lv.titulo}
                                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                            />
                                          ) : (
                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                              <BookOpen size={24} style={{ color: shelfColor }} />
                                            </div>
                                          )}
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                          <span
                                            style={{
                                              display: 'inline-block',
                                              padding: '1px 8px',
                                              borderRadius: 999,
                                              fontSize: '0.7rem',
                                              fontWeight: 700,
                                              background: 'rgba(18, 13, 10, 0.72)',
                                              color: '#FFFFFF',
                                              marginBottom: 4,
                                            }}
                                          >
                                            {pct}%
                                          </span>
                                          <div style={{ height: 5, borderRadius: 999, background: 'rgba(120,96,70,0.22)', overflow: 'hidden' }}>
                                            <div style={{ width: `${pct}%`, height: '100%', background: shelfColor }} />
                                          </div>
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          )
                        })}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Coluna Direita: Base da Escritora (se for escritora) + Portfólio (Gostos ou PDF/Canva) + 2 cards pequenos */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {isWriter && activeWriterBase && (
              <section className={styles.card} style={{ padding: '12px 16px', borderTop: `3px solid ${safeHex}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: safeHex,
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {(activeWriterBase.nome_base || 'E').slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#8A7E72', fontWeight: 700 }}>
                        Editora / Base
                      </div>
                      <strong style={{ fontSize: '0.96rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {activeWriterBase.nome_base}
                      </strong>
                    </div>
                  </div>
                  <span className={styles.roleTag}>{activeWriterBase.cargo}</span>
                </div>
              </section>
            )}

            {/* Meus Destaques (Leitora) OU Portfólio PDF/Canva (Escritora) */}
            {!isWriter ? (
              <section className={styles.card} style={{ borderTop: `3px solid ${safeHex}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong style={{ fontSize: '0.98rem' }}>Meus Destaques</strong>
                  {!isVisiting && (
                    <button
                      type="button"
                      onClick={() => setShowAddTaste((p) => !p)}
                      className={styles.btnSecondary}
                      style={{ padding: '5px 10px', fontSize: '0.78rem', borderColor: safeHex, color: safeHex }}
                    >
                      <Plus size={13} /> {showAddTaste ? 'Fechar' : 'Adicionar'}
                    </button>
                  )}
                </div>

                {showAddTaste && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!newTaste.titulo.trim()) return
                      const next = [...tasteItems, { id: Date.now(), ...newTaste }]
                      setTasteItems(next)
                      setTasteSlide(next.length - 1)
                      try {
                        localStorage.setItem(`hub_tastes_${user.id}`, JSON.stringify(next))
                      } catch (_) {}
                      setNewTaste({ titulo: '', categoria: '', descricao: '', foto: '/img/covers/jardim-sinais.jpg' })
                      setCoverResults([])
                      setCoverSearchMsg('')
                      setShowAddTaste(false)
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid rgba(120, 96, 70, 0.2)',
                      marginBottom: 14,
                    }}
                  >
                    <div className={styles.formGroup}>
                      <label className={styles.label}>O que você gosta?</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className={styles.input}
                          placeholder="Ex: Orgulho e Preconceito, Taylor Swift, Interestelar..."
                          value={newTaste.titulo}
                          onChange={(e) => setNewTaste({ ...newTaste, titulo: e.target.value })}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => searchCoverSuggestions(newTaste.titulo, newTaste.categoria)}
                          disabled={searchingCovers || newTaste.titulo.trim().length < 2}
                          className={styles.btnSecondary}
                          title="Buscar capa pelo nome"
                          style={{ padding: '0 12px', fontSize: '0.78rem', whiteSpace: 'nowrap', flexShrink: 0 }}
                        >
                          <Search size={13} /> {searchingCovers ? 'Buscando...' : 'Buscar capa'}
                        </button>
                      </div>
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Categoria</label>
                      <input
                        className={styles.input}
                        placeholder="Ex: Livro, Música, Filme, Série"
                        value={newTaste.categoria}
                        onChange={(e) => setNewTaste({ ...newTaste, categoria: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Descrição</label>
                      <input
                        className={styles.input}
                        placeholder="Conte por que você gosta disso ou deixe uma indicação..."
                        value={newTaste.descricao}
                        onChange={(e) => setNewTaste({ ...newTaste, descricao: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>
                        Capa encontrada automaticamente (ou escolha uma padrão)
                      </label>
                      {coverSearchMsg && (
                        <div style={{ fontSize: '0.75rem', color: safeHex, marginBottom: 6, fontWeight: 600 }}>
                          {coverSearchMsg}
                        </div>
                      )}
                      {coverResults.length > 0 && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                          {coverResults.map((item, idx) => (
                            <button
                              key={`${item.url}-${idx}`}
                              type="button"
                              onClick={() => {
                                setNewTaste({ ...newTaste, foto: item.url })
                                setTasteCoverZoom(item)
                              }}
                              title={`${item.label} — ${item.subtitle} (clique para ampliar)`}
                              style={{
                                width: 50,
                                height: 64,
                                borderRadius: 8,
                                padding: 0,
                                border: newTaste.foto === item.url ? `2px solid ${safeHex}` : '1px solid rgba(120, 96, 70, 0.25)',
                                overflow: 'hidden',
                                cursor: 'zoom-in',
                              }}
                            >
                              <img src={item.url} alt={item.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                        {TASTE_PHOTO_OPTIONS.map((opt) => (
                          <button
                            key={opt.url}
                            type="button"
                            onClick={() => setNewTaste({ ...newTaste, foto: opt.url })}
                            title={opt.label}
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: 8,
                              padding: 0,
                              border: newTaste.foto === opt.url ? `2px solid ${safeHex}` : '1px solid rgba(120, 96, 70, 0.25)',
                              overflow: 'hidden',
                              cursor: 'pointer',
                            }}
                          >
                            <img src={opt.url} alt={opt.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <button type="submit" className={styles.btnPrimary} style={{ width: '100%', background: safeHex, borderColor: safeHex }}>
                      Salvar nos destaques
                    </button>
                  </form>
                )}

                {shownTastes.length === 0 ? (
                  <p className={styles.cardText}>Nenhum destaque adicionado ainda.</p>
                ) : (() => {
                  const idx = Math.min(tasteSlide, shownTastes.length - 1)
                  const current = shownTastes[idx]
                  return (
                    <div>
                      <div
                        style={{
                          position: 'relative',
                          borderRadius: 12,
                          overflow: 'hidden',
                          height: 240,
                          marginBottom: 10,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 10,
                        }}
                      >
                        <img
                          src={current.foto || '/img/covers/cronicas-neblina.jpg'}
                          alt=""
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            filter: 'blur(20px) brightness(0.58)',
                            transform: 'scale(1.15)',
                            pointerEvents: 'none',
                          }}
                        />
                        <img
                          src={current.foto || '/img/covers/cronicas-neblina.jpg'}
                          alt={current.titulo}
                          style={{
                            position: 'relative',
                            zIndex: 1,
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            borderRadius: 8,
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
                            display: 'block',
                          }}
                        />
                        {shownTastes.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label="Anterior"
                              onClick={() => setTasteSlide((idx - 1 + shownTastes.length) % shownTastes.length)}
                              style={{
                                position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
                                width: 32, height: 32, borderRadius: '50%', border: 'none',
                                background: 'rgba(0,0,0,0.58)', color: '#fff',
                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                zIndex: 2,
                              }}
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label="Próximo"
                              onClick={() => setTasteSlide((idx + 1) % shownTastes.length)}
                              style={{
                                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                                width: 32, height: 32, borderRadius: '50%', border: 'none',
                                background: 'rgba(0,0,0,0.58)', color: '#fff',
                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                zIndex: 2,
                              }}
                            >
                              <ChevronRight size={16} />
                            </button>
                          </>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong>{current.titulo}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={styles.roleTag}>{idx + 1} / {shownTastes.length}</span>
                          {!isVisiting && (
                            <button
                              type="button"
                              title="Remover dos destaques"
                              aria-label="Remover dos destaques"
                              onClick={() => {
                                const next = tasteItems.filter((item) => item.id !== current.id)
                                setTasteItems(next)
                                setTasteSlide((prev) => Math.max(0, Math.min(prev, next.length - 1)))
                                try {
                                  localStorage.setItem(`hub_tastes_${user.id}`, JSON.stringify(next))
                                } catch (_) {}
                              }}
                              style={{
                                border: '1px solid rgba(220, 38, 38, 0.35)',
                                background: 'rgba(220, 38, 38, 0.08)',
                                color: '#ef4444',
                                borderRadius: 8,
                                padding: '4px 7px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={12} />
                              Tirar
                            </button>
                          )}
                        </div>
                      </div>
                      {current.categoria && (
                        <div style={{ fontSize: '0.78rem', color: safeHex, fontWeight: 600, marginTop: 2 }}>
                          {current.categoria}
                        </div>
                      )}
                      {current.descricao && (
                        <p className={styles.cardText} style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                          {current.descricao}
                        </p>
                      )}
                    </div>
                  )
                })()}
              </section>
            ) : (
              <section className={styles.card} style={{ borderTop: `3px solid ${safeHex}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong style={{ fontSize: '0.98rem' }}>Portfólio (PDF / Canva)</strong>
                  {!isVisiting && (
                    <button
                      type="button"
                      onClick={() => setShowAddDoc((p) => !p)}
                      className={styles.btnSecondary}
                      style={{ padding: '5px 10px', fontSize: '0.78rem', borderColor: safeHex, color: safeHex }}
                    >
                      <Plus size={13} /> {showAddDoc ? 'Fechar' : 'Adicionar'}
                    </button>
                  )}
                </div>

                {!isVisiting && showAddDoc && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!newDoc.titulo.trim() || !newDoc.url.trim()) return
                      const next = [...writerDocs, { id: Date.now(), ...newDoc }]
                      setWriterDocs(next)
                      setWriterSlide(next.length - 1)
                      try {
                        localStorage.setItem(`hub_writer_docs_${user.id}`, JSON.stringify(next))
                      } catch (_) {}
                      setNewDoc({ titulo: '', tipo: 'canva', url: '' })
                      setShowAddDoc(false)
                    }}
                    style={{ padding: 12, borderRadius: 12, border: '1px solid rgba(120, 96, 70, 0.2)', marginBottom: 14 }}
                  >
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Título do portfólio</label>
                      <input
                        className={styles.input}
                        value={newDoc.titulo}
                        onChange={(e) => setNewDoc({ ...newDoc, titulo: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Formato</label>
                      <select
                        className={styles.select}
                        value={newDoc.tipo}
                        onChange={(e) => setNewDoc({ ...newDoc, tipo: e.target.value })}
                      >
                        <option value="canva">Apresentação do Canva (Link)</option>
                        <option value="pdf">Arquivo PDF</option>
                      </select>
                    </div>
                    {newDoc.tipo === 'canva' ? (
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Link do Canva</label>
                        <input
                          className={styles.input}
                          placeholder="https://www.canva.com/design/..."
                          value={newDoc.url}
                          onChange={(e) => setNewDoc({ ...newDoc, url: e.target.value })}
                          required
                        />
                      </div>
                    ) : (
                      <div className={styles.formGroup}>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => docPdfRef.current?.click()}
                        >
                          <FileText size={14} /> {newDoc.url ? 'PDF selecionado ✓' : 'Escolher arquivo PDF'}
                        </button>
                        <input
                          ref={docPdfRef}
                          type="file"
                          accept=".pdf,application/pdf"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (!f) return
                            const reader = new FileReader()
                            reader.onload = () => setNewDoc((prev) => ({ ...prev, url: String(reader.result || '') }))
                            reader.readAsDataURL(f)
                          }}
                        />
                      </div>
                    )}
                    <button type="submit" className={styles.btnPrimary} style={{ width: '100%', background: safeHex, borderColor: safeHex }}>
                      Salvar portfólio
                    </button>
                  </form>
                )}

                {writerDocs.length === 0 ? (
                  <p className={styles.cardText} style={{ margin: 0, fontSize: '0.86rem' }}>
                    Adicione seu portfólio em PDF ou apresentação do Canva para exibir seus trabalhos.
                  </p>
                ) : (() => {
                  const idx = Math.min(writerSlide, writerDocs.length - 1)
                  const current = writerDocs[idx]
                  return (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <strong>{current.titulo}</strong>
                        <span className={styles.roleTag}>{current.tipo.toUpperCase()} • {idx + 1}/{writerDocs.length}</span>
                      </div>
                      {current.tipo === 'pdf' ? (
                        <iframe
                          src={current.url}
                          title={current.titulo}
                          style={{ width: '100%', height: 220, borderRadius: 10, border: '1px solid rgba(120, 96, 70, 0.2)' }}
                        />
                      ) : (
                        <div style={{ padding: 14, borderRadius: 10, border: '1px solid rgba(120, 96, 70, 0.2)' }}>
                          <a
                            href={current.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: safeHex, fontWeight: 600, textDecoration: 'underline' }}
                          >
                            Abrir apresentação no Canva →
                          </a>
                        </div>
                      )}
                      {writerDocs.length > 1 && (
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            style={{ flex: 1, padding: '6px 10px' }}
                            onClick={() => setWriterSlide((idx - 1 + writerDocs.length) % writerDocs.length)}
                          >
                            <ChevronLeft size={14} /> Anterior
                          </button>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            style={{ flex: 1, padding: '6px 10px' }}
                            onClick={() => setWriterSlide((idx + 1) % writerDocs.length)}
                          >
                            Próximo <ChevronRight size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })()}
              </section>
            )}

            {/* Aba / Card de Salvos (Pública ou Privada) */}
            {(() => {
              const savedItems = isVisiting
                ? []
                : profilePosts.filter((p) => savedProfilePostIds[p.id])
              return (
                <section className={styles.card} style={{ borderTop: `3px solid ${safeHex}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <strong style={{ fontSize: '0.98rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Bookmark size={15} style={{ color: safeHex }} /> Salvos ({isVisiting ? 0 : savedItems.length})
                    </strong>

                    {!isVisiting ? (
                      <button
                        type="button"
                        onClick={() => {
                          const next = !savedSectionPublic
                          setSavedSectionPublic(next)
                          try {
                            if (user?.id) localStorage.setItem(`hub_saved_public_${user.id}`, String(next))
                          } catch (_) {}
                        }}
                        className={styles.btnSecondary}
                        title="Alterar privacidade dos salvos"
                        style={{
                          padding: '4px 10px',
                          fontSize: '0.74rem',
                          borderColor: savedSectionPublic ? safeHex : 'rgba(120, 96, 70, 0.3)',
                          color: savedSectionPublic ? safeHex : '#8A7E72',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        {savedSectionPublic ? <Globe size={12} /> : <Lock size={12} />}
                        {savedSectionPublic ? 'Pública' : 'Privada'}
                      </button>
                    ) : (
                      <span className={styles.roleTag} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem' }}>
                        <Lock size={11} /> Privada
                      </span>
                    )}
                  </div>

                  {isVisiting ? (
                    <p className={styles.cardText} style={{ margin: 0, fontSize: '0.84rem' }}>
                      Os itens salvos de {displayName} são privados.
                    </p>
                  ) : savedItems.length === 0 ? (
                    <p className={styles.cardText} style={{ margin: 0, fontSize: '0.84rem' }}>
                      Clique em <strong>Salvar</strong> nas postagens do feed para guardá-las aqui. Você pode deixar esta lista pública ou privada.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {savedItems.map((item) => (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedSavedPost(item)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setSelectedSavedPost(item)
                            }
                          }}
                          style={{
                            padding: '9px 11px',
                            borderRadius: 10,
                            border: '1px solid rgba(120, 96, 70, 0.2)',
                            background: 'rgba(120, 96, 70, 0.05)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 8,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            {item.livro && (
                              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: safeHex }}>
                                {item.livro}
                              </div>
                            )}
                            <div
                              className={styles.cardText}
                              style={{
                                fontSize: '0.82rem',
                                marginTop: 2,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.texto}
                            </div>
                          </div>
                          <button
                            type="button"
                            title="Remover dos salvos"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSavedProfilePostIds((prev) => {
                                const next = { ...prev, [item.id]: false }
                                try {
                                  if (user?.id) localStorage.setItem(`hub_saved_posts_${user.id}`, JSON.stringify(next))
                                } catch (_) {}
                                return next
                              })
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#8A7E72',
                              cursor: 'pointer',
                              padding: 2,
                              flexShrink: 0,
                            }}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )
            })()}
          </div>
        </div>
      </main>

      {/* Modal largo de personalização do perfil */}
      {showEditModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowEditModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(15, 11, 9, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 780,
              maxHeight: '92vh',
              overflowY: 'auto',
              position: 'relative',
              padding: 0,
            }}
          >
            {/* Prévia do perfil igual à 3ª foto (banner + avatar circular com lápis) */}
            <div
              style={{
                position: 'relative',
                height: 155,
                borderRadius: '14px 14px 0 0',
                background: profileForm.bannerUrl
                  ? `url(${profileForm.bannerUrl}) center/cover no-repeat`
                  : `linear-gradient(120deg, ${safeHex} 0%, #3A2218 65%, #1F1510 100%)`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: 'rgba(0, 0, 0, 0.52)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  Prévia do perfil
                </span>
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  title="Alterar banner"
                  aria-label="Alterar banner"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(0, 0, 0, 0.58)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  aria-label="Fechar"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(0, 0, 0, 0.58)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              {/* Foto de perfil circular com lápis na borda */}
              <div
                style={{
                  position: 'absolute',
                  left: 26,
                  bottom: -42,
                  width: 92,
                  height: 92,
                }}
              >
                <div
                  onClick={() => avatarInputRef.current?.click()}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    border: '4px solid #241D19',
                    background: profileForm.fotoPerfil
                      ? `url(${profileForm.fotoPerfil}) center/cover no-repeat`
                      : safeHex,
                    color: '#FFFFFF',
                    fontSize: '1.6rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {!profileForm.fotoPerfil && initials}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Alterar foto de perfil"
                  aria-label="Alterar foto de perfil"
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: -2,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: '2px solid #241D19',
                    background: '#3A2E28',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Pencil size={12} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSalvarPerfil} style={{ padding: '56px 26px 24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nome de exibição</label>
                  <input
                    className={styles.input}
                    value={profileForm.nomeExibicao}
                    onChange={(e) => setProfileForm({ ...profileForm, nomeExibicao: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Nome de usuário (não editável)</label>
                  <input
                    className={styles.input}
                    value={profileForm.username}
                    disabled
                    readOnly
                    style={{ opacity: 0.68, cursor: 'not-allowed' }}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Biografia</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Conte um pouco sobre você, suas leituras e interesses..."
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Link</label>
                  <input
                    className={styles.input}
                    placeholder="https://seusite.com"
                    value={profileForm.link}
                    onChange={(e) => setProfileForm({ ...profileForm, link: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Cor do perfil (#HEX)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="color"
                      value={safeHex}
                      onChange={(e) => setProfileForm({ ...profileForm, corAvatar: e.target.value })}
                      title="Escolher cor do perfil"
                      style={{
                        width: 40,
                        height: 38,
                        padding: 0,
                        border: 'none',
                        borderRadius: 8,
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    />
                    <input
                      className={styles.input}
                      style={{ width: 120, padding: '8px 12px', fontSize: '0.88rem' }}
                      maxLength={7}
                      placeholder="#9E4B28"
                      value={profileForm.corAvatar}
                      onChange={(e) => {
                        let v = e.target.value.trim()
                        if (v && !v.startsWith('#')) v = `#${v}`
                        setProfileForm({ ...profileForm, corAvatar: v.slice(0, 7) })
                      }}
                    />
                  </div>
                  <span className={styles.cardText} style={{ fontSize: '0.76rem', display: 'block', marginTop: 5 }}>
                    Usada nas decorações e botões visíveis no seu perfil público.
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  type="submit"
                  className={styles.btnPrimary}
                  style={{ flex: 1, background: safeHex, borderColor: safeHex }}
                >
                  Salvar alterações
                </button>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => setShowEditModal(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Seguidores / Seguindo */}
      {followModalTab && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFollowModalTab(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(15, 11, 9, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 460, padding: 22 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setFollowModalTab('seguidores')}
                  className={followModalTab === 'seguidores' ? styles.btnPrimary : styles.btnSecondary}
                  style={{
                    padding: '6px 14px',
                    fontSize: '0.84rem',
                    ...(followModalTab === 'seguidores' ? { background: safeHex, borderColor: safeHex } : {}),
                  }}
                >
                  Seguidores ({followersList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFollowModalTab('seguindo')}
                  className={followModalTab === 'seguindo' ? styles.btnPrimary : styles.btnSecondary}
                  style={{
                    padding: '6px 14px',
                    fontSize: '0.84rem',
                    ...(followModalTab === 'seguindo' ? { background: safeHex, borderColor: safeHex } : {}),
                  }}
                >
                  Seguindo ({followingList.length})
                </button>
              </div>
              <button
                type="button"
                className={styles.themeToggleBtn}
                onClick={() => setFollowModalTab(null)}
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </div>

            {followModalTab === 'seguidores' ? (() => {
              const segList = isVisiting ? (visitedData?.seguidoresList || []) : followersList
              return segList.length === 0 ? (
                <p className={styles.cardText} style={{ margin: '12px 0' }}>
                  {isVisiting ? `${displayName} ainda não possui seguidores.` : 'Você ainda não possui seguidores.'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
                  {segList.map((f, idx) => (
                    <Link
                      key={f.key || idx}
                      href={`/perfil?autor=${encodeURIComponent(f.nome)}${f.id ? `&id=${encodeURIComponent(f.id)}` : ''}`}
                      onClick={() => setFollowModalTab(null)}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        border: '1px solid rgba(120, 96, 70, 0.18)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        color: 'inherit',
                        textDecoration: 'none',
                      }}
                    >
                      <div>
                        <strong>{f.nome}</strong>
                        {f.extra && <div className={styles.cardText} style={{ fontSize: '0.76rem' }}>{f.extra}</div>}
                      </div>
                      <span className={styles.cardText} style={{ fontSize: '0.74rem' }}>Ver perfil →</span>
                    </Link>
                  ))}
                </div>
              )
            })() : (() => {
              const sdoList = isVisiting ? (visitedData?.seguindoList || []) : followingList
              return sdoList.length === 0 ? (
              <p className={styles.cardText} style={{ margin: '12px 0' }}>
                {isVisiting ? `${displayName} ainda não está seguindo ninguém.` : 'Você ainda não está seguindo nenhuma autora ou editora.'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
                {sdoList.map((f) => (
                  <div
                    key={f.key || f.nome}
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      border: '1px solid rgba(120, 96, 70, 0.18)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Link
                      href={`/perfil?autor=${encodeURIComponent(f.nome)}${f.id ? `&id=${encodeURIComponent(f.id)}` : ''}`}
                      onClick={() => setFollowModalTab(null)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'inherit', textDecoration: 'none', flex: 1 }}
                    >
                      <Users size={16} style={{ color: safeHex }} />
                      <div>
                        <strong>{f.nome}</strong>
                        <div className={styles.cardText} style={{ fontSize: '0.78rem' }}>
                          {f.tipo === 'editora' ? 'Editora' : 'Perfil'} {f.extra ? `• ${f.extra}` : ''}
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
              )
            })()}
          </div>
        </div>
      )}
      {selectedSavedPost && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSavedPost(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            background: 'rgba(12, 9, 7, 0.72)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(620px, 100%)',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderTop: `3px solid ${safeHex}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bookmark size={16} style={{ color: safeHex }} />
                <strong>Publicação salva</strong>
                <span className={styles.roleTag} style={{ fontSize: '0.72rem' }}>
                  {POST_TYPE_LABELS[selectedSavedPost.tipo] || 'Postagem'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSavedPost(null)}
                className={styles.themeToggleBtn}
                aria-label="Fechar publicação salva"
              >
                <X size={16} />
              </button>
            </div>

            {selectedSavedPost.livro && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <BookOpen size={15} style={{ color: safeHex }} />
                <strong style={{ fontSize: '1.05rem', color: safeHex }}>{selectedSavedPost.livro}</strong>
              </div>
            )}

            {selectedSavedPost.nota && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={15}
                    fill={n <= selectedSavedPost.nota ? safeHex : 'transparent'}
                    color={n <= selectedSavedPost.nota ? safeHex : '#9ca3af'}
                  />
                ))}
              </div>
            )}

            <p style={{ margin: '4px 0 12px', fontSize: '0.96rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {selectedSavedPost.texto}
            </p>

            {selectedSavedPost.imagem && (
              <img
                src={selectedSavedPost.imagem}
                alt={selectedSavedPost.livro || 'Imagem salva'}
                style={{
                  width: '100%',
                  maxHeight: 320,
                  objectFit: 'cover',
                  borderRadius: 12,
                  marginBottom: 12,
                }}
              />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                {selectedSavedPost.criadoEm} • {selectedSavedPost.curtidas || 0} curtidas
              </span>
              {selectedSavedPost.fichaId && (
                <button
                  type="button"
                  onClick={() => {
                    const found = fichasEstante.find((f) => f.id === selectedSavedPost.fichaId)
                    setSelectedSavedPost(null)
                    if (found) setActiveFichaModal({ open: true, ficha: found, mode: 'view' })
                  }}
                  className={styles.btnPrimary}
                  style={{ padding: '7px 14px', fontSize: '0.82rem', background: safeHex, borderColor: safeHex }}
                >
                  <BookOpen size={14} /> Abrir Ficha Literária
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tasteCoverZoom && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setTasteCoverZoom(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            background: 'rgba(12, 9, 7, 0.84)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(420px, 100%)', textAlign: 'center', borderTop: `3px solid ${safeHex}` }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: '0.96rem', textAlign: 'left' }}>{tasteCoverZoom.label}</strong>
              <button
                type="button"
                onClick={() => setTasteCoverZoom(null)}
                className={styles.themeToggleBtn}
                aria-label="Fechar prévia"
              >
                <X size={16} />
              </button>
            </div>
            {tasteCoverZoom.subtitle && (
              <div className={styles.cardText} style={{ fontSize: '0.82rem', marginBottom: 12, textAlign: 'left' }}>
                {tasteCoverZoom.subtitle}
              </div>
            )}
            <img
              src={tasteCoverZoom.url}
              alt={tasteCoverZoom.label}
              style={{
                maxWidth: '100%',
                maxHeight: '55vh',
                borderRadius: 12,
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto 14px',
              }}
            />
            <button
              type="button"
              onClick={() => {
                setNewTaste((prev) => ({ ...prev, foto: tasteCoverZoom.url }))
                setTasteCoverZoom(null)
              }}
              className={styles.btnPrimary}
              style={{ width: '100%', background: safeHex, borderColor: safeHex }}
            >
              Usar esta capa
            </button>
          </div>
        </div>
      )}

      {showEstanteModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowEstanteModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            background: 'rgba(12, 9, 7, 0.78)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(520px, 100%)', borderTop: `3px solid ${estanteForm.cor || safeHex}` }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <strong style={{ fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Bookmark size={18} style={{ color: estanteForm.cor || safeHex }} /> Criar Nova Prateleira
              </strong>
              <button
                type="button"
                onClick={() => setShowEstanteModal(false)}
                className={styles.themeToggleBtn}
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!estanteForm.nome.trim()) return
                let next
                if (editingEstanteId !== null) {
                  next = estantesList.map((s) =>
                    s.id === editingEstanteId
                      ? {
                          ...s,
                          nome: estanteForm.nome.trim(),
                          descricao: estanteForm.descricao.trim(),
                          cor: estanteForm.cor || safeHex,
                          visibilidade: estanteForm.visibilidade,
                        }
                      : s
                  )
                } else {
                  const created = {
                    id: Date.now(),
                    nome: estanteForm.nome.trim(),
                    descricao: estanteForm.descricao.trim(),
                    cor: estanteForm.cor || safeHex,
                    visibilidade: estanteForm.visibilidade,
                    createdInProfile: true,
                    showInProfile: true,
                  }
                  next = [created, ...estantesList]
                }
                setEstantesList(next)
                try {
                  localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                } catch (_) {}
                setEditingEstanteId(null)
                setEstanteForm({
                  nome: '',
                  descricao: '',
                  cor: '#9E4B28',
                  visibilidade: 'Aberta para todos',
                })
                setShowEstanteModal(false)
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div className={styles.formGroup}>
                <label className={styles.label}>Nome da prateleira</label>
                <input
                  className={styles.input}
                  placeholder="Ex.: Leituras de Outono, Favoritos do Ano..."
                  value={estanteForm.nome}
                  onChange={(e) => setEstanteForm({ ...estanteForm, nome: e.target.value })}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Sobre esta prateleira (opcional)</label>
                <textarea
                  className={styles.textarea}
                  rows={3}
                  maxLength={150}
                  placeholder="Descreva o clima, tema ou tipo de livros que você quer reunir aqui..."
                  value={estanteForm.descricao}
                  onChange={(e) => setEstanteForm({ ...estanteForm, descricao: e.target.value })}
                />
                <div style={{ fontSize: '0.75rem', color: '#8A7E72', marginTop: 4 }}>
                  {estanteForm.descricao.length}/150 caracteres
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Cor de destaque</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  {['#9E4B28', '#4A6B5D', '#7D3B56', '#50637A', '#B47B38'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setEstanteForm({ ...estanteForm, cor: hex })}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        border: estanteForm.cor === hex ? '2px solid #FFFFFF' : '1px solid rgba(120,96,70,0.35)',
                        background: hex,
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => estanteColorRef.current?.click()}
                    className={styles.btnSecondary}
                    style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                  >
                    <Pencil size={12} /> Personalizar ({estanteForm.cor})
                  </button>
                  <input
                    ref={estanteColorRef}
                    type="color"
                    value={estanteForm.cor}
                    onChange={(e) => setEstanteForm({ ...estanteForm, cor: e.target.value })}
                    style={{ display: 'none' }}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Privacidade</label>
                <select
                  className={styles.select}
                  value={estanteForm.visibilidade}
                  onChange={(e) => setEstanteForm({ ...estanteForm, visibilidade: e.target.value })}
                >
                  <option value="Aberta para todos">Aberta para todos</option>
                  <option value="Somente seguidores">Somente seguidores</option>
                  <option value="Privado - Só eu">Privada (só você)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 6 }}>
                <button type="button" onClick={() => setShowEstanteModal(false)} className={styles.btnSecondary}>
                  Voltar
                </button>
                <button
                  type="submit"
                  className={styles.btnPrimary}
                  style={{ background: estanteForm.cor || safeHex, borderColor: estanteForm.cor || safeHex }}
                >
                  {editingEstanteId !== null ? 'Salvar alterações' : 'Criar prateleira'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bookSearchEstanteId !== null && (() => {
        const targetShelf = estantesList.find((e) => e.id === bookSearchEstanteId)
        const shelfColor = targetShelf?.cor || safeHex
        const filteredResults = bookSearchResults.filter((b) => {
          if (bookFilterFormato !== 'Todos' && b.formato !== bookFilterFormato) return false
          if (bookFilterIdioma !== 'Todos' && b.idioma !== bookFilterIdioma) return false
          return true
        })

        return (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setBookSearchEstanteId(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 98,
              background: 'rgba(12, 9, 7, 0.8)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <div
              className={styles.card}
              onClick={(e) => e.stopPropagation()}
              style={{ width: 'min(640px, 100%)', maxHeight: '88vh', overflowY: 'auto', borderTop: `3px solid ${shelfColor}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <strong style={{ fontSize: '1.12rem' }}>Pesquisar livro</strong>
                <button
                  type="button"
                  onClick={() => setBookSearchEstanteId(null)}
                  className={styles.themeToggleBtn}
                  aria-label="Fechar"
                >
                  <X size={16} />
                </button>
              </div>

              <label className={styles.label} style={{ display: 'block', marginBottom: 6 }}>
                Procure pela obra, autoria, ISBN ou link Amazon:
              </label>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8A7E72' }}
                />
                <input
                  className={styles.input}
                  style={{ paddingLeft: 38, paddingRight: 34, borderColor: shelfColor }}
                  placeholder="Pelo menos 3 caracteres"
                  value={bookSearchQuery}
                  onChange={(e) => setBookSearchQuery(e.target.value)}
                  autoFocus
                />
                {bookSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setBookSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#8A7E72',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
                <span className={styles.roleTag} style={{ padding: '5px 10px', fontSize: '0.78rem' }}>
                  Filtros
                </span>
                <select
                  className={styles.select}
                  value={bookFilterFormato}
                  onChange={(e) => setBookFilterFormato(e.target.value)}
                  style={{ width: 'auto', padding: '5px 10px', fontSize: '0.78rem' }}
                >
                  <option value="Todos">Formato: Todos</option>
                  <option value="Físico">Físico</option>
                  <option value="E-book">E-book</option>
                </select>
                <select
                  className={styles.select}
                  value={bookFilterIdioma}
                  onChange={(e) => setBookFilterIdioma(e.target.value)}
                  style={{ width: 'auto', padding: '5px 10px', fontSize: '0.78rem' }}
                >
                  <option value="Todos">Idioma: Todos</option>
                  <option value="Português">Português</option>
                  <option value="Inglês">Inglês</option>
                </select>
              </div>

              {bookSearching ? (
                <p className={styles.cardText}>Buscando livros...</p>
              ) : bookSearchQuery.trim().length >= 3 && filteredResults.length === 0 ? (
                <p className={styles.cardText}>Nenhum livro encontrado com esse termo.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
                  {filteredResults.map((bk) => (
                    <div
                      key={bk.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '68px minmax(0, 1fr) auto',
                        gap: 14,
                        alignItems: 'center',
                        padding: 12,
                        borderRadius: 12,
                        border: '1px solid rgba(120, 96, 70, 0.22)',
                        background: 'rgba(120, 96, 70, 0.05)',
                      }}
                    >
                      {bk.capa_url ? (
                        <img
                          src={bk.capa_url}
                          alt={bk.titulo}
                          onLoad={(e) => {
                            if (e.currentTarget.naturalWidth <= 2) {
                              e.currentTarget.style.display = 'none'
                            }
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                          style={{ width: 68, height: 100, objectFit: 'cover', borderRadius: 6, background: 'rgba(120, 96, 70, 0.14)' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 68,
                            height: 100,
                            borderRadius: 6,
                            background: 'rgba(120, 96, 70, 0.14)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <BookOpen size={22} style={{ opacity: 0.55 }} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.96rem', display: 'block' }}>{bk.titulo}</strong>
                        <div className={styles.cardText} style={{ fontSize: '0.82rem', marginTop: 2 }}>
                          por {bk.autor}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                          <span className={styles.roleTag} style={{ fontSize: '0.72rem' }}>{bk.num_paginas} pág.</span>
                          <span className={styles.roleTag} style={{ fontSize: '0.72rem' }}>{bk.formato}</span>
                          <span className={styles.roleTag} style={{ fontSize: '0.72rem' }}>{bk.idioma}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updatedShelves = estantesList.map((s) => {
                            if (s.id !== bookSearchEstanteId) return s
                            const prevBooks = Array.isArray(s.livros) ? s.livros : []
                            if (prevBooks.some((x) => x.titulo.toLowerCase() === bk.titulo.toLowerCase())) return s
                            return { ...s, livros: [...prevBooks, bk] }
                          })
                          setEstantesList(updatedShelves)
                          try {
                            localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(updatedShelves))
                          } catch (_) {}

                          if (user?.id) {
                            saveFichaCompleta(
                              user,
                              {
                                titulo: bk.titulo,
                                autor: bk.autor,
                                capa_url: bk.capa_url,
                                num_paginas: bk.num_paginas,
                                editora: bk.editora,
                                ano_publicacao: bk.ano_publicacao,
                                sinopse: bk.sinopse,
                                isbn: bk.isbn,
                                idioma_edicao: bk.idioma,
                                genero: bk.genero,
                                formato: bk.formato === 'E-book' ? 'digital' : 'fisico',
                              },
                              { status: 'quero_ler', pagina_atual: 0, privacidade: 'publica' }
                            )
                            setFichasEstante(loadFichasLeitura(user.id))
                          }
                          setBookSearchEstanteId(null)
                        }}
                        className={styles.btnPrimary}
                        style={{ background: shelfColor, borderColor: shelfColor, padding: '8px 14px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                      >
                        <Plus size={14} /> Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: 8, marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={() => {
                    setManualBookForm((prev) => ({
                      ...prev,
                      titulo: prev.titulo || bookSearchQuery.trim(),
                    }))
                    setShowManualBookForm((p) => !p)
                  }}
                  className={styles.btnSecondary}
                  style={{ width: '100%', justifyContent: 'center', fontSize: '0.84rem' }}
                >
                  <Plus size={14} /> {showManualBookForm ? 'Fechar cadastro manual' : 'Não encontrou o livro? Cadastrar manualmente'}
                </button>

                {showManualBookForm && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!manualBookForm.titulo.trim() || !manualBookForm.autor.trim()) return
                      const newBook = {
                        id: `manual_${Date.now()}`,
                        titulo: manualBookForm.titulo.trim(),
                        autor: manualBookForm.autor.trim(),
                        num_paginas: Number(manualBookForm.num_paginas) || 200,
                        formato: manualBookForm.formato,
                        idioma: manualBookForm.idioma,
                        genero: manualBookForm.genero.trim(),
                        capa_url: manualBookForm.capa_url.trim(),
                      }
                      const updatedShelves = estantesList.map((s) => {
                        if (s.id !== bookSearchEstanteId) return s
                        const prevBooks = Array.isArray(s.livros) ? s.livros : []
                        return { ...s, livros: [...prevBooks, newBook] }
                      })
                      setEstantesList(updatedShelves)
                      try {
                        localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(updatedShelves))
                      } catch (_) {}

                      if (user?.id) {
                        saveFichaCompleta(
                          user,
                          {
                            titulo: newBook.titulo,
                            autor: newBook.autor,
                            capa_url: newBook.capa_url,
                            num_paginas: newBook.num_paginas,
                            idioma_edicao: newBook.idioma,
                            genero: newBook.genero,
                            formato: newBook.formato === 'E-book' ? 'digital' : 'fisico',
                          },
                          { status: 'quero_ler', pagina_atual: 0, privacidade: 'publica' }
                        )
                        setFichasEstante(loadFichasLeitura(user.id))
                      }

                      setManualBookForm({
                        titulo: '',
                        autor: '',
                        num_paginas: '',
                        formato: 'Físico',
                        idioma: 'Português',
                        genero: '',
                        capa_url: '',
                      })
                      setShowManualBookForm(false)
                      setBookSearchEstanteId(null)
                    }}
                    style={{
                      marginTop: 10,
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid rgba(120, 96, 70, 0.28)',
                      background: 'rgba(120, 96, 70, 0.06)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>Cadastrar livro manualmente</strong>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <div>
                        <label className={styles.label}>Título *</label>
                        <input
                          className={styles.input}
                          placeholder="Nome do livro"
                          value={manualBookForm.titulo}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, titulo: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className={styles.label}>Autor(a) *</label>
                        <input
                          className={styles.input}
                          placeholder="Nome da autora ou autor"
                          value={manualBookForm.autor}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, autor: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
                      <div>
                        <label className={styles.label}>Páginas</label>
                        <input
                          type="number"
                          min="1"
                          className={styles.input}
                          placeholder="Ex: 320"
                          value={manualBookForm.num_paginas}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, num_paginas: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className={styles.label}>Formato</label>
                        <select
                          className={styles.select}
                          value={manualBookForm.formato}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, formato: e.target.value })}
                        >
                          <option value="Físico">Físico</option>
                          <option value="E-book">E-book</option>
                        </select>
                      </div>
                      <div>
                        <label className={styles.label}>Idioma</label>
                        <select
                          className={styles.select}
                          value={manualBookForm.idioma}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, idioma: e.target.value })}
                        >
                          <option value="Português">Português</option>
                          <option value="Inglês">Inglês</option>
                          <option value="Espanhol">Espanhol</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <div>
                        <label className={styles.label}>Gênero</label>
                        <input
                          className={styles.input}
                          placeholder="Ex: Romance, Fantasia"
                          value={manualBookForm.genero}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, genero: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className={styles.label}>URL da capa (opcional)</label>
                        <input
                          className={styles.input}
                          placeholder="https://..."
                          value={manualBookForm.capa_url}
                          onChange={(e) => setManualBookForm({ ...manualBookForm, capa_url: e.target.value })}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setShowManualBookForm(false)}
                        className={styles.btnSecondary}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className={styles.btnPrimary}
                        style={{ background: shelfColor, borderColor: shelfColor }}
                      >
                        <Plus size={14} /> Salvar e adicionar à estante
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
                <button type="button" onClick={() => setBookSearchEstanteId(null)} className={styles.btnSecondary}>
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {shelfBookMenu && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 9, 6, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 1350,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setShelfBookMenu(null)}
        >
          <div
            className={styles.card}
            style={{
              width: '100%',
              maxWidth: 360,
              padding: 14,
              borderRadius: 16,
              background: 'var(--bg-elevated, #1d1612)',
              border: `1px solid ${shelfBookMenu.shelfColor || safeHex}55`,
              boxShadow: '0 18px 44px rgba(0, 0, 0, 0.55)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, marginBottom: 8, borderBottom: '1px solid rgba(120, 96, 70, 0.2)' }}>
              {shelfBookMenu.book.capa_url ? (
                <img
                  src={shelfBookMenu.book.capa_url}
                  alt={shelfBookMenu.book.titulo}
                  style={{ width: 38, height: 54, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
                />
              ) : (
                <div style={{ width: 38, height: 54, borderRadius: 6, background: 'rgba(120, 96, 70, 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <BookOpen size={16} />
                </div>
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {shelfBookMenu.book.titulo}
                </strong>
                <span className={styles.cardText} style={{ fontSize: '0.78rem' }}>
                  {shelfBookMenu.book.autor}
                </span>
              </div>
              <button type="button" onClick={() => setShelfBookMenu(null)} className={styles.btnSecondary} style={{ padding: '4px 7px' }}>
                <X size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => {
                  const total = Number(shelfBookMenu.ficha?.obra?.num_paginas || shelfBookMenu.book.num_paginas || 200)
                  const atual = Number(shelfBookMenu.ficha?.pagina_atual || 0)
                  const now = new Date()
                  const dt = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
                  setProgressForm({
                    modo: 'paginas',
                    valor: atual,
                    data: dt,
                    emocao: '',
                    notaRapida: '',
                  })
                  setProgressModalBook({
                    book: shelfBookMenu.book,
                    ficha: shelfBookMenu.ficha,
                    shelfColor: shelfBookMenu.shelfColor,
                    totalPaginas: total,
                  })
                  setShelfBookMenu(null)
                }}
                className={styles.btnSecondary}
                style={{ justifyContent: 'flex-start', padding: '9px 12px', fontSize: '0.86rem', border: 'none', background: `${shelfBookMenu.shelfColor || safeHex}1c` }}
              >
                <Plus size={15} style={{ color: '#22c55e' }} /> Atualizar progresso
              </button>

              <button
                type="button"
                onClick={() => {
                  setHistoryTab('registros')
                  setHistoryModalBook({
                    book: shelfBookMenu.book,
                    ficha: shelfBookMenu.ficha,
                    shelfColor: shelfBookMenu.shelfColor,
                  })
                  setShelfBookMenu(null)
                }}
                className={styles.btnSecondary}
                style={{ justifyContent: 'flex-start', padding: '9px 12px', fontSize: '0.86rem', border: 'none', background: 'transparent' }}
              >
                <FileText size={15} /> Ver históricos
              </button>

              <div style={{ borderTop: '1px solid rgba(120, 96, 70, 0.16)', margin: '4px 0' }} />

              <button
                type="button"
                onClick={() => setShelfBookSubmenu((p) => (p === 'status' ? null : 'status'))}
                className={styles.btnSecondary}
                style={{ justifyContent: 'space-between', padding: '9px 12px', fontSize: '0.86rem', border: 'none', background: shelfBookSubmenu === 'status' ? 'rgba(120, 96, 70, 0.12)' : 'transparent' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <BookOpen size={15} /> Definir status
                </span>
                <ChevronRight size={15} style={{ transform: shelfBookSubmenu === 'status' ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {shelfBookSubmenu === 'status' && (
                <div style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 4 }}>
                  {[
                    { value: 'lendo', label: 'Tornar leitura atual' },
                    { value: 'concluido', label: 'Marcar como concluído' },
                    { value: 'pausado', label: 'Pausar leitura' },
                    { value: 'quero_ler', label: 'Quero ler' },
                  ].map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => {
                        if (user?.id) {
                          saveFichaCompleta(
                            user,
                            {
                              titulo: shelfBookMenu.book.titulo,
                              autor: shelfBookMenu.book.autor,
                              capa_url: shelfBookMenu.book.capa_url || '',
                              num_paginas: shelfBookMenu.book.num_paginas || 0,
                            },
                            {
                              ...(shelfBookMenu.ficha || {}),
                              status: st.value,
                              privacidade: shelfBookMenu.ficha?.privacidade || 'publica',
                            }
                          )
                          setFichasEstante(loadFichasLeitura(user.id))
                        }
                        setShelfBookMenu(null)
                      }}
                      className={styles.btnSecondary}
                      style={{ justifyContent: 'flex-start', padding: '7px 10px', fontSize: '0.82rem', border: 'none', background: 'rgba(120, 96, 70, 0.08)' }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShelfBookSubmenu((p) => (p === 'detalhes' ? null : 'detalhes'))}
                className={styles.btnSecondary}
                style={{ justifyContent: 'space-between', padding: '9px 12px', fontSize: '0.86rem', border: 'none', background: shelfBookSubmenu === 'detalhes' ? 'rgba(120, 96, 70, 0.12)' : 'transparent' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Star size={15} /> Detalhes da obra
                </span>
                <ChevronRight size={15} style={{ transform: shelfBookSubmenu === 'detalhes' ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {shelfBookSubmenu === 'detalhes' && (
                <div style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 4 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickSynopsisBook(shelfBookMenu.book)
                      setShelfBookMenu(null)
                    }}
                    className={styles.btnSecondary}
                    style={{ justifyContent: 'flex-start', padding: '7px 10px', fontSize: '0.82rem', border: 'none', background: 'rgba(120, 96, 70, 0.08)' }}
                  >
                    Sinopse rápida
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = shelfBookMenu.ficha || {
                        obra: {
                          titulo: shelfBookMenu.book.titulo,
                          autor: shelfBookMenu.book.autor,
                          capa_url: shelfBookMenu.book.capa_url || '',
                          num_paginas: shelfBookMenu.book.num_paginas || 0,
                        },
                        status: 'quero_ler',
                        privacidade: 'publica',
                      }
                      setShelfBookMenu(null)
                      setActiveFichaModal({ open: true, ficha: f, mode: 'edit', readOnly: false })
                    }}
                    className={styles.btnSecondary}
                    style={{ justifyContent: 'flex-start', padding: '7px 10px', fontSize: '0.82rem', border: 'none', background: 'rgba(120, 96, 70, 0.08)' }}
                  >
                    Corrigir dados e páginas
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShelfBookSubmenu((p) => (p === 'organizacao' ? null : 'organizacao'))}
                className={styles.btnSecondary}
                style={{ justifyContent: 'space-between', padding: '9px 12px', fontSize: '0.86rem', border: 'none', background: shelfBookSubmenu === 'organizacao' ? 'rgba(120, 96, 70, 0.12)' : 'transparent' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Bookmark size={15} /> Organização
                </span>
                <ChevronRight size={15} style={{ transform: shelfBookSubmenu === 'organizacao' ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>

              {shelfBookSubmenu === 'organizacao' && (
                <div style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 4 }}>
                  {estantesList
                    .filter((other) => other.id !== shelfBookMenu.estanteId)
                    .map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => {
                          const updated = estantesList.map((s) => {
                            if (s.id === shelfBookMenu.estanteId) {
                              return { ...s, livros: (s.livros || []).filter((x) => x.id !== shelfBookMenu.book.id) }
                            }
                            if (s.id === other.id) {
                              const prevBooks = Array.isArray(s.livros) ? s.livros : []
                              if (prevBooks.some((x) => x.titulo.toLowerCase() === shelfBookMenu.book.titulo.toLowerCase())) return s
                              return { ...s, livros: [...prevBooks, shelfBookMenu.book] }
                            }
                            return s
                          })
                          setEstantesList(updated)
                          try {
                            localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(updated))
                          } catch (_) {}
                          setShelfBookMenu(null)
                        }}
                        className={styles.btnSecondary}
                        style={{ justifyContent: 'flex-start', padding: '7px 10px', fontSize: '0.82rem', border: 'none', background: 'rgba(120, 96, 70, 0.08)' }}
                      >
                        Mover para “{other.nome}”
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = estantesList.map((s) =>
                        s.id === shelfBookMenu.estanteId
                          ? { ...s, livros: (s.livros || []).filter((x) => x.id !== shelfBookMenu.book.id) }
                          : s
                      )
                      setEstantesList(updated)
                      try {
                        localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(updated))
                      } catch (_) {}
                      setShelfBookMenu(null)
                    }}
                    className={styles.btnSecondary}
                    style={{ justifyContent: 'flex-start', padding: '7px 10px', fontSize: '0.82rem', border: 'none', color: '#ef4444', background: 'rgba(239, 68, 68, 0.08)' }}
                  >
                    <Trash2 size={14} /> Remover da estante
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {quickSynopsisBook && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 9, 6, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 1360,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setQuickSynopsisBook(null)}
        >
          <div
            className={styles.card}
            style={{ width: '100%', maxWidth: 460, padding: 20, borderRadius: 16, background: 'var(--bg-elevated, #1d1612)', border: `1px solid ${safeHex}55` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '1.05rem' }}>{quickSynopsisBook.titulo}</strong>
              <button type="button" onClick={() => setQuickSynopsisBook(null)} className={styles.btnSecondary} style={{ padding: '4px 8px' }}>
                <X size={15} />
              </button>
            </div>
            <p className={styles.cardText} style={{ fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
              {quickSynopsisBook.sinopse || 'Sinopse ainda não cadastrada para esta edição.'}
            </p>
          </div>
        </div>
      )}

      {progressModalBook && (() => {
        const accent = progressModalBook.shelfColor || safeHex
        const total = Math.max(1, Number(progressModalBook.totalPaginas || 200))
        const pageValue =
          progressForm.modo === 'porcentagem'
            ? Math.min(total, Math.max(0, Math.round((Number(progressForm.valor || 0) / 100) * total)))
            : Math.min(total, Math.max(0, Number(progressForm.valor || 0)))
        const pct = Math.min(100, Math.round((pageValue / total) * 100))

        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(12, 9, 6, 0.72)',
              backdropFilter: 'blur(4px)',
              zIndex: 1370,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
            onClick={() => setProgressModalBook(null)}
          >
            <form
              className={styles.card}
              style={{
                width: '100%',
                maxWidth: 500,
                padding: 22,
                borderRadius: 16,
                background: 'var(--bg-elevated, #1d1612)',
                border: `1px solid ${accent}66`,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault()
                const bookTitle = progressModalBook.book.titulo
                const historyKey = (bookTitle || '').toLowerCase().trim()
                const newEntry = {
                  id: Date.now(),
                  pagina: pageValue,
                  totalPaginas: total,
                  porcentagem: pct,
                  data: progressForm.data || new Date().toLocaleDateString('pt-BR'),
                  emocao: progressForm.emocao,
                  notaRapida: progressForm.notaRapida.trim(),
                }
                const nextHist = {
                  ...bookHistoryMap,
                  [historyKey]: [newEntry, ...(bookHistoryMap[historyKey] || [])],
                }
                setBookHistoryMap(nextHist)
                try {
                  localStorage.setItem(`hub_book_history_${user.id}`, JSON.stringify(nextHist))
                } catch (_) {}

                if (user?.id) {
                  saveFichaCompleta(
                    user,
                    {
                      titulo: progressModalBook.book.titulo,
                      autor: progressModalBook.book.autor,
                      capa_url: progressModalBook.book.capa_url || '',
                      num_paginas: total,
                    },
                    {
                      ...(progressModalBook.ficha || {}),
                      pagina_atual: pageValue,
                      status: pct >= 100 ? 'concluido' : 'lendo',
                      privacidade: progressModalBook.ficha?.privacidade || 'publica',
                    }
                  )
                  setFichasEstante(loadFichasLeitura(user.id))
                }
                setProgressModalBook(null)
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 className={styles.cardTitle} style={{ margin: 0 }}>Progresso de leitura</h3>
                  <span className={styles.cardText} style={{ fontSize: '0.8rem' }}>{progressModalBook.book.titulo}</span>
                </div>
                <button type="button" onClick={() => setProgressModalBook(null)} className={styles.btnSecondary} style={{ padding: '5px 8px' }}>
                  <X size={15} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'end' }}>
                <div>
                  <label className={styles.label}>Como você está lendo?</label>
                  <select
                    className={styles.select}
                    value={progressForm.modo}
                    onChange={(e) => {
                      const nextMode = e.target.value
                      setProgressForm((prev) => ({
                        ...prev,
                        modo: nextMode,
                        valor: nextMode === 'porcentagem' ? pct : pageValue,
                      }))
                    }}
                  >
                    <option value="paginas">Páginas</option>
                    <option value="porcentagem">Porcentagem (%)</option>
                  </select>
                </div>
                <div>
                  <label className={styles.label}>Qual seu progresso?</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="number"
                      min="0"
                      max={progressForm.modo === 'porcentagem' ? 100 : total}
                      className={styles.input}
                      value={progressForm.valor}
                      onChange={(e) => setProgressForm({ ...progressForm, valor: Number(e.target.value) })}
                    />
                    <span className={styles.cardText} style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                      {progressForm.modo === 'porcentagem' ? '%' : `de ${total} pág.`}
                    </span>
                  </div>
                </div>
              </div>

              <input
                type="range"
                min="0"
                max={progressForm.modo === 'porcentagem' ? 100 : total}
                value={progressForm.valor}
                onChange={(e) => setProgressForm({ ...progressForm, valor: Number(e.target.value) })}
                style={{ width: '100%', accentColor: accent }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', opacity: 0.8 }}>
                <span>Página {pageValue} de {total}</span>
                <strong>{pct}% concluído</strong>
              </div>

              <div>
                <label className={styles.label}>Quando você leu?</label>
                <input
                  className={styles.input}
                  value={progressForm.data}
                  onChange={(e) => setProgressForm({ ...progressForm, data: e.target.value })}
                />
              </div>

              <div>
                <label className={styles.label}>Como você se sentiu?</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['📖 Empolgado(a)', '😭 Emocionado(a)', '🤯 Surpreso(a)', '🔥 Viciado(a)', '🥰 Apaixonado(a)'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setProgressForm((prev) => ({ ...prev, emocao: prev.emocao === em ? '' : em }))}
                      className={progressForm.emocao === em ? styles.btnPrimary : styles.btnSecondary}
                      style={{
                        padding: '5px 10px',
                        fontSize: '0.78rem',
                        ...(progressForm.emocao === em ? { background: accent, borderColor: accent } : {}),
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={styles.label}>O que está achando? (mensagem rápida)</label>
                <textarea
                  className={styles.textarea}
                  rows={2}
                  placeholder="Compartilhe uma reação rápida sobre esse trecho da leitura..."
                  value={progressForm.notaRapida}
                  onChange={(e) => setProgressForm({ ...progressForm, notaRapida: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => setProgressModalBook(null)} className={styles.btnSecondary}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnPrimary} style={{ background: accent, borderColor: accent }}>
                  Salvar progresso
                </button>
              </div>
            </form>
          </div>
        )
      })()}

      {historyModalBook && (() => {
        const accent = historyModalBook.shelfColor || safeHex
        const historyKey = (historyModalBook.book.titulo || '').toLowerCase().trim()
        const entries = bookHistoryMap[historyKey] || []
        const latestFicha = shownFichas.find((f) => (f.obra?.titulo || '').toLowerCase().trim() === historyKey) || historyModalBook.ficha

        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(12, 9, 6, 0.72)',
              backdropFilter: 'blur(4px)',
              zIndex: 1370,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
            onClick={() => setHistoryModalBook(null)}
          >
            <div
              className={styles.card}
              style={{
                width: '100%',
                maxWidth: 620,
                maxHeight: '82vh',
                overflowY: 'auto',
                padding: 22,
                borderRadius: 16,
                background: 'var(--bg-elevated, #1d1612)',
                border: `1px solid ${accent}66`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <h3 className={styles.cardTitle} style={{ margin: 0 }}>Históricos de leitura</h3>
                  <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                    Livro: <strong>{historyModalBook.book.titulo}</strong>
                  </p>
                </div>
                <button type="button" onClick={() => setHistoryModalBook(null)} className={styles.btnSecondary} style={{ padding: '5px 8px' }}>
                  <X size={15} />
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 14, paddingBottom: 10, borderBottom: '1px solid rgba(120, 96, 70, 0.2)' }}>
                <button
                  type="button"
                  onClick={() => setHistoryTab('registros')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: historyTab === 'registros' ? accent : 'inherit',
                    fontWeight: historyTab === 'registros' ? 700 : 500,
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                  }}
                >
                  Registros ({entries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab('resumos')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: historyTab === 'resumos' ? accent : 'inherit',
                    fontWeight: historyTab === 'resumos' ? 700 : 500,
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                  }}
                >
                  Resumos
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 14, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const total = Number(latestFicha?.obra?.num_paginas || historyModalBook.book.num_paginas || 200)
                    const atual = Number(latestFicha?.pagina_atual || 0)
                    const now = new Date()
                    const dt = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
                    setProgressForm({ modo: 'paginas', valor: atual, data: dt, emocao: '', notaRapida: '' })
                    setProgressModalBook({
                      book: historyModalBook.book,
                      ficha: latestFicha,
                      shelfColor: accent,
                      totalPaginas: total,
                    })
                    setHistoryModalBook(null)
                  }}
                  className={styles.btnPrimary}
                  style={{ background: accent, borderColor: accent, padding: '7px 14px', fontSize: '0.84rem' }}
                >
                  <Plus size={14} /> Atualizar
                </button>

                {latestFicha && (
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryModalBook(null)
                      setActiveFichaModal({ open: true, ficha: latestFicha, mode: 'view', readOnly: false })
                    }}
                    className={styles.btnSecondary}
                    style={{ fontSize: '0.82rem' }}
                  >
                    <BookOpen size={14} /> Abrir Ficha Literária
                  </button>
                )}
              </div>

              {historyTab === 'registros' ? (
                entries.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '28px 12px' }}>
                    <BookOpen size={36} style={{ color: accent, opacity: 0.6, marginBottom: 8 }} />
                    <p className={styles.cardText} style={{ margin: 0 }}>Nenhum histórico ainda...</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          border: '1px solid rgba(120, 96, 70, 0.22)',
                          background: 'rgba(120, 96, 70, 0.06)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '0.88rem', color: accent }}>
                            Página {entry.pagina} de {entry.totalPaginas} ({entry.porcentagem}%)
                          </strong>
                          <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>{entry.data}</span>
                        </div>
                        {entry.emocao && (
                          <div style={{ marginTop: 6 }}>
                            <span className={styles.roleTag} style={{ fontSize: '0.74rem' }}>{entry.emocao}</span>
                          </div>
                        )}
                        {entry.notaRapida && (
                          <p className={styles.cardText} style={{ margin: '8px 0 0', fontSize: '0.85rem', lineHeight: 1.5 }}>
                            {entry.notaRapida}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                  <div style={{ padding: 14, borderRadius: 12, background: 'rgba(120, 96, 70, 0.08)' }}>
                    <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>Progresso atual</span>
                    <strong style={{ display: 'block', fontSize: '1.2rem', color: accent, marginTop: 4 }}>
                      {latestFicha?.progresso || 0}%
                    </strong>
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: 'rgba(120, 96, 70, 0.08)' }}>
                    <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>Página atual</span>
                    <strong style={{ display: 'block', fontSize: '1.2rem', marginTop: 4 }}>
                      {latestFicha?.pagina_atual || 0} pág.
                    </strong>
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: 'rgba(120, 96, 70, 0.08)' }}>
                    <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>Registros salvos</span>
                    <strong style={{ display: 'block', fontSize: '1.2rem', marginTop: 4 }}>
                      {entries.length}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {showPickResenhaModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 9, 6, 0.72)',
            backdropFilter: 'blur(4px)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
          onClick={() => setShowPickResenhaModal(false)}
        >
          <div
            className={styles.card}
            style={{
              width: '100%',
              maxWidth: 640,
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: 22,
              borderRadius: 16,
              background: 'var(--bg-elevated, #1d1612)',
              border: `1px solid ${safeHex}55`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div>
                <h3 className={styles.cardTitle} style={{ margin: 0 }}>Adicionar resenha ao perfil</h3>
                <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                  Escolha uma resenha pronta da aba de Resenhas para exibir no seu perfil.
                </p>
              </div>
              <button type="button" onClick={() => setShowPickResenhaModal(false)} className={styles.btnSecondary} style={{ padding: '6px 10px' }}>
                <X size={16} />
              </button>
            </div>

            {abaResenhasProntas.length === 0 ? (
              <div style={{ padding: 18, textAlign: 'center' }}>
                <p className={styles.cardText}>Você ainda não tem resenhas prontas na aba de Resenhas.</p>
                <Link href="/explorar?section=resenhas" className={styles.btnPrimary} style={{ background: safeHex, borderColor: safeHex, marginTop: 10 }}>
                  Criar na aba de Resenhas
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {abaResenhasProntas.map((r) => {
                  const alreadyAdded = profilePosts.some(
                    (p) => p.tipo === 'resenha' && (p.livro || '').toLowerCase().trim() === (r.obra || '').toLowerCase().trim()
                  )
                  return (
                    <div
                      key={r.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '64px minmax(0, 1fr) auto',
                        gap: 14,
                        alignItems: 'center',
                        padding: 12,
                        borderRadius: 12,
                        border: '1px solid rgba(120, 96, 70, 0.24)',
                        background: 'rgba(120, 96, 70, 0.05)',
                      }}
                    >
                      {r.capa_url ? (
                        <img
                          src={r.capa_url}
                          alt={r.obra}
                          style={{ width: 64, height: 92, objectFit: 'cover', borderRadius: 8 }}
                        />
                      ) : (
                        <div style={{ width: 64, height: 92, borderRadius: 8, background: 'rgba(120, 96, 70, 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <BookOpen size={20} style={{ opacity: 0.5 }} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.96rem' }}>{r.obra}</strong>
                        <span className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                          {r.autor} • {'★'.repeat(Math.max(1, Math.min(5, Math.round(r.nota || 5))))}
                        </span>
                        <p className={styles.cardText} style={{ margin: '6px 0 0', fontSize: '0.82rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {r.texto}
                        </p>
                      </div>
                      {alreadyAdded ? (
                        <span className={styles.roleTag} style={{ color: safeHex, borderColor: safeHex }}>
                          Já no perfil
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const newPostItem = {
                              id: Date.now(),
                              fichaId: r.fichaId || null,
                              tipo: 'resenha',
                              livro: r.obra,
                              autorLivro: r.autor,
                              genero: r.genero,
                              nota: r.nota || 5,
                              emoji: '📖',
                              texto: r.texto,
                              imagem: r.capa_url || '',
                              curtidas: 0,
                              curtido: false,
                              criadoEm: `Hoje, ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                            }
                            const next = [newPostItem, ...profilePosts]
                            setProfilePosts(next)
                            try {
                              localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(next))
                            } catch (_) {}
                          }}
                          className={styles.btnPrimary}
                          style={{ background: safeHex, borderColor: safeHex, padding: '8px 14px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                        >
                          <Plus size={14} /> Adicionar
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(120, 96, 70, 0.16)', flexWrap: 'wrap' }}>
              <Link href="/explorar?section=resenhas" className={styles.btnSecondary} style={{ fontSize: '0.82rem' }}>
                Criar ou editar na aba de Resenhas
              </Link>
              <button type="button" onClick={() => setShowPickResenhaModal(false)} className={styles.btnSecondary}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <FichaLiterariaModal
        isOpen={activeFichaModal.open}
        onClose={() => setActiveFichaModal({ open: false, ficha: null, mode: 'view', readOnly: false })}
        ficha={activeFichaModal.ficha}
        initialMode={activeFichaModal.mode}
        user={user}
        accentHex={safeHex}
        readOnly={Boolean(activeFichaModal.readOnly) || isVisiting}
        onSaved={(saved) => {
          setFichasEstante(loadFichasLeitura(user.id))
          setActiveFichaModal({ open: true, ficha: saved, mode: 'view' })
        }}
        onDeleted={(fichaId) => {
          const next = deleteFichaFromEstante(user.id, fichaId)
          setFichasEstante(next)
          setActiveFichaModal({ open: false, ficha: null, mode: 'view' })
        }}
        onShared={(ficha) => {
          const obra = ficha.obra || {}
          const post = {
            id: Date.now(),
            fichaId: ficha.id,
            tipo: 'resenha',
            livro: obra.titulo || '',
            nota: ficha.nota_geral || 5,
            personagemFavorito: ficha.personagem_favorito || '',
            citacao: ficha.citacoes?.[0]?.trecho || '',
            tags: ficha.tags || [],
            emoji: '📖',
            texto: ficha.resenha || ficha.impressoes_gerais || `Ficha literária de ${obra.titulo} (${getStatusLabel(ficha.status)}).`,
            imagem: obra.capa_url || '',
            curtidas: 0,
            curtido: false,
            criadoEm: 'agora',
          }
          const nextPosts = [post, ...profilePosts]
          setProfilePosts(nextPosts)
          try {
            localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(nextPosts))
          } catch (_) {}
        }}
      />
    </div>
  )
}
