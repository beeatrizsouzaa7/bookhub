import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import axios from 'axios'
import {
  Search,
  Compass,
  Building2,
  Feather,
  BookOpen,
  Bookmark,
  CreditCard,
  MessageSquare,
  Bell,
  Settings,
  Palette,
  Shield,
  Moon,
  Sun,
  LogOut,
  LogIn,
  User,
  Send,
  Clock,
  Star,
  StickyNote,
  History,
  Users,
  Trophy,
  Heart,
  X,
  MessageCircle,
  Repeat2,
  Share2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Image as ImageIcon,
  Bold,
  Italic,
  Quote,
  List,
  Smile,
  BarChart2,
  Trash2,
  Sticker,
  Link2,
  UserPlus,
  Download,
  Bot,
  EyeOff,
  VolumeX,
  Ban,
  AlertCircle,
} from 'lucide-react'
import { useThemeMode } from '../utils/theme'
import { maskCNPJ, isValidCNPJ } from '../utils/masks'
import FoxIcon from '../components/FoxIcon'
import FichaLiterariaModal from '../components/FichaLiterariaModal'
import AnotacoesPessoais from '../components/AnotacoesPessoais'
import UniversoEditorial from '../components/UniversoEditorial'
import ComunidadeChat from '../components/ComunidadeChat'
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

const TIPOS = []

const DEMO_FEED = {
  editoras: [
    { id: 101, nome: 'Editora Aurora', razao_social: 'Aurora Publicações Literárias' },
    { id: 102, nome: 'Casa Vértice', razao_social: 'Casa Editorial Vértice' },
    { id: 103, nome: 'Selo Atlântico', razao_social: 'Selo Atlântico de Crônicas' },
  ],
  categorias: ['Fantasia', 'Romance', 'Crônicas', 'Revista Literária'],
  edicoes: [],
  publicacoes: [
    {
      id: 1,
      id_empresa: 101,
      nome: 'Crônicas da Neblina',
      tipo: 'Livro',
      criador_nome: 'Helena Vasconcelos',
      nome_editora: 'Editora Aurora',
      data_relativa: '4 h',
      idioma_principal: 'pt-BR',
      capa_url: '/img/covers/cronicas-neblina.jpg',
      slides: ['/img/covers/jardim-sinais.jpg', '/img/covers/cartas-outono.jpg'],
      descricao: 'Uma viagem por vilarejos envoltos em neblina, mapas esquecidos e cartas que atravessam gerações.',
      likes: 148,
      comments: 27,
      reposts: 41,
    },
    {
      id: 'r0',
      isReaderPost: true,
      kindLabel: 'Dump de leitura',
      id_empresa: 103,
      nome: '',
      tipo: 'Dump',
      criador_nome: 'Luna Ribeiro',
      nome_editora: 'Leitora',
      data_relativa: 'agora',
      idioma_principal: 'pt-BR',
      imagens: [
        '/img/covers/cartas-outono.jpg',
        '/img/covers/jardim-sinais.jpg',
        '/img/covers/cronicas-neblina.jpg',
      ],
      descricao: 'Dump literário da semana: leituras no café, marca-páginas novos e anotações de outono ✨📚',
      likes: 87,
      comments: 12,
      reposts: 16,
    },
    {
      id: 'r1',
      isReaderPost: true,
      kindLabel: 'Reação na leitura',
      id_empresa: 102,
      nome: 'Sobre o capítulo 12 de O Jardim dos Sinais',
      tipo: 'Reação',
      criador_nome: 'Manu Silva',
      nome_editora: 'Leitora',
      data_relativa: '2 h',
      idioma_principal: 'pt-BR',
      capa_url: '/img/covers/jardim-sinais.jpg',
      descricao: 'A sensação de finalmente entender todas as pistas da estufa... eu não estava preparada para essa reviravolta 😭📖',
      likes: 93,
      comments: 14,
      reposts: 29,
    },
    {
      id: 'r2',
      isReaderPost: true,
      kindLabel: 'Resenha',
      id_empresa: 103,
      nome: 'Resenha: Cartas de Outono',
      tipo: 'Resenha',
      nota: 5,
      criador_nome: 'Anne Oliveira',
      nome_editora: 'Leitora',
      data_relativa: '6 de dez.',
      idioma_principal: 'pt-BR',
      capa_url: '',
      descricao: 'Acho um absurdo livros e cultura serem caros, histórias assim tinham que chegar em todo mundo. Leitura leve, poética e perfeita para acompanhar um café.',
      likes: 64,
      comments: 11,
      reposts: 19,
    },
    {
      id: 3,
      id_empresa: 103,
      nome: 'Cartas de Outono',
      tipo: 'Crônica',
      criador_nome: 'Beatriz Linhares',
      nome_editora: 'Selo Atlântico',
      data_relativa: '1 dia',
      idioma_principal: 'pt-BR',
      capa_url: '/img/covers/cartas-outono.jpg',
      slides: ['/img/covers/revista-vertice.jpg'],
      descricao: 'Coletânea de crônicas curtas sobre encontros inesperados, cafés de esquina e recomeços.',
      likes: 112,
      comments: 18,
      reposts: 33,
    },
    {
      id: 4,
      id_empresa: 102,
      nome: 'Revista Vértice — Edição #14',
      tipo: 'Revista',
      criador_nome: 'Mariana Costa',
      nome_editora: 'Casa Vértice',
      data_relativa: '2 dias',
      idioma_principal: 'pt-BR',
      capa_url: '/img/covers/revista-vertice.jpg',
      slides: ['/img/covers/diario-atlantico.jpg'],
      descricao: 'Ensaios sobre literatura contemporânea, entrevistas com autoras independentes e contos inéditos.',
      likes: 79,
      comments: 9,
      reposts: 15,
    },
  ],
}

function filterDemoFeed(tipo, selectedEditoraId, query) {
  const q = (query || '').trim().toLowerCase()
  const pubs = DEMO_FEED.publicacoes.filter((p) => {
    if (tipo && tipo !== 'todos' && p.tipo.toLowerCase() !== tipo.toLowerCase()) return false
    if (selectedEditoraId && String(p.id_empresa) !== String(selectedEditoraId)) return false
    if (
      q &&
      !p.nome.toLowerCase().includes(q) &&
      !p.criador_nome.toLowerCase().includes(q) &&
      !p.nome_editora.toLowerCase().includes(q) &&
      !p.descricao.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })
  return { ...DEMO_FEED, publicacoes: pubs }
}

const REACTION_STICKERS = [
  { id: 'st1', emoji: '🤯', label: 'Plot Twist!', bg: '#7C2D12' },
  { id: 'st2', emoji: '😭', label: 'Não Superei', bg: '#4C1D95' },
  { id: 'st3', emoji: '☕', label: 'Comfort Book', bg: '#78350F' },
  { id: 'st4', emoji: '⭐', label: '5 Estrelas', bg: '#92400E' },
  { id: 'st5', emoji: '📚', label: 'Ressaca Literária', bg: '#1E3A8A' },
  { id: 'st6', emoji: '💖', label: 'Casal Favorito', bg: '#831843' },
  { id: 'st7', emoji: '🌙', label: 'Lendo de Madrugada', bg: '#312E81' },
  { id: 'st8', emoji: '🔥', label: 'Capítulo Perfeito', bg: '#991B1B' },
]

const REACTION_GIFS = [
  { id: 'g1', label: 'Chocada', url: 'https://media.giphy.com/media/l0MYEqEzwMWFCg8rm/giphy.gif' },
  { id: 'g2', label: 'Chorando', url: 'https://media.giphy.com/media/d2lcHJTG5Tscg/giphy.gif' },
  { id: 'g3', label: 'Apaixonada', url: 'https://media.giphy.com/media/3o7TKoWXm3okO1kgHC/giphy.gif' },
  { id: 'g4', label: 'Lendo muito', url: 'https://media.giphy.com/media/IPbS5R4fSUl5S/giphy.gif' },
  { id: 'g5', label: 'Aplausos', url: 'https://media.giphy.com/media/7rj2ZgttvgomY/giphy.gif' },
  { id: 'g6', label: 'Café e livro', url: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif' },
]

const AUTHOR_HOVER_BIOS = {
  'Manu Silva': 'Leitora de mistérios botânicos, thrillers psicológicos e cafés da tarde.',
  'Anne Oliveira': 'Resenhista independente • Defensora da cultura acessível, clássicos e crônicas.',
  'Luna Ribeiro': 'Colecionadora de marca-páginas, dumps literários e diários de leitura.',
  'Helena Vasconcelos': 'Autora de Crônicas da Neblina • Fantasia atmosférica e histórias sobre memória.',
  'Beatriz Linhares': 'Cronista e contista • Publicando Cartas de Outono pelo Selo Atlântico.',
  'Mariana Costa': 'Editora e ensaísta na Casa Vértice • Curadoria de literatura contemporânea.',
}

function getAuthorHoverInfo(pub) {
  const nome = pub.criador_nome || 'Usuária'
  const username = `@${nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')}`
  const bio =
    AUTHOR_HOVER_BIOS[nome] ||
    (pub.isReaderPost
      ? 'Leitora e participante da comunidade HubLiterary.'
      : `Autora e criadora na ${pub.nome_editora || 'HubLiterary'}.`)
  return { nome, username, bio }
}

function downloadPostAsImage(pub) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 840
  canvas.height = 520
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#1E1713'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#C46D3B'
  ctx.lineWidth = 3
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40)

  ctx.fillStyle = '#D98A4E'
  ctx.font = 'bold 20px Georgia, serif'
  ctx.fillText(`${pub.criador_nome || 'HubLiterary'} • ${pub.tipo || 'Postagem'}`, 48, 72)

  if (pub.nome) {
    ctx.fillStyle = '#F5EFE6'
    ctx.font = 'bold 30px Georgia, serif'
    ctx.fillText(String(pub.nome).slice(0, 48), 48, 122)
  }

  ctx.fillStyle = '#E5DDD3'
  ctx.font = '22px Georgia, serif'
  const words = String(pub.descricao || '').split(/\s+/)
  let line = ''
  let y = pub.nome ? 174 : 132
  let lines = 0
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > canvas.width - 96) {
      ctx.fillText(line, 48, y)
      line = w
      y += 32
      lines += 1
      if (lines >= 8) break
    } else {
      line = test
    }
  }
  if (line && lines < 8) ctx.fillText(line, 48, y)

  ctx.fillStyle = '#8A7E72'
  ctx.font = '16px sans-serif'
  ctx.fillText('hubliterary • compartilhado do feed For You', 48, canvas.height - 44)

  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = `hubliterary-${pub.id}.png`
  a.click()
}

function renderFormattedText(text) {
  if (!text) return null
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>
    }
    return <span key={idx}>{part}</span>
  })
}

function compressDumpImage(file, maxWidth = 860) {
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
          resolve(canvas.toDataURL('image/jpeg', 0.8))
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

export default function ExplorarPage({ auth }) {
  const router = useRouter()
  const { theme, toggleTheme } = useThemeMode()
  const { user, selectedBase, logout } = auth || {}

  const [activeSection, setActiveSection] = useState('foryou')

  useEffect(() => {
    if (!router.isReady) return
    const sec = String(router.query.section || '').trim()
    const validSections = [
      'foryou',
      'editoras',
      'estante',
      'resenhas',
      'anotacoes',
      'historico',
      'comunidade',
      'clubes',
      'desafios',
      'atividades',
      'assinatura',
      'configuracoes',
      'personalizacao',
    ]
    if (sec && validSections.includes(sec)) {
      setActiveSection(sec)
    }
  }, [router.isReady, router.query.section])
  const [tipo, setTipo] = useState('todos')
  const [selectedEditoraId, setSelectedEditoraId] = useState('')
  const [query, setQuery] = useState('')
  const [profileSearchResults, setProfileSearchResults] = useState([])
  const [notifications, setNotifications] = useState([])
  const [showNotifMenu, setShowNotifMenu] = useState(false)
  const [showSearchBar, setShowSearchBar] = useState(false)
  const [editoraSearch, setEditoraSearch] = useState('')
  const [feed, setFeed] = useState({
    publicacoes: [],
    edicoes: [],
    editoras: [],
    categorias: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [likedPostIds, setLikedPostIds] = useState({})
  const [repostedPostIds, setRepostedPostIds] = useState({})
  const [fyOpenCommentsId, setFyOpenCommentsId] = useState(null)
  const [fyCommentDraft, setFyCommentDraft] = useState('')
  const [fyComments, setFyComments] = useState({})
  const [fySharedId, setFySharedId] = useState(null)
  const [dismissedPostIds, setDismissedPostIds] = useState({})
  const [mutedAuthors, setMutedAuthors] = useState({})
  const [fyActionToast, setFyActionToast] = useState('')
  const [aiCheckResult, setAiCheckResult] = useState(null)
  const [hoveredAuthorPostId, setHoveredAuthorPostId] = useState(null)
  const hoverCloseTimerRef = useRef(null)

  const analyzeAiText = (pub) => {
    const raw = `${pub.nome || ''} ${pub.descricao || ''}`.trim()
    const words = raw.toLowerCase().split(/\s+/).filter(Boolean)
    const uniqueRatio = words.length > 0 ? new Set(words).size / words.length : 1
    const hasPersonalMarks = /[!?…—""'']|[\u{1F300}-\u{1FAFF}]/u.test(raw)
    const aiClichéCount = (raw.match(/\b(além disso|em conclusão|vale ressaltar|portanto|nesse sentido|cabe destacar)\b/gi) || []).length
    let humanScore = Math.round(78 + uniqueRatio * 14 + (hasPersonalMarks ? 6 : 0) - aiClichéCount * 12)
    humanScore = Math.max(35, Math.min(98, humanScore))
    setAiCheckResult({
      autor: pub.criador_nome,
      titulo: pub.nome || 'Postagem',
      humanScore,
      aiScore: 100 - humanScore,
      palavras: words.length,
      diversidade: `${Math.round(uniqueRatio * 100)}%`,
      veredicto:
        humanScore >= 70
          ? 'Texto com forte predominância de escrita humana e autoral.'
          : 'Texto com padrões estruturados; possível auxílio de IA.',
    })
  }
  const openAuthorHover = (postId) => {
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current)
    setHoveredAuthorPostId(postId)
  }

  const scheduleCloseAuthorHover = () => {
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current)
    hoverCloseTimerRef.current = setTimeout(() => setHoveredAuthorPostId(null), 160)
  }

  const showFyToast = (msg) => {
    setFyActionToast(msg)
    setTimeout(() => setFyActionToast(''), 2800)
  }
  const [savedBookIds, setSavedBookIds] = useState({})
  const [fyPosts, setFyPosts] = useState([])
  const [showFyComposer, setShowFyComposer] = useState(false)
  const [fyDraft, setFyDraft] = useState({ tipo: 'Dump', texto: '', imagens: [], figurinhas: [] })
  const fyTextareaRef = useRef(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [reactionPickerTab, setReactionPickerTab] = useState('emojis')
  const [showPollBox, setShowPollBox] = useState(false)
  const [fyPoll, setFyPoll] = useState({ op1: '', op2: '' })
  const [pollVotes, setPollVotes] = useState({})
  const [fyActiveFormats, setFyActiveFormats] = useState({ bold: false, italic: false, list: false })

  const syncEditorText = () => {
    const el = fyTextareaRef.current
    if (!el) return
    const walk = (node) => {
      if (node.nodeType === 3) return node.nodeValue || ''
      if (node.nodeType !== 1) return ''
      const tag = node.tagName.toLowerCase()
      if (tag === 'br') return '\n'
      const inner = Array.from(node.childNodes).map(walk).join('')
      if ((tag === 'b' || tag === 'strong') && inner.trim()) return `**${inner}**`
      if ((tag === 'i' || tag === 'em') && inner.trim()) return `*${inner}*`
      if (tag === 'li') return `\n• ${inner}`
      if (tag === 'div' || tag === 'p') return `${inner}\n`
      return inner
    }
    const md = Array.from(el.childNodes).map(walk).join('').replace(/\n{3,}/g, '\n\n').trim()
    setFyDraft((prev) => ({ ...prev, texto: md }))
    try {
      setFyActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        list: document.queryCommandState('insertUnorderedList'),
      })
    } catch (_) {}
  }

  const applyFyCommand = (cmd, fallbackText = null) => {
    const el = fyTextareaRef.current
    if (!el) return
    el.focus()
    if (fallbackText) {
      document.execCommand('insertText', false, fallbackText)
    } else {
      document.execCommand(cmd, false, null)
    }
    syncEditorText()
  }
  const [fyFichas, setFyFichas] = useState([])
  const [activeFyFichaModal, setActiveFyFichaModal] = useState({ open: false, ficha: null, mode: 'view' })
  const [fyResenhaFicha, setFyResenhaFicha] = useState({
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
  const [buscandoLivroFy, setBuscandoLivroFy] = useState(false)

  // Comunidade (chat)
  const [communityMsg, setCommunityMsg] = useState('')
  const [communityChat, setCommunityChat] = useState([
    {
      id: 1,
      autor: 'Clara Mendes',
      papel: 'Escritora',
      texto: 'Alguém lendo fantasia nacional essa semana? Acabei de publicar um conto novo!',
      hora: '10:15',
    },
    {
      id: 2,
      autor: 'Marina Costa',
      papel: 'Editora',
      texto: 'Estamos com candidaturas abertas para crônicas e contos contemporâneos.',
      hora: '11:02',
    },
  ])

  // Configurações & Personalização
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyNewPosts, setNotifyNewPosts] = useState(true)
  const [compactFeed, setCompactFeed] = useState(false)
  const [savedPrefsMsg, setSavedPrefsMsg] = useState('')
  const [customProfile, setCustomProfile] = useState(null)

  useEffect(() => {
    if (!user?.id || typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(`hub_profile_${user.id}`)
      if (raw) setCustomProfile(JSON.parse(raw))
    } catch (_) {}
  }, [user?.id])
  const [novaListaEstante, setNovaListaEstante] = useState('')
  const [estanteListas, setEstanteListas] = useState(() =>
    Array.from({ length: 30 }, (_, idx) => ({
      id: idx + 1,
      nome: `Prateleira ${idx + 1}`,
      descricao: '',
      cor: '#9E4B28',
      visibilidade: 'Privada',
      showInProfile: false,
      livros: [],
      itens: [],
    }))
  )
  const [bookcasePage, setBookcasePage] = useState(0)
  const [bookcaseNames, setBookcaseNames] = useState({})
  const [editingBookcaseName, setEditingBookcaseName] = useState(false)
  const [bookcaseNameDraft, setBookcaseNameDraft] = useState('')
  const shelfScrollRefs = useRef({})
  const [shelfScrollPct, setShelfScrollPct] = useState({})
  const [showFyEstanteModal, setShowFyEstanteModal] = useState(false)
  const [fyEstanteForm, setFyEstanteForm] = useState({ nome: '', descricao: '', cor: '#9E4B28', visibilidade: 'Público - Todos podem ver', showInProfile: false })
  const [fyBookSearchEstanteId, setFyBookSearchEstanteId] = useState(null)
  const [fyBookSearchQuery, setFyBookSearchQuery] = useState('')
  const [fyBookSearchResults, setFyBookSearchResults] = useState([])
  const [fyBookSearching, setFyBookSearching] = useState(false)
  const [showFyManualBook, setShowFyManualBook] = useState(false)
  const [fyManualBook, setFyManualBook] = useState({ titulo: '', autor: '', num_paginas: '', formato: 'Físico', idioma: 'Português', capa_url: '' })
  const [fySelectedShelfBook, setFySelectedShelfBook] = useState(null)
  const [fyBookCatForm, setFyBookCatForm] = useState({ status: 'quero_ler', nota: 0 })
  const [readingHistory, setReadingHistory] = useState([])
  const [resenhaForm, setResenhaForm] = useState({ obra: '', autor: '', genero: 'Romance', nota: 5, texto: '', capa_url: '' })
  const [showNewResenha, setShowNewResenha] = useState(false)
  const [resenhaGeneroFiltro, setResenhaGeneroFiltro] = useState('Todos')
  const [resenhaNotaFiltro, setResenhaNotaFiltro] = useState(0)
  const [resenhas, setResenhas] = useState([])
  const [novaAnotacao, setNovaAnotacao] = useState({ obra: '', texto: '' })
  const [anotacoes, setAnotacoes] = useState([
    { id: 1, obra: 'A Hora da Estrela', texto: '“Enquanto eu tiver perguntas e não houver resposta continuarei a escrever.”' },
  ])
  const [clubes, setClubes] = useState([
    { id: 1, nome: 'Clube dos Clássicos', membros: 42, tema: 'Leitura mensal de clássicos comentados', participando: true },
    { id: 2, nome: 'Fantasia & Novos Mundos', membros: 28, tema: 'Obras independentes de fantasia nacional', participando: false },
  ])
  const [novoClube, setNovoClube] = useState({ nome: '', tema: '' })
  const [desafios, setDesafios] = useState([
    { id: 1, titulo: 'Ler 12 livros no ano', meta: 12, atual: 4 },
    { id: 2, titulo: 'Publicar 5 resenhas na comunidade', meta: 5, atual: 2 },
  ])
  const [favorites, setFavorites] = useState([])
  const [followingPeople, setFollowingPeople] = useState([])
  const [openMoreMenuPostId, setOpenMoreMenuPostId] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(`hub_favorites_${user?.id || 'guest'}`)
      if (raw) setFavorites(JSON.parse(raw))
      const folRaw = localStorage.getItem(`hub_following_${user?.id || 'guest'}`)
      if (folRaw) setFollowingPeople(JSON.parse(folRaw) || [])
      const repRaw = localStorage.getItem(`hub_reposted_${user?.id || 'guest'}`)
      if (repRaw) setRepostedPostIds(JSON.parse(repRaw) || {})
      const fyRaw = localStorage.getItem('hub_fy_posts')
      if (fyRaw) setFyPosts(JSON.parse(fyRaw) || [])
      if (user?.id) {
        axios
          .get('/feed/notificacoes')
          .then((res) => {
            if (Array.isArray(res.data)) setNotifications(res.data)
          })
          .catch(() => {})
        setFyFichas(loadFichasLeitura(user.id))
        const bnRaw = localStorage.getItem(`hub_bookcase_names_${user.id}`)
        if (bnRaw) {
          const parsedBn = JSON.parse(bnRaw)
          if (parsedBn && typeof parsedBn === 'object') setBookcaseNames(parsedBn)
        }
        const estRaw = localStorage.getItem(`hub_estantes_${user.id}`)
        if (estRaw) {
          const parsedEst = JSON.parse(estRaw)
          if (Array.isArray(parsedEst) && parsedEst.length > 0) {
            const filteredEst = parsedEst.filter(
              (s) => !((s.nome === 'Lendo agora' || s.nome === 'Quero ler') && (!s.livros || s.livros.length === 0))
            )
            if (filteredEst.length >= 30) {
              setEstanteListas(filteredEst)
            } else {
              const padded = [...filteredEst]
              while (padded.length < 30) {
                padded.push({
                  id: Date.now() + padded.length,
                  nome: `Prateleira ${padded.length + 1}`,
                  descricao: '',
                  cor: '#9E4B28',
                  visibilidade: 'Privada',
                  showInProfile: false,
                  livros: [],
                  itens: [],
                })
              }
              setEstanteListas(padded)
            }
          }
        }
        const rhRaw = localStorage.getItem(`hub_reading_history_${user.id}`)
        if (rhRaw) {
          const parsedRh = JSON.parse(rhRaw)
          if (Array.isArray(parsedRh)) setReadingHistory(parsedRh)
        } else {
          setReadingHistory([])
        }
        const resRaw = localStorage.getItem(`hub_aba_resenhas_${user.id}`)
        if (resRaw) {
          const parsedRes = JSON.parse(resRaw)
          if (Array.isArray(parsedRes)) {
            const realOnly = parsedRes.filter(
              (r) => !(r.id === 1 || r.id === 2 || r.id === 3)
            )
            setResenhas(realOnly)
          }
        } else {
          setResenhas([])
        }
      }
    } catch (_) {}
  }, [user?.id])

  useEffect(() => {
    if (fyBookSearchEstanteId === null) {
      setShowFyManualBook(false)
      return
    }
    const q = fyBookSearchQuery.trim()
    if (q.length < 3) {
      setFyBookSearchResults([])
      return
    }
    const timer = setTimeout(async () => {
      setFyBookSearching(true)
      try {
        const list = await buscarOpcoesLivros(q)
        setFyBookSearchResults(
          list.map((it) => ({
            id: it.id || `${it.titulo}-${Math.random()}`,
            titulo: it.titulo || q,
            autor: it.autor || 'Autora não informada',
            num_paginas: Number(it.num_paginas) || 200,
            formato: it.formato || 'Físico',
            idioma: it.idioma_edicao || 'Português',
            capa_url: it.capa_url || '',
            editora: it.editora || '',
            ano_publicacao: it.ano_publicacao || '',
            sinopse: it.sinopse || '',
            isbn: it.isbn || '',
            genero: it.genero || '',
          }))
        )
      } finally {
        setFyBookSearching(false)
      }
    }, 280)
    return () => clearTimeout(timer)
  }, [fyBookSearchQuery, fyBookSearchEstanteId])

  useEffect(() => {
    if (!user?.id) return
    try {
      localStorage.setItem(`hub_aba_resenhas_${user.id}`, JSON.stringify(resenhas))
    } catch (_) {}
  }, [resenhas, user?.id])

  const isFollowingPerson = (nome) =>
    followingPeople.some((f) => f.key === `autor-${nome}`)

  const toggleFollowPerson = (pub) => {
    const key = `autor-${pub.criador_nome}`
    const exists = followingPeople.some((f) => f.key === key)
    const next = exists
      ? followingPeople.filter((f) => f.key !== key)
      : [...followingPeople, { key, tipo: 'autor', nome: pub.criador_nome, extra: pub.nome_editora }]
    setFollowingPeople(next)
    try {
      localStorage.setItem(`hub_following_${user?.id || 'guest'}`, JSON.stringify(next))
    } catch (_) {}
    if (user?.id && pub?.criador_nome) {
      axios.post('/feed/seguir', { nome_seguido: pub.criador_nome }).catch(() => {})
    }
  }

  const saveFavorites = (next) => {
    setFavorites(next)
    try {
      localStorage.setItem(`hub_favorites_${user?.id || 'guest'}`, JSON.stringify(next))
    } catch (_) {}
  }

  const isFavorite = (key) => favorites.some((f) => f.key === key)

  const toggleFavorite = (item) => {
    const exists = favorites.some((f) => f.key === item.key)
    const next = exists
      ? favorites.filter((f) => f.key !== item.key)
      : [item, ...favorites]
    saveFavorites(next)
  }

  // Assinatura (criação de base/editora + candidatura)
  const [assinaturaTab, setAssinaturaTab] = useState('editora')
  const [minhasSolsEd, setMinhasSolsEd] = useState([])
  const [minhasCands, setMinhasCands] = useState([])
  const [assError, setAssError] = useState('')
  const [assMsg, setAssMsg] = useState('')
  const [edForm, setEdForm] = useState({
    nome: '',
    razao_social: '',
    cnpj: '',
    email: '',
    descricao: '',
  })
  const [candForm, setCandForm] = useState({
    id_empresa: '',
    pseudonimo: '',
    generos: '',
    tipo_escrita: '',
    disponibilidade: '',
    portfolio_url: '',
    apresentacao: '',
    texto_amostra: '',
  })

  useEffect(() => {
    if (!user || activeSection !== 'assinatura') return
    Promise.all([
      axios.get('/solicitacoes-editoras/minhas').catch(() => ({ data: [] })),
      axios.get('/candidaturas/minhas').catch(() => ({ data: [] })),
    ]).then(([solRes, candRes]) => {
      setMinhasSolsEd(solRes.data || [])
      setMinhasCands(candRes.data || [])
    })
  }, [user, activeSection])

  const canAccessAdmin =
    user?.is_super_admin ||
    selectedBase?.cargo === 'super_admin' ||
    selectedBase?.cargo === 'admin'

  useEffect(() => {
    let active = true
    setLoading(true)
    axios
      .get('/feed', {
        params: {
          ...(tipo !== 'todos' ? { tipo } : {}),
          ...(selectedEditoraId ? { id_empresa: selectedEditoraId } : {}),
          ...(query.trim() ? { q: query.trim() } : {}),
        },
      })
      .then((res) => {
        if (!active) return
        const data = res.data || { publicacoes: [], edicoes: [], editoras: [], categorias: [] }
        if ((!data.publicacoes || data.publicacoes.length === 0) && !query.trim() && !selectedEditoraId) {
          setFeed(filterDemoFeed(tipo, selectedEditoraId, query))
        } else {
          setFeed(data)
        }
        setError('')
      })
      .catch(() => {
        if (!active) return
        setFeed(filterDemoFeed(tipo, selectedEditoraId, query))
        setError('')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tipo, selectedEditoraId, query])

  useEffect(() => {
    const rawQ = query.trim().replace(/^@/, '').toLowerCase()
    if (rawQ.length < 2) {
      setProfileSearchResults([])
      return
    }
    let active = true
    const timer = setTimeout(async () => {
      let apiProfiles = []
      try {
        const res = await axios.get('/feed/perfis', { params: { q: rawQ } })
        if (Array.isArray(res.data)) apiProfiles = res.data
      } catch (_) {}

      const localProfiles = []
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i)
          if (k && k.startsWith('hub_profile_') && !k.startsWith('hub_profile_posts_')) {
            const parsed = JSON.parse(localStorage.getItem(k) || '{}')
            const nome = parsed.nomeExibicao || parsed.nome || ''
            const uname = parsed.username || ''
            if (nome.toLowerCase().includes(rawQ) || uname.toLowerCase().includes(rawQ)) {
              localProfiles.push({
                id: k,
                nome: nome || uname,
                username: uname.startsWith('@') ? uname : `@${uname || 'leitora'}`,
                tipo_perfil: parsed.tipoPerfil || 'leitora',
              })
            }
          }
        }
      } catch (_) {}

      const feedAuthors = []
      ;(DEMO_FEED.publicacoes || []).forEach((p) => {
        const nome = p.criador_nome || ''
        if (nome.toLowerCase().includes(rawQ)) {
          feedAuthors.push({
            id: `pub-${p.id}`,
            nome,
            username: `@${nome.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            tipo_perfil: p.nome_editora === 'Leitora' ? 'leitora' : 'autora',
          })
        }
      })

      const seen = new Set()
      const merged = []
      for (const item of [...apiProfiles, ...localProfiles, ...feedAuthors]) {
        const key = (item.nome || '').toLowerCase().trim()
        if (key && !seen.has(key)) {
          seen.add(key)
          merged.push(item)
        }
      }
      if (active) setProfileSearchResults(merged.slice(0, 8))
    }, 250)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  const filteredEditoras = (feed.editoras || []).filter((ed) => {
    const q = editoraSearch.trim().toLowerCase()
    if (!q) return true
    return (
      (ed.nome || '').toLowerCase().includes(q) ||
      (ed.razao_social || '').toLowerCase().includes(q)
    )
  })

  const selectedEditoraObj = (feed.editoras || []).find(
    (e) => String(e.id) === String(selectedEditoraId)
  )

  const displayName = customProfile?.nomeExibicao || user?.nome || 'Entrar'
  const avatarColor = customProfile?.corAvatar || '#9E4B28'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')

  return (
    <div className={styles.page}>
      <div className={styles.feedShell}>
        {/* Left Sidebar (encostada na ponta esquerda) */}
        <aside className={styles.feedLeft}>
          <div>
            <Link href="/" className={styles.brand} style={{ paddingLeft: 4 }}>
              <span className={styles.brandIcon} aria-hidden="true">
                <FoxIcon size={22} />
              </span>
              <span className={styles.brandText}>
                <span className={styles.brandTitle}>HUBLITERARY</span>
                <span className={styles.brandSubtitle}>seu universo literário</span>
              </span>
            </Link>

            <nav className={styles.feedLeftNav}>
              <div className={styles.feedNavGroupLabel}>Descobrir</div>
              <button
                type="button"
                onClick={() => setActiveSection('foryou')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'foryou' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Compass size={17} />
                <span>For You</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('editoras')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'editoras' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Building2 size={17} />
                <span>Editoras &amp; Autoras</span>
              </button>

              <div className={styles.feedNavGroupLabel}>Minha Leitura</div>
              <button
                type="button"
                onClick={() => setActiveSection('estante')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'estante' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Bookmark size={17} />
                <span>Estante</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('resenhas')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'resenhas' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Star size={17} />
                <span>Resenhas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('anotacoes')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'anotacoes' ? styles.feedNavBtnActive : ''
                }`}
              >
                <StickyNote size={17} />
                <span>Anotações</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('historico')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'historico' ? styles.feedNavBtnActive : ''
                }`}
              >
                <History size={17} />
                <span>Histórico</span>
              </button>

              <div className={styles.feedNavGroupLabel}>Social</div>
              <button
                type="button"
                onClick={() => setActiveSection('comunidade')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'comunidade' ? styles.feedNavBtnActive : ''
                }`}
              >
                <MessageSquare size={17} />
                <span>Comunidade</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('clubes')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'clubes' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Users size={17} />
                <span>Clubes de leitura</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('desafios')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'desafios' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Trophy size={17} />
                <span>Desafios literários</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('atividades')}
                className={`${styles.feedNavBtn} ${
                  activeSection === 'atividades' ? styles.feedNavBtnActive : ''
                }`}
              >
                <Bell size={17} />
                <span>Atividades</span>
              </button>

              {(user?.is_super_admin || (auth?.bases?.length || 0) > 0 || canAccessAdmin) && (
                <div className={styles.feedNavGroupLabel}>Editorial</div>
              )}

              {(user?.is_super_admin || (auth?.bases?.length || 0) > 0) && (
                <Link href="/estudio" className={styles.feedNavBtn}>
                  <Feather size={17} />
                  <span>Estúdio</span>
                </Link>
              )}

              {canAccessAdmin && (
                <Link href="/admin" className={styles.feedNavBtn}>
                  <Shield size={17} />
                  <span>Painel Admin</span>
                </Link>
              )}
            </nav>
          </div>

          <div className={styles.feedLeftFooter}>
            <button
              type="button"
              onClick={() => setActiveSection('assinatura')}
              className={`${styles.feedNavBtn} ${
                activeSection === 'assinatura' ? styles.feedNavBtnActive : ''
              }`}
            >
              <CreditCard size={17} />
              <span>Assinatura</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('configuracoes')}
              className={`${styles.feedNavBtn} ${
                activeSection === 'configuracoes' ? styles.feedNavBtnActive : ''
              }`}
            >
              <Settings size={17} />
              <span>Configurações</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('personalizacao')}
              className={`${styles.feedNavBtn} ${
                activeSection === 'personalizacao' ? styles.feedNavBtnActive : ''
              }`}
            >
              <Palette size={17} />
              <span>Personalização</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout?.()
                  router.push('/login')
                }}
                className={styles.feedNavBtn}
              >
                <LogOut size={17} />
                <span>Sair</span>
              </button>
            ) : (
              <Link href="/login" className={styles.feedNavBtn}>
                <LogIn size={17} />
                <span>Entrar</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Main Area (Top Full Pill + Feed & Right Sidebar) */}
        <div className={styles.feedMainArea}>
          {/* Pill inteira no topo, igual ao da landing page */}
          <header className={styles.feedTopBarFull}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 540 }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.65 }}
              />
              <input
                className={styles.input}
                style={{ paddingLeft: 38, borderRadius: 999, height: 38 }}
                placeholder="Buscar livros, revistas, editoras, autoras ou leitoras..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (activeSection !== 'foryou') setActiveSection('foryou')
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
              {/* Sininho de Notificações */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setShowNotifMenu((p) => !p)}
                  className={styles.themeToggleBtn}
                  title="Notificações"
                  aria-label="Notificações"
                  style={{ position: 'relative' }}
                >
                  <Bell size={16} />
                  {notifications.filter((n) => !n.lida).length > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -3,
                        right: -3,
                        minWidth: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: '#ef4444',
                        color: '#fff',
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 4px',
                      }}
                    >
                      {notifications.filter((n) => !n.lida).length}
                    </span>
                  )}
                </button>

                {showNotifMenu && (
                  <div
                    className={styles.card}
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: 8,
                      width: 310,
                      maxHeight: 360,
                      overflowY: 'auto',
                      zIndex: 90,
                      padding: 12,
                      background: 'var(--bg-elevated, #1d1612)',
                      boxShadow: '0 16px 38px rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <strong style={{ fontSize: '0.92rem' }}>Notificações</strong>
                      {notifications.some((n) => !n.lida) && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifications((prev) => prev.map((n) => ({ ...n, lida: true })))
                            axios.post('/feed/notificacoes/lidas').catch(() => {})
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#C67D53',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Marcar como lidas
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <p className={styles.cardText} style={{ margin: '10px 0', fontSize: '0.82rem', textAlign: 'center' }}>
                        Nenhuma notificação por enquanto.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {notifications.map((n) => {
                          const followMatch = String(n.mensagem || '').match(/^(.+?)\s+começou a seguir você!?$/i)
                          const senderName = followMatch ? followMatch[1].trim() : ''
                          const notifHref = senderName ? `/perfil?autor=${encodeURIComponent(senderName)}` : null

                          const innerContent = (
                            <>
                              <div style={{ fontWeight: n.lida ? 500 : 700 }}>
                                {senderName ? (
                                  <>
                                    <span style={{ color: '#C67D53', textDecoration: 'underline' }}>{senderName}</span> começou a seguir você!
                                  </>
                                ) : (
                                  n.mensagem
                                )}
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                                <span className={styles.cardText} style={{ fontSize: '0.7rem' }}>
                                  {n.created_at ? new Date(n.created_at).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Agora'}
                                </span>
                                {senderName && (
                                  <span style={{ fontSize: '0.7rem', color: '#C67D53', fontWeight: 600 }}>Ver perfil →</span>
                                )}
                              </div>
                            </>
                          )

                          return notifHref ? (
                            <Link
                              key={n.id}
                              href={notifHref}
                              onClick={() => setShowNotifMenu(false)}
                              style={{
                                display: 'block',
                                padding: '8px 10px',
                                borderRadius: 10,
                                border: '1px solid rgba(120, 96, 70, 0.2)',
                                background: n.lida ? 'transparent' : 'rgba(158, 75, 40, 0.12)',
                                fontSize: '0.8rem',
                                color: 'inherit',
                                textDecoration: 'none',
                              }}
                            >
                              {innerContent}
                            </Link>
                          ) : (
                            <div
                              key={n.id}
                              style={{
                                padding: '8px 10px',
                                borderRadius: 10,
                                border: '1px solid rgba(120, 96, 70, 0.2)',
                                background: n.lida ? 'transparent' : 'rgba(158, 75, 40, 0.12)',
                                fontSize: '0.8rem',
                              }}
                            >
                              {innerContent}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className={styles.themeToggleBtn}
                title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
                aria-label={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              <Link
                href={user ? '/perfil' : '/login'}
                title={user ? `Perfil (${displayName})` : 'Entrar'}
                aria-label="Ir para o perfil"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '4px 14px 4px 5px',
                  borderRadius: 999,
                  background: 'rgba(158, 75, 40, 0.12)',
                  border: '1px solid rgba(158, 75, 40, 0.28)',
                  color: 'inherit',
                  fontWeight: 600,
                  fontSize: '0.86rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: customProfile?.fotoPerfil
                      ? `url(${customProfile.fotoPerfil}) center/cover no-repeat`
                      : avatarColor,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.76rem',
                  }}
                >
                  {customProfile?.fotoPerfil ? null : user ? initials : <User size={15} />}
                </span>
                <span>{user ? displayName : 'Entrar'}</span>
              </Link>
            </div>
          </header>

          <div
            className={styles.feedBodyGrid}
            style={activeSection === 'foryou' ? undefined : { gridTemplateColumns: '1fr' }}
          >
            {/* Center Content */}
            <main className={styles.feedCenter}>
              {activeSection === 'foryou' && query.trim().length >= 2 && profileSearchResults.length > 0 && (
                <section className={styles.feedPostCard} style={{ padding: 18, marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <strong style={{ fontSize: '0.96rem' }}>
                      Perfis encontrados ({profileSearchResults.length})
                    </strong>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
                    {profileSearchResults.map((prof) => {
                      const following = isFollowingPerson(prof.nome)
                      const initials =
                        String(prof.nome || 'U')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')
                          .toUpperCase() || 'U'
                      const tipoParam = prof.tipo_perfil === 'escritora' || prof.tipo_perfil === 'autora' ? 'escritora' : 'leitora'
                      return (
                        <article
                          key={prof.id}
                          style={{
                            padding: 14,
                            borderRadius: 14,
                            border: '1px solid rgba(120, 96, 70, 0.24)',
                            borderTop: '3px solid #C67D53',
                            background: 'rgba(120, 96, 70, 0.05)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 12,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: '50%',
                                background: '#9E4B28',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.86rem',
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <strong style={{ display: 'block', fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {prof.nome}
                              </strong>
                              <span className={styles.cardText} style={{ fontSize: '0.76rem', display: 'block' }}>
                                {prof.username}
                              </span>
                            </div>
                            <span className={styles.roleTag} style={{ fontSize: '0.68rem', textTransform: 'capitalize' }}>
                              {prof.tipo_perfil}
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: 8 }}>
                            <Link
                              href={`/perfil?autor=${encodeURIComponent(prof.nome)}&tipo=${tipoParam}&id=${encodeURIComponent(prof.id || '')}&username=${encodeURIComponent(prof.username || '')}`}
                              className={styles.btnSecondary}
                              style={{ flex: 1, padding: '6px 10px', fontSize: '0.78rem', justifyContent: 'center' }}
                            >
                              Ver perfil
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleFollowPerson({ criador_nome: prof.nome, nome_editora: prof.tipo_perfil })}
                              className={following ? styles.btnSecondary : styles.btnPrimary}
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                            >
                              {following ? 'Seguindo' : 'Seguir'}
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )}

              {activeSection === 'foryou' && (
                <>

              {selectedEditoraObj && (
                <div
                  className={styles.feedPostCard}
                  style={{
                    marginBottom: 16,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <strong>Filtrando por editora: {selectedEditoraObj.nome}</strong>
                    <div className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                      Exibindo publicações desta base.
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    onClick={() => setSelectedEditoraId('')}
                  >
                    Ver todas
                  </button>
                </div>
              )}

              {error && <div className={styles.alertError}>{error}</div>}

              {showFyComposer && (
                <form
                  onSubmit={(e) => {
                      e.preventDefault()
                      if (fyDraft.tipo === 'Resenha') {
                        if (!fyResenhaFicha.titulo.trim() || !fyDraft.texto.trim()) return
                        let savedFicha = null
                        if (user?.id) {
                          savedFicha = saveFichaCompleta(
                            user,
                            {
                              titulo: fyResenhaFicha.titulo,
                              autor: fyResenhaFicha.autor || 'Autora não informada',
                              capa_url: fyResenhaFicha.capa_url,
                              num_paginas: Number(fyResenhaFicha.num_paginas) || 0,
                            },
                            {
                              status: fyResenhaFicha.status,
                              privacidade: fyResenhaFicha.privacidade,
                              pagina_atual: Number(fyResenhaFicha.pagina_atual) || 0,
                              nota_geral: Number(fyResenhaFicha.nota_geral) || 5,
                              resenha: fyDraft.texto.trim(),
                              personagem_favorito: fyResenhaFicha.personagem_favorito,
                              momento_favorito: fyResenhaFicha.momento_favorito,
                              citacoes: fyResenhaFicha.citacao.trim()
                                ? [{ id: `q-${Date.now()}`, trecho: fyResenhaFicha.citacao.trim(), pagina: '', observacao: '' }]
                                : [],
                              tags: fyResenhaFicha.tags,
                              compartilhada_no_perfil: true,
                            }
                          )
                          setFyFichas(loadFichasLeitura(user.id))
                        }
                        const created = {
                          id: `fy-${Date.now()}`,
                          isReaderPost: true,
                          kindLabel: 'Resenha',
                          tipo: 'Resenha',
                          nota: Number(fyResenhaFicha.nota_geral || 5),
                          criador_nome: displayName || user?.nome || 'Leitora',
                          nome_editora: 'Comunidade',
                          data_relativa: 'agora',
                          nome: `Ficha Literária: ${fyResenhaFicha.titulo.trim()}`,
                          descricao: [
                            fyDraft.texto.trim(),
                            fyResenhaFicha.personagem_favorito ? `Personagem favorito: ${fyResenhaFicha.personagem_favorito}` : '',
                            fyResenhaFicha.citacao ? `“${fyResenhaFicha.citacao}”` : '',
                          ]
                            .filter(Boolean)
                            .join('\n\n'),
                          imagens: fyResenhaFicha.capa_url ? [fyResenhaFicha.capa_url] : fyDraft.imagens,
                          capa_url: fyResenhaFicha.capa_url || (fyDraft.imagens.length === 1 ? fyDraft.imagens[0] : ''),
                          likes: 0,
                          comments: 0,
                          reposts: 0,
                        }
                        const next = [created, ...fyPosts]
                        setFyPosts(next)
                        try {
                          localStorage.setItem('hub_fy_posts', JSON.stringify(next))
                          if (user?.id) {
                            const pRaw = localStorage.getItem(`hub_profile_posts_${user.id}`)
                            const pList = pRaw ? JSON.parse(pRaw) || [] : []
                            const profPost = {
                              id: Date.now(),
                              fichaId: savedFicha?.id,
                              tipo: 'resenha',
                              livro: fyResenhaFicha.titulo.trim(),
                              nota: Number(fyResenhaFicha.nota_geral || 5),
                              personagemFavorito: fyResenhaFicha.personagem_favorito.trim(),
                              citacao: fyResenhaFicha.citacao.trim(),
                              tags: fyResenhaFicha.tags,
                              emoji: '📖',
                              texto: fyDraft.texto.trim(),
                              imagem: fyResenhaFicha.capa_url || '',
                              curtidas: 0,
                              curtido: false,
                              criadoEm: 'agora',
                            }
                            localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify([profPost, ...pList]))
                          }
                        } catch (_) {}
                        setFyResenhaFicha({
                          titulo: '', autor: '', capa_url: '', num_paginas: '', pagina_atual: '',
                          status: 'concluido', privacidade: 'publica', nota_geral: 5,
                          personagem_favorito: '', momento_favorito: '', citacao: '', tags: [],
                        })
                        setFyDraft({ tipo: 'Dump', texto: '', imagens: [] })
                        setShowFyComposer(false)
                        return
                      }

                      if (!fyDraft.texto.trim() && fyDraft.imagens.length === 0 && (!fyDraft.figurinhas || fyDraft.figurinhas.length === 0) && !fyPoll.op1.trim()) return
                      const created = {
                        id: `fy-${Date.now()}`,
                        isReaderPost: true,
                        kindLabel: fyDraft.tipo,
                        tipo: fyDraft.tipo,
                        criador_nome: displayName || user?.nome || 'Leitora',
                        nome_editora: 'Comunidade',
                        data_relativa: 'agora',
                        nome: '',
                        descricao: fyDraft.texto.trim(),
                        figurinhas: fyDraft.figurinhas || [],
                        enquete:
                          showPollBox && fyPoll.op1.trim() && fyPoll.op2.trim()
                            ? { op1: fyPoll.op1.trim(), op2: fyPoll.op2.trim(), v1: 1, v2: 0 }
                            : null,
                        imagens: fyDraft.imagens,
                        capa_url: fyDraft.imagens.length === 1 ? fyDraft.imagens[0] : '',
                        likes: 0,
                        comments: 0,
                        reposts: 0,
                      }
                      const next = [created, ...fyPosts]
                      setFyPosts(next)
                      try {
                        localStorage.setItem('hub_fy_posts', JSON.stringify(next))
                      } catch (_) {}
                      setFyDraft({ tipo: 'Dump', texto: '', imagens: [], figurinhas: [] })
                      if (fyTextareaRef.current) fyTextareaRef.current.innerHTML = ''
                      setFyPoll({ op1: '', op2: '' })
                      setShowPollBox(false)
                      setShowEmojiPicker(false)
                      setShowFyComposer(false)
                    }}
                    style={{
                      marginTop: 12,
                      padding: 14,
                      borderRadius: 14,
                      border: '1px solid rgba(158, 75, 40, 0.28)',
                      background: 'rgba(120, 96, 70, 0.06)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {['Dump', 'Reação', 'Citação'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setFyDraft({ tipo: t, texto: '', imagens: [], figurinhas: [] })
                              if (fyTextareaRef.current) fyTextareaRef.current.innerHTML = ''
                              setFyPoll({ op1: '', op2: '' })
                              setShowPollBox(false)
                              setShowEmojiPicker(false)
                              setFyActiveFormats({ bold: false, italic: false, list: false })
                            }}
                            className={fyDraft.tipo === t ? styles.btnPrimary : styles.btnSecondary}
                            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFyComposer(false)}
                        aria-label="Fechar"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#8A7E72',
                          cursor: 'pointer',
                          padding: 4,
                          display: 'inline-flex',
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {fyDraft.tipo === 'Resenha' && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          padding: 12,
                          borderRadius: 12,
                          border: '1px solid rgba(158, 75, 40, 0.25)',
                          background: 'rgba(120, 96, 70, 0.05)',
                          marginBottom: 10,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <strong style={{ fontSize: '0.84rem', color: '#D97736' }}>
                            Modelo de Ficha Literária (salva na Estante &amp; Perfil)
                          </strong>
                          <button
                            type="button"
                            onClick={() => setActiveFyFichaModal({ open: true, ficha: null, mode: 'edit' })}
                            className={styles.btnSecondary}
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          >
                            Ficha completa (13+ campos)
                          </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                          <input
                            className={styles.input}
                            placeholder="Título do livro *"
                            value={fyResenhaFicha.titulo}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, titulo: e.target.value })}
                            required
                          />
                          <input
                            className={styles.input}
                            placeholder="Autor(a)"
                            value={fyResenhaFicha.autor}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, autor: e.target.value })}
                          />
                          <button
                            type="button"
                            disabled={buscandoLivroFy || !fyResenhaFicha.titulo.trim()}
                            onClick={async () => {
                              setBuscandoLivroFy(true)
                              const found = await buscarDadosLivroPorTitulo(fyResenhaFicha.titulo)
                              setBuscandoLivroFy(false)
                              if (found) {
                                setFyResenhaFicha((prev) => ({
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
                            {buscandoLivroFy ? 'Buscando...' : 'Puxar capa'}
                          </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: 8 }}>
                          <select
                            className={styles.select}
                            value={fyResenhaFicha.status}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, status: e.target.value })}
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
                            value={fyResenhaFicha.pagina_atual}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, pagina_atual: e.target.value })}
                          />
                          <input
                            type="number"
                            min="0"
                            className={styles.input}
                            placeholder="Total páginas"
                            value={fyResenhaFicha.num_paginas}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, num_paginas: e.target.value })}
                          />
                          <select
                            className={styles.select}
                            value={fyResenhaFicha.privacidade}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, privacidade: e.target.value })}
                          >
                            {PRIVACIDADE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Nota geral:</span>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setFyResenhaFicha({ ...fyResenhaFicha, nota_geral: n })}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                              >
                                <Star
                                  size={15}
                                  fill={n <= fyResenhaFicha.nota_geral ? '#D97736' : 'transparent'}
                                  color={n <= fyResenhaFicha.nota_geral ? '#D97736' : '#8A7E72'}
                                />
                              </button>
                            ))}
                          </div>
                          <span style={{ fontSize: '0.76rem', color: '#D97736', fontWeight: 600 }}>
                            Progresso: {calcularProgresso(fyResenhaFicha.pagina_atual, fyResenhaFicha.num_paginas, fyResenhaFicha.status)}%
                          </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <input
                            className={styles.input}
                            placeholder="Personagem favorito (opcional)"
                            value={fyResenhaFicha.personagem_favorito}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, personagem_favorito: e.target.value })}
                          />
                          <input
                            className={styles.input}
                            placeholder="Momento favorito (opcional)"
                            value={fyResenhaFicha.momento_favorito}
                            onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, momento_favorito: e.target.value })}
                          />
                        </div>

                        <input
                          className={styles.input}
                          placeholder="Citação favorita do livro (opcional)..."
                          value={fyResenhaFicha.citacao}
                          onChange={(e) => setFyResenhaFicha({ ...fyResenhaFicha, citacao: e.target.value })}
                        />

                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {TAG_SUGESTOES.slice(0, 6).map((tag) => {
                            const active = fyResenhaFicha.tags.includes(tag)
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() =>
                                  setFyResenhaFicha((prev) => ({
                                    ...prev,
                                    tags: active ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
                                  }))
                                }
                                className={active ? styles.btnPrimary : styles.btnSecondary}
                                style={{ padding: '3px 9px', fontSize: '0.72rem' }}
                              >
                                #{tag}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <div style={{ position: 'relative', marginBottom: 8 }}>
                      {!fyDraft.texto && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 14,
                            color: '#8A7E72',
                            fontSize: '0.9rem',
                            pointerEvents: 'none',
                          }}
                        >
                          {fyDraft.tipo === 'Dump'
                            ? 'Escreva uma legenda para o seu dump de fotos...'
                            : 'Compartilhe sua reação, citação ou pensamento...'}
                        </div>
                      )}
                      <div
                        ref={fyTextareaRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={syncEditorText}
                        onKeyUp={syncEditorText}
                        onMouseUp={syncEditorText}
                        className={styles.input}
                        style={{
                          minHeight: 78,
                          padding: fyDraft.tipo === 'Citação' ? '10px 14px 10px 18px' : '10px 14px',
                          lineHeight: 1.5,
                          overflowY: 'auto',
                          outline: 'none',
                          ...(fyDraft.tipo === 'Citação'
                            ? {
                                borderLeft: '4px solid #D97736',
                                fontStyle: 'italic',
                                background: 'rgba(158, 75, 40, 0.06)',
                              }
                            : {}),
                        }}
                      />
                    </div>

                    {/* Barra de formatação direta (Negrito, Itálico, Citação, Lista) + ícones sociais (Emoji, Enquete) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        paddingBottom: 10,
                        marginBottom: 10,
                        borderBottom: '1px solid rgba(120, 96, 70, 0.16)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          type="button"
                          title="Negrito"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            applyFyCommand('bold')
                          }}
                          className={styles.themeToggleBtn}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            ...(fyActiveFormats.bold ? { background: '#9E4B28', color: '#fff' } : {}),
                          }}
                        >
                          <Bold size={14} />
                        </button>
                        <button
                          type="button"
                          title="Itálico"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            applyFyCommand('italic')
                          }}
                          className={styles.themeToggleBtn}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            ...(fyActiveFormats.italic ? { background: '#9E4B28', color: '#fff' } : {}),
                          }}
                        >
                          <Italic size={14} />
                        </button>
                        <button
                          type="button"
                          title="Citação"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            const sel = window.getSelection()?.toString()
                            applyFyCommand(null, sel ? `“${sel}”` : '“”')
                          }}
                          className={styles.themeToggleBtn}
                          style={{ width: 30, height: 30, borderRadius: 8 }}
                        >
                          <Quote size={14} />
                        </button>
                        <button
                          type="button"
                          title="Lista"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            applyFyCommand('insertUnorderedList')
                          }}
                          className={styles.themeToggleBtn}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            ...(fyActiveFormats.list ? { background: '#9E4B28', color: '#fff' } : {}),
                          }}
                        >
                          <List size={14} />
                        </button>
                        <button
                          type="button"
                          title="Inserir emoji"
                          onClick={() => {
                            setReactionPickerTab('emojis')
                            setShowEmojiPicker((p) => (reactionPickerTab === 'emojis' ? !p : true))
                          }}
                          className={styles.themeToggleBtn}
                          style={{ width: 30, height: 30, borderRadius: 8, ...(showEmojiPicker && reactionPickerTab === 'emojis' ? { background: '#9E4B28', color: '#fff' } : {}) }}
                        >
                          <Smile size={15} />
                        </button>
                        <button
                          type="button"
                          title="Figurinhas literárias"
                          onClick={() => {
                            setReactionPickerTab('figurinhas')
                            setShowEmojiPicker((p) => (reactionPickerTab === 'figurinhas' ? !p : true))
                          }}
                          className={styles.themeToggleBtn}
                          style={{ width: 30, height: 30, borderRadius: 8, ...(showEmojiPicker && reactionPickerTab === 'figurinhas' ? { background: '#9E4B28', color: '#fff' } : {}) }}
                        >
                          <Sticker size={15} />
                        </button>
                        <button
                          type="button"
                          title="GIFs de reação"
                          onClick={() => {
                            setReactionPickerTab('gifs')
                            setShowEmojiPicker((p) => (reactionPickerTab === 'gifs' ? !p : true))
                          }}
                          className={styles.themeToggleBtn}
                          style={{
                            width: 'auto',
                            padding: '0 8px',
                            height: 30,
                            borderRadius: 8,
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            ...(showEmojiPicker && reactionPickerTab === 'gifs' ? { background: '#9E4B28', color: '#fff' } : {}),
                          }}
                        >
                          GIF
                        </button>
                        <button
                          type="button"
                          title="Adicionar enquete"
                          onClick={() => setShowPollBox((p) => !p)}
                          className={styles.themeToggleBtn}
                          style={{ width: 30, height: 30, borderRadius: 8, ...(showPollBox ? { background: '#9E4B28', color: '#fff' } : {}) }}
                        >
                          <BarChart2 size={15} />
                        </button>
                      </div>
                    </div>

                    {showEmojiPicker && (
                      <div style={{ marginBottom: 10, padding: 10, borderRadius: 10, background: 'rgba(120, 96, 70, 0.08)' }}>

                        {reactionPickerTab === 'emojis' && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {['📖', '😍', '😭', '🤯', '🔥', '✨', '💔', '☕', '🌙', '🍂'].map((em) => (
                              <button
                                key={em}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault()
                                  applyFyCommand(null, em)
                                }}
                                style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: 8,
                                  border: '1px solid rgba(120, 96, 70, 0.25)',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                  fontSize: '1rem',
                                }}
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        )}

                        {reactionPickerTab === 'figurinhas' && (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {REACTION_STICKERS.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  setFyDraft((prev) => {
                                    const current = prev.figurinhas || []
                                    if (current.some((x) => x.id === st.id)) return prev
                                    return { ...prev, figurinhas: [...current, st] }
                                  })
                                }}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 999,
                                  border: 'none',
                                  background: st.bg,
                                  color: '#FFFFFF',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                }}
                              >
                                <span>{st.emoji}</span>
                                <span>{st.label}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {reactionPickerTab === 'gifs' && (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
                            {REACTION_GIFS.map((gif) => (
                              <button
                                key={gif.id}
                                type="button"
                                onClick={() => {
                                  setFyDraft((prev) => ({
                                    ...prev,
                                    imagens: prev.imagens.includes(gif.url) ? prev.imagens : [...prev.imagens, gif.url],
                                  }))
                                  setShowEmojiPicker(false)
                                }}
                                style={{
                                  padding: 0,
                                  borderRadius: 10,
                                  overflow: 'hidden',
                                  border: '1px solid rgba(120, 96, 70, 0.25)',
                                  background: '#1E1713',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                }}
                              >
                                <img
                                  src={gif.url}
                                  alt={gif.label}
                                  style={{ width: '100%', height: 76, objectFit: 'cover', display: 'block' }}
                                />
                                <div style={{ padding: '4px 6px', fontSize: '0.72rem', color: '#F5EFE6', fontWeight: 600 }}>
                                  {gif.label}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {(fyDraft.figurinhas || []).length > 0 && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                        {fyDraft.figurinhas.map((st) => (
                          <span
                            key={st.id}
                            style={{
                              padding: '5px 11px',
                              borderRadius: 999,
                              background: st.bg,
                              color: '#FFFFFF',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span>{st.emoji} {st.label}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setFyDraft((prev) => ({
                                  ...prev,
                                  figurinhas: (prev.figurinhas || []).filter((x) => x.id !== st.id),
                                }))
                              }
                              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {showPollBox && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                        <input
                          className={styles.input}
                          placeholder="Opção 1 da enquete..."
                          value={fyPoll.op1}
                          onChange={(e) => setFyPoll((prev) => ({ ...prev, op1: e.target.value }))}
                        />
                        <input
                          className={styles.input}
                          placeholder="Opção 2 da enquete..."
                          value={fyPoll.op2}
                          onChange={(e) => setFyPoll((prev) => ({ ...prev, op2: e.target.value }))}
                        />
                      </div>
                    )}

                    {fyDraft.tipo === 'Dump' ? (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: '0.78rem', color: '#8A7E72', marginBottom: 8 }}>
                          Adicione até 5 fotos para o seu dump ({fyDraft.imagens.length}/5)
                        </div>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                            gap: 10,
                          }}
                        >
                          {[0, 1, 2, 3, 4].map((slotIdx) => {
                            const img = fyDraft.imagens[slotIdx]
                            if (img) {
                              return (
                                <div
                                  key={slotIdx}
                                  style={{
                                    position: 'relative',
                                    aspectRatio: '1 / 1',
                                    borderRadius: 12,
                                    overflow: 'hidden',
                                    border: '1px solid rgba(158, 75, 40, 0.35)',
                                  }}
                                >
                                  <img
                                    src={img}
                                    alt={`Dump foto ${slotIdx + 1}`}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                  <button
                                    type="button"
                                    aria-label="Remover foto"
                                    onClick={() =>
                                      setFyDraft((prev) => ({
                                        ...prev,
                                        imagens: prev.imagens.filter((_, idx) => idx !== slotIdx),
                                      }))
                                    }
                                    style={{
                                      position: 'absolute',
                                      top: 5,
                                      right: 5,
                                      width: 22,
                                      height: 22,
                                      borderRadius: '50%',
                                      border: 'none',
                                      background: 'rgba(0,0,0,0.72)',
                                      color: '#fff',
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              )
                            }
                            return (
                              <label
                                key={slotIdx}
                                title={`Adicionar foto ${slotIdx + 1}`}
                                style={{
                                  aspectRatio: '1 / 1',
                                  borderRadius: 12,
                                  border: '2px dashed rgba(158, 75, 40, 0.42)',
                                  background: 'rgba(158, 75, 40, 0.06)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  color: '#D97736',
                                }}
                              >
                                <Plus size={22} />
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const files = Array.from(e.target.files || [])
                                    e.target.value = ''
                                    if (files.length === 0) return
                                    const remaining = Math.max(0, 5 - fyDraft.imagens.length)
                                    if (remaining === 0) return
                                    const converted = await Promise.all(files.slice(0, remaining).map((f) => compressDumpImage(f)))
                                    const valid = converted.filter(Boolean)
                                    if (valid.length > 0) {
                                      setFyDraft((prev) => ({
                                        ...prev,
                                        imagens: [...prev.imagens, ...valid].slice(0, 5),
                                      }))
                                    }
                                  }}
                                />
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    ) : (
                      fyDraft.imagens.length > 0 && (
                        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
                          {fyDraft.imagens.map((img, i) => (
                            <div key={i} style={{ position: 'relative', flexShrink: 0 }}>
                              <img
                                src={img}
                                alt={`Foto ${i + 1}`}
                                style={{ width: 92, height: 92, objectFit: 'cover', borderRadius: 10 }}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setFyDraft((prev) => ({
                                    ...prev,
                                    imagens: prev.imagens.filter((_, idx) => idx !== i),
                                  }))
                                }
                                style={{
                                  position: 'absolute',
                                  top: 4,
                                  right: 4,
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  border: 'none',
                                  background: 'rgba(0,0,0,0.68)',
                                  color: '#fff',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    <div style={{ display: 'flex', justifyContent: fyDraft.tipo === 'Dump' ? 'flex-end' : 'space-between', alignItems: 'center', gap: 10 }}>
                      {fyDraft.tipo !== 'Dump' && (
                        <label className={styles.btnSecondary} style={{ padding: '7px 12px', fontSize: '0.8rem', cursor: 'pointer' }}>
                          <ImageIcon size={14} /> Selecionar foto
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const f = e.target.files?.[0]
                              e.target.value = ''
                              if (!f) return
                              const dataUrl = await compressDumpImage(f)
                              if (dataUrl) {
                                setFyDraft((prev) => ({ ...prev, imagens: [dataUrl] }))
                              }
                            }}
                          />
                        </label>
                      )}

                      <button type="submit" className={styles.btnPrimary} style={{ padding: '7px 16px', fontSize: '0.82rem' }}>
                        <Send size={13} /> Publicar
                      </button>
                    </div>
                  </form>
              )}

              {loading ? (
                <p className={styles.sans}>Carregando publicações...</p>
              ) : [...fyPosts, ...feed.publicacoes].length === 0 && profileSearchResults.length === 0 ? (
                <div className={styles.feedPostCard}>
                  <h3 className={styles.cardTitle}>Nenhuma publicação encontrada</h3>
                  <p className={styles.cardText}>
                    Ainda não há obras publicadas com esses filtros. Experimente limpar a busca ou explorar outras editoras.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[...fyPosts, ...feed.publicacoes]
                    .filter((pub) => !dismissedPostIds[pub.id] && !mutedAuthors[pub.criador_nome])
                    .map((pub) => {
                      const following = isFollowingPerson(pub.criador_nome)
                      const liked = Boolean(likedPostIds[pub.id])
                      const reposted = Boolean(repostedPostIds[pub.id])
                      const bookmarked = Boolean(savedBookIds[pub.id])
                      const likeCount = (pub.likes ?? 0) + (liked ? 1 : 0)
                      const commentCount = (pub.comments ?? 4) + (fyComments[pub.id]?.length || 0)
                      const repostCount = (pub.reposts ?? 6) + (reposted ? 1 : 0)
                      const galleryImages = Array.isArray(pub.imagens) && pub.imagens.length > 0
                        ? pub.imagens
                        : pub.capa_url
                        ? [pub.capa_url]
                        : []

                      const isOwnPost = Boolean(
                        user &&
                          ((pub.criador_id && pub.criador_id === user.id) ||
                            (pub.criador_nome || '').trim().toLowerCase() === (displayName || '').trim().toLowerCase() ||
                            (pub.criador_nome || '').trim().toLowerCase() === (user.nome || '').trim().toLowerCase())
                      )

                      const profileHref = isOwnPost
                        ? '/perfil'
                        : `/perfil?autor=${encodeURIComponent(pub.criador_nome || 'Autora')}&tipo=${
                            pub.isReaderPost ? 'leitora' : 'escritora'
                          }${pub.nome_editora ? `&editora=${encodeURIComponent(pub.nome_editora)}` : ''}`

                      return (
                        <article
                          key={pub.id}
                          style={{
                            display: 'flex',
                            gap: 12,
                            padding: compactFeed ? '12px 4px' : '18px 4px',
                            borderBottom: '1px solid rgba(120, 96, 70, 0.18)',
                          }}
                        >
                          <Link
                            href={profileHref}
                            title={`Ver perfil de ${pub.criador_nome}`}
                            className={styles.adminAvatar}
                            style={{
                              width: 38,
                              height: 38,
                              fontSize: '0.86rem',
                              flexShrink: 0,
                              marginTop: 2,
                              textDecoration: 'none',
                            }}
                          >
                            {(pub.criador_nome || 'H')[0]?.toUpperCase()}
                          </Link>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            {/* Header: Nome + data + tag | Seguir + ... + X */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                              <div
                                style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: 0 }}
                                onMouseLeave={scheduleCloseAuthorHover}
                              >
                                <Link
                                  href={profileHref}
                                  onMouseEnter={() => openAuthorHover(pub.id)}
                                  style={{
                                    fontSize: '0.94rem',
                                    fontWeight: 700,
                                    color: 'inherit',
                                    textDecoration: 'none',
                                  }}
                                >
                                  {pub.criador_nome}
                                </Link>
                                <span className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                                  {pub.data_relativa || pub.nome_editora}
                                </span>
                                <span className={styles.roleTag} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                                  {pub.tipo}
                                </span>

                                {hoveredAuthorPostId === pub.id && (() => {
                                  const info = getAuthorHoverInfo(pub)
                                  return (
                                    <div
                                      className={styles.card}
                                      onMouseEnter={() => openAuthorHover(pub.id)}
                                      onMouseLeave={scheduleCloseAuthorHover}
                                      style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: 0,
                                        marginTop: 8,
                                        width: 'min(340px, 82vw)',
                                        padding: 16,
                                        zIndex: 40,
                                        boxShadow: '0 16px 36px rgba(0, 0, 0, 0.48)',
                                      }}
                                    >
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                        <div style={{ minWidth: 0 }}>
                                          <Link
                                            href={profileHref}
                                            style={{ fontSize: '1.05rem', fontWeight: 700, color: 'inherit', textDecoration: 'none', display: 'block' }}
                                          >
                                            {info.nome}
                                          </Link>
                                          <div className={styles.cardText} style={{ fontSize: '0.82rem', marginTop: 2 }}>
                                            {info.username}
                                          </div>
                                        </div>
                                        <Link
                                          href={profileHref}
                                          className={styles.adminAvatar}
                                          style={{ width: 46, height: 46, fontSize: '1rem', flexShrink: 0, textDecoration: 'none' }}
                                        >
                                          {(info.nome || 'H')[0]?.toUpperCase()}
                                        </Link>
                                      </div>

                                      <p className={styles.cardText} style={{ margin: '10px 0 14px', fontSize: '0.86rem', lineHeight: 1.45 }}>
                                        {info.bio}
                                      </p>

                                      {!isOwnPost && (
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                          <button
                                            type="button"
                                            onClick={() => toggleFollowPerson(pub)}
                                            className={following ? styles.btnSecondary : styles.btnPrimary}
                                            style={{ padding: '8px 12px', fontSize: '0.84rem', width: '100%' }}
                                          >
                                            {following ? 'Seguindo' : 'Seguir'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setHoveredAuthorPostId(null)
                                              setActiveSection('comunidade')
                                              showFyToast(`Conversa iniciada com ${info.nome} na aba Comunidade.`)
                                            }}
                                            className={styles.btnSecondary}
                                            style={{ padding: '8px 12px', fontSize: '0.84rem', width: '100%' }}
                                          >
                                            Mensagem
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )
                                })()}
                              </div>

                              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                {!isOwnPost && (
                                  <button
                                    type="button"
                                    onClick={() => toggleFollowPerson(pub)}
                                    style={{
                                      background: 'transparent',
                                      border: 'none',
                                      cursor: 'pointer',
                                      color: following ? '#8A7E72' : '#D97736',
                                      fontWeight: 700,
                                      fontSize: '0.84rem',
                                      padding: '2px 4px',
                                    }}
                                  >
                                    {following ? 'Seguindo' : 'Seguir'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  aria-label="Mais opções"
                                  onClick={() =>
                                    setOpenMoreMenuPostId((prev) => (prev === pub.id ? null : pub.id))
                                  }
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: openMoreMenuPostId === pub.id ? '#D97736' : '#8A7E72',
                                    cursor: 'pointer',
                                    padding: 2,
                                    display: 'inline-flex',
                                  }}
                                >
                                  <MoreHorizontal size={15} />
                                </button>

                                {openMoreMenuPostId === pub.id && (
                                  <div
                                    className={styles.card}
                                    style={{
                                      position: 'absolute',
                                      top: '100%',
                                      right: 0,
                                      marginTop: 6,
                                      minWidth: 230,
                                      padding: 6,
                                      zIndex: 30,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: 2,
                                      boxShadow: '0 14px 32px rgba(0, 0, 0, 0.42)',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const url = typeof window !== 'undefined' ? `${window.location.origin}/explorar#post-${pub.id}` : ''
                                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                          navigator.clipboard.writeText(url || `${pub.criador_nome}: ${pub.descricao || ''}`).catch(() => {})
                                        }
                                        showFyToast('Link copiado para a área de transferência!')
                                        setOpenMoreMenuPostId(null)
                                      }}
                                      style={{
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                        border: 'none', background: 'transparent', color: 'inherit',
                                        fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                      }}
                                    >
                                      <Link2 size={15} /> Copiar link
                                    </button>

                                    {!isOwnPost && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          toggleFollowPerson(pub)
                                          setOpenMoreMenuPostId(null)
                                        }}
                                        style={{
                                          display: 'flex', alignItems: 'center', gap: 10,
                                          textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                          border: 'none', background: 'transparent', color: 'inherit',
                                          fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                        }}
                                      >
                                        <UserPlus size={15} /> {following ? 'Deixar de seguir' : 'Seguir'}
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSavedBookIds((prev) => ({ ...prev, [pub.id]: !prev[pub.id] }))
                                        showFyToast(bookmarked ? 'Removido dos salvos.' : 'Publicação salva!')
                                        setOpenMoreMenuPostId(null)
                                      }}
                                      style={{
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                        border: 'none', background: 'transparent', color: 'inherit',
                                        fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                      }}
                                    >
                                      <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
                                      {bookmarked ? 'Salvo' : 'Salvar'}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        downloadPostAsImage(pub)
                                        setOpenMoreMenuPostId(null)
                                      }}
                                      style={{
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                        border: 'none', background: 'transparent', color: 'inherit',
                                        fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                      }}
                                    >
                                      <Download size={15} /> Salvar como imagem
                                    </button>

                                    <div style={{ height: 1, background: 'rgba(120, 96, 70, 0.2)', margin: '4px 6px' }} />

                                    <button
                                      type="button"
                                      onClick={() => {
                                        analyzeAiText(pub)
                                        setOpenMoreMenuPostId(null)
                                      }}
                                      style={{
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                        border: 'none', background: 'transparent', color: 'inherit',
                                        fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                      }}
                                    >
                                      <Bot size={15} /> Verificar se há texto de IA
                                    </button>

                                    <div style={{ height: 1, background: 'rgba(120, 96, 70, 0.2)', margin: '4px 6px' }} />

                                    {isOwnPost ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextFy = fyPosts.filter((item) => item.id !== pub.id)
                                          setFyPosts(nextFy)
                                          try {
                                            localStorage.setItem('hub_fy_posts', JSON.stringify(nextFy))
                                          } catch (_) {}
                                          setDismissedPostIds((prev) => ({ ...prev, [pub.id]: true }))
                                          setOpenMoreMenuPostId(null)
                                        }}
                                        style={{
                                          display: 'flex', alignItems: 'center', gap: 10,
                                          textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                          border: 'none', background: 'transparent', color: '#ef4444',
                                          fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer',
                                        }}
                                      >
                                        <Trash2 size={15} /> Excluir publicação
                                      </button>
                                    ) : (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setDismissedPostIds((prev) => ({ ...prev, [pub.id]: true }))
                                            setOpenMoreMenuPostId(null)
                                          }}
                                          style={{
                                            display: 'flex', alignItems: 'center', gap: 10,
                                            textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                            border: 'none', background: 'transparent', color: 'inherit',
                                            fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                          }}
                                        >
                                          <EyeOff size={15} /> Ocultar publicação
                                        </button>

                                        <div style={{ height: 1, background: 'rgba(120, 96, 70, 0.2)', margin: '4px 6px' }} />

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setMutedAuthors((prev) => ({ ...prev, [pub.criador_nome]: true }))
                                            showFyToast(`${pub.criador_nome} foi silenciada do seu feed.`)
                                            setOpenMoreMenuPostId(null)
                                          }}
                                          style={{
                                            display: 'flex', alignItems: 'center', gap: 10,
                                            textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                            border: 'none', background: 'transparent', color: '#ef4444',
                                            fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                          }}
                                        >
                                          <VolumeX size={15} /> Silenciar
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setMutedAuthors((prev) => ({ ...prev, [pub.criador_nome]: true }))
                                            showFyToast(`${pub.criador_nome} foi bloqueada.`)
                                            setOpenMoreMenuPostId(null)
                                          }}
                                          style={{
                                            display: 'flex', alignItems: 'center', gap: 10,
                                            textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                            border: 'none', background: 'transparent', color: '#ef4444',
                                            fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                          }}
                                        >
                                          <Ban size={15} /> Bloquear
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            showFyToast('Denúncia registrada para análise da equipe.')
                                            setOpenMoreMenuPostId(null)
                                          }}
                                          style={{
                                            display: 'flex', alignItems: 'center', gap: 10,
                                            textAlign: 'left', padding: '8px 10px', borderRadius: 8,
                                            border: 'none', background: 'transparent', color: '#ef4444',
                                            fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer',
                                          }}
                                        >
                                          <AlertCircle size={15} /> Denunciar
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}

                                <button
                                  type="button"
                                  aria-label="Ocultar publicação"
                                  onClick={() => setDismissedPostIds((prev) => ({ ...prev, [pub.id]: true }))}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#8A7E72',
                                    cursor: 'pointer',
                                    padding: 2,
                                    display: 'inline-flex',
                                  }}
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            </div>

                            {/* Se for OBRA publicada: layout card visual com imagem + gradiente/blur + título + descrição + bookmark + carrossel */}
                            {!pub.isReaderPost ? (
                              <div style={{ position: 'relative', marginTop: 10 }}>
                                <div
                                  id={`carousel-${pub.id}`}
                                  style={{
                                    display: 'flex',
                                    gap: 12,
                                    overflowX: 'auto',
                                    scrollBehavior: 'smooth',
                                    paddingBottom: 4,
                                  }}
                                >
                                  <Link
                                    href={`/publicacoes/${pub.id}`}
                                    style={{
                                      position: 'relative',
                                      flexShrink: 0,
                                      width: 'min(360px, 85%)',
                                      minHeight: 330,
                                      borderRadius: 14,
                                      overflow: 'hidden',
                                      textDecoration: 'none',
                                      color: '#FFFFFF',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'flex-end',
                                      background: pub.capa_url
                                        ? `url(${pub.capa_url}) center/cover no-repeat`
                                        : 'linear-gradient(135deg, #4B2B1E 0%, #9E4B28 100%)',
                                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
                                    }}
                                  >
                                    <div
                                      style={{
                                        position: 'absolute',
                                        inset: 0,
                                        background:
                                          'linear-gradient(180deg, rgba(16,12,10,0.08) 0%, rgba(16,12,10,0.55) 45%, rgba(16,12,10,0.92) 100%)',
                                      }}
                                    />
                                    <div style={{ position: 'relative', zIndex: 1, padding: 18 }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
                                        <span
                                          style={{
                                            width: 20,
                                            height: 20,
                                            borderRadius: 5,
                                            background: '#9E4B28',
                                            color: '#fff',
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                          }}
                                        >
                                          {(pub.criador_nome || 'H')[0]?.toUpperCase()}
                                        </span>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 600, opacity: 0.92 }}>
                                          {pub.nome_editora || pub.criador_nome}
                                        </span>
                                      </div>

                                      <h2
                                        style={{
                                          margin: '0 0 8px',
                                          fontSize: '1.42rem',
                                          lineHeight: 1.2,
                                          fontWeight: 800,
                                          color: '#FFFFFF',
                                        }}
                                      >
                                        {pub.nome}
                                      </h2>

                                      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
                                        <p
                                          style={{
                                            margin: 0,
                                            fontSize: '0.85rem',
                                            lineHeight: 1.45,
                                            color: 'rgba(255,255,255,0.86)',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                          }}
                                        >
                                          {pub.descricao || 'Obra literária publicada na plataforma HubLiterary.'}
                                        </p>
                                        <button
                                          type="button"
                                          aria-label="Salvar obra"
                                          onClick={(e) => {
                                            e.preventDefault()
                                            e.stopPropagation()
                                            setSavedBookIds((prev) => ({ ...prev, [pub.id]: !prev[pub.id] }))
                                          }}
                                          style={{
                                            flexShrink: 0,
                                            width: 34,
                                            height: 34,
                                            borderRadius: 9,
                                            border: '1px solid rgba(255,255,255,0.28)',
                                            background: bookmarked ? '#9E4B28' : 'rgba(0,0,0,0.35)',
                                            color: '#FFFFFF',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          <Bookmark size={16} fill={bookmarked ? '#FFFFFF' : 'none'} />
                                        </button>
                                      </div>
                                    </div>
                                  </Link>

                                  {Array.isArray(pub.slides) &&
                                    pub.slides.map((slideImg, idx) => (
                                      <Link
                                        key={idx}
                                        href={`/publicacoes/${pub.id}`}
                                        style={{
                                          flexShrink: 0,
                                          width: 'min(260px, 72%)',
                                          minHeight: 330,
                                          borderRadius: 14,
                                          overflow: 'hidden',
                                          background: '#9E4B28',
                                          padding: 18,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                        }}
                                      >
                                        <img
                                          src={slideImg}
                                          alt={`${pub.nome} - imagem ${idx + 2}`}
                                          style={{
                                            width: '100%',
                                            height: '100%',
                                            maxHeight: 290,
                                            objectFit: 'cover',
                                            borderRadius: 10,
                                          }}
                                        />
                                      </Link>
                                    ))}
                                </div>

                                {Array.isArray(pub.slides) && pub.slides.length > 0 && (
                                  <button
                                    type="button"
                                    aria-label="Próximo slide"
                                    onClick={() => {
                                      const el = document.getElementById(`carousel-${pub.id}`)
                                      if (el) el.scrollBy({ left: 260, behavior: 'smooth' })
                                    }}
                                    style={{
                                      position: 'absolute',
                                      right: 8,
                                      top: '50%',
                                      transform: 'translateY(-50%)',
                                      width: 34,
                                      height: 34,
                                      borderRadius: '50%',
                                      border: 'none',
                                      background: 'rgba(0,0,0,0.65)',
                                      color: '#FFFFFF',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      cursor: 'pointer',
                                      zIndex: 2,
                                    }}
                                  >
                                    <ChevronRight size={18} />
                                  </button>
                                )}
                              </div>
                            ) : (
                              /* Postagem de leitora: Reação, Resenha ou Dump de várias fotos */
                              <>
                                {pub.nome && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                                    <strong style={{ fontSize: '1rem' }}>{pub.nome}</strong>
                                    {pub.nota && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                        {[1, 2, 3, 4, 5].map((n) => (
                                          <Star
                                            key={n}
                                            size={13}
                                            fill={n <= pub.nota ? '#D97736' : 'transparent'}
                                            color={n <= pub.nota ? '#D97736' : '#8A7E72'}
                                          />
                                        ))}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {pub.descricao &&
                                  (pub.tipo === 'Citação' ? (
                                    <blockquote
                                      style={{
                                        margin: '8px 0 0',
                                        padding: '8px 14px',
                                        borderLeft: '3px solid #D97736',
                                        background: 'rgba(120, 96, 70, 0.06)',
                                        borderRadius: '0 10px 10px 0',
                                        fontStyle: 'italic',
                                        fontSize: '0.96rem',
                                        lineHeight: 1.55,
                                        whiteSpace: 'pre-wrap',
                                      }}
                                    >
                                      {renderFormattedText(pub.descricao)}
                                    </blockquote>
                                  ) : (
                                    <p style={{ margin: '5px 0 0', fontSize: '0.94rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                      {renderFormattedText(pub.descricao)}
                                    </p>
                                  ))}

                                {Array.isArray(pub.figurinhas) && pub.figurinhas.length > 0 && (
                                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                                    {pub.figurinhas.map((st) => (
                                      <span
                                        key={st.id}
                                        style={{
                                          padding: '5px 12px',
                                          borderRadius: 999,
                                          background: st.bg || '#9E4B28',
                                          color: '#FFFFFF',
                                          fontSize: '0.8rem',
                                          fontWeight: 700,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 5,
                                        }}
                                      >
                                        {st.emoji} {st.label}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {pub.enquete && (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10, maxWidth: 420 }}>
                                    {[
                                      { key: 'op1', label: pub.enquete.op1, base: pub.enquete.v1 || 0 },
                                      { key: 'op2', label: pub.enquete.op2, base: pub.enquete.v2 || 0 },
                                    ].map((opt) => {
                                      const voted = pollVotes[pub.id] === opt.key
                                      const total = (pub.enquete.v1 || 0) + (pub.enquete.v2 || 0) + (pollVotes[pub.id] ? 1 : 0)
                                      const count = opt.base + (voted ? 1 : 0)
                                      const pct = total > 0 ? Math.round((count / total) * 100) : 0
                                      return (
                                        <button
                                          key={opt.key}
                                          type="button"
                                          onClick={() => setPollVotes((prev) => ({ ...prev, [pub.id]: opt.key }))}
                                          style={{
                                            position: 'relative',
                                            textAlign: 'left',
                                            padding: '8px 12px',
                                            borderRadius: 10,
                                            border: voted ? '1px solid #D97736' : '1px solid rgba(120, 96, 70, 0.28)',
                                            background: 'rgba(120, 96, 70, 0.08)',
                                            color: 'inherit',
                                            cursor: 'pointer',
                                            overflow: 'hidden',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            fontSize: '0.84rem',
                                          }}
                                        >
                                          <span style={{ position: 'relative', zIndex: 1 }}>{opt.label}</span>
                                          <strong style={{ position: 'relative', zIndex: 1 }}>{pct}%</strong>
                                        </button>
                                      )
                                    })}
                                  </div>
                                )}

                                {galleryImages.length === 1 && !compactFeed && (
                                  <img
                                    src={galleryImages[0]}
                                    alt={pub.nome || 'Foto da postagem'}
                                    style={{
                                      width: '100%',
                                      maxWidth: 460,
                                      borderRadius: 12,
                                      maxHeight: 300,
                                      objectFit: 'cover',
                                      marginTop: 10,
                                      display: 'block',
                                    }}
                                  />
                                )}

                                {galleryImages.length > 1 && !compactFeed && (
                                  <div style={{ position: 'relative', marginTop: 10 }}>
                                    <div
                                      id={`dump-${pub.id}`}
                                      style={{
                                        display: 'flex',
                                        gap: 10,
                                        overflowX: 'auto',
                                        scrollBehavior: 'smooth',
                                        paddingBottom: 4,
                                      }}
                                    >
                                      {galleryImages.map((img, i) => (
                                        <img
                                          key={i}
                                          src={img}
                                          alt={`Dump foto ${i + 1}`}
                                          style={{
                                            flexShrink: 0,
                                            width: 240,
                                            height: 270,
                                            objectFit: 'cover',
                                            borderRadius: 12,
                                          }}
                                        />
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      aria-label="Próxima foto do dump"
                                      onClick={() => {
                                        const el = document.getElementById(`dump-${pub.id}`)
                                        if (el) el.scrollBy({ left: 250, behavior: 'smooth' })
                                      }}
                                      style={{
                                        position: 'absolute',
                                        right: 8,
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        width: 32,
                                        height: 32,
                                        borderRadius: '50%',
                                        border: 'none',
                                        background: 'rgba(0,0,0,0.65)',
                                        color: '#FFFFFF',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      <ChevronRight size={16} />
                                    </button>
                                  </div>
                                )}
                              </>
                            )}

                            {/* Barra inferior de interações */}
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: 12,
                                gap: 12,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 18, color: '#8A7E72', fontSize: '0.82rem' }}>
                                <button
                                  type="button"
                                  onClick={() => setLikedPostIds((prev) => ({ ...prev, [pub.id]: !prev[pub.id] }))}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: liked ? '#ef4444' : 'inherit',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    cursor: 'pointer',
                                    padding: 0,
                                    fontSize: '0.82rem',
                                  }}
                                >
                                  <Heart size={16} fill={liked ? '#ef4444' : 'none'} />
                                  <span>{likeCount}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setFyOpenCommentsId((prev) => (prev === pub.id ? null : pub.id))}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: fyOpenCommentsId === pub.id ? '#D97736' : 'inherit',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    cursor: 'pointer',
                                    padding: 0,
                                    fontSize: '0.82rem',
                                  }}
                                >
                                  <MessageCircle size={16} />
                                  <span>{commentCount}</span>
                                </button>
                                <button
                                  type="button"
                                  title={reposted ? 'Desfazer republicação' : 'Republicar no seu perfil'}
                                  onClick={() => {
                                    const nextState = !reposted
                                    setRepostedPostIds((prev) => {
                                      const nextMap = { ...prev, [pub.id]: nextState }
                                      try {
                                        localStorage.setItem(`hub_reposted_${user?.id || 'guest'}`, JSON.stringify(nextMap))
                                      } catch (_) {}
                                      return nextMap
                                    })
                                    if (user?.id) {
                                      try {
                                        const pRaw = localStorage.getItem(`hub_profile_posts_${user.id}`)
                                        const pList = pRaw ? JSON.parse(pRaw) || [] : []
                                        if (nextState) {
                                          const already = pList.some((item) => item.sourcePubId === pub.id)
                                          if (!already) {
                                            const rp = {
                                              id: Date.now(),
                                              sourcePubId: pub.id,
                                              tipo: 'republicado',
                                              livro: pub.nome || '',
                                              emoji: '🔁',
                                              autorOriginalNome: pub.criador_nome || 'Autora',
                                              autorOriginalHandle:
                                                pub.criador_handle ||
                                                `@${(pub.criador_nome || 'autora').toLowerCase().replace(/[^a-z0-9]/g, '')}`,
                                              autorOriginalAvatar: pub.criador_avatar || pub.avatar || '',
                                              texto: pub.descricao || pub.nome || '',
                                              imagem: pub.capa_url || '',
                                              curtidas: 0,
                                              curtido: false,
                                              criadoEm: `Hoje, ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                                            }
                                            localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify([rp, ...pList]))
                                          }
                                        } else {
                                          const filtered = pList.filter((item) => item.sourcePubId !== pub.id)
                                          localStorage.setItem(`hub_profile_posts_${user.id}`, JSON.stringify(filtered))
                                        }
                                      } catch (_) {}
                                    }
                                  }}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: reposted ? '#22c55e' : 'inherit',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    cursor: 'pointer',
                                    padding: 0,
                                    fontSize: '0.82rem',
                                    fontWeight: reposted ? 700 : 400,
                                  }}
                                >
                                  <Repeat2 size={16} />
                                  <span>{repostCount}</span>
                                </button>
                                <button
                                  type="button"
                                  title="Compartilhar"
                                  onClick={() => {
                                    const txt = `${pub.criador_nome}${pub.nome ? ` — ${pub.nome}` : ''}: ${pub.descricao || ''}`
                                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                      navigator.clipboard.writeText(txt).catch(() => {})
                                    }
                                    setFySharedId(pub.id)
                                    setTimeout(() => setFySharedId(null), 1800)
                                  }}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: fySharedId === pub.id ? '#D97736' : 'inherit',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    cursor: 'pointer',
                                    padding: 0,
                                    fontSize: '0.8rem',
                                  }}
                                >
                                  <Share2 size={15} />
                                  {fySharedId === pub.id && <span>Copiado!</span>}
                                </button>
                              </div>
                            </div>

                            {fyOpenCommentsId === pub.id && (
                              <div
                                style={{
                                  marginTop: 10,
                                  paddingTop: 10,
                                  borderTop: '1px solid rgba(120, 96, 70, 0.16)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 8,
                                }}
                              >
                                {(fyComments[pub.id] || []).map((c) => (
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
                                ))}
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault()
                                    if (!fyCommentDraft.trim()) return
                                    const newC = {
                                      id: Date.now(),
                                      autor: displayName || user?.nome || 'Leitora',
                                      texto: fyCommentDraft.trim(),
                                      hora: 'agora',
                                    }
                                    setFyComments((prev) => ({
                                      ...prev,
                                      [pub.id]: [...(prev[pub.id] || []), newC],
                                    }))
                                    setFyCommentDraft('')
                                  }}
                                  style={{ display: 'flex', gap: 8 }}
                                >
                                  <input
                                    className={styles.input}
                                    placeholder="Escreva um comentário..."
                                    value={fyCommentDraft}
                                    onChange={(e) => setFyCommentDraft(e.target.value)}
                                    style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                                  />
                                  <button type="submit" className={styles.btnPrimary} style={{ padding: '7px 12px', fontSize: '0.8rem' }}>
                                    Enviar
                                  </button>
                                </form>
                              </div>
                            )}
                          </div>
                        </article>
                      )
                    })}
                </div>
              )}
            </>
          )}

          {activeSection === 'editoras' && (
            <UniversoEditorial
              editoras={feed.editoras || []}
              publicacoes={feed.publicacoes || []}
              edicoes={feed.edicoes || []}
              isFavorite={isFavorite}
              toggleFavorite={toggleFavorite}
              isFollowingPerson={isFollowingPerson}
              toggleFollowPerson={toggleFollowPerson}
              onSelectEditoraForFeed={(edId) => {
                setSelectedEditoraId(String(edId))
                setActiveSection('foryou')
              }}
              onOpenAssinatura={(edId) => {
                setCandForm((prev) => ({ ...prev, id_empresa: String(edId) }))
                setAssinaturaTab('escritora')
                setActiveSection('assinatura')
              }}
            />
          )}

          {activeSection === 'estante' && (() => {
            const STATUS_COLORS = {
              concluido: { label: 'Já li', color: '#22c55e' },
              lendo: { label: 'Lendo', color: '#f59e0b' },
              quero_ler: { label: 'Quero ler', color: '#3b82f6' },
              pausado: { label: 'Pausado', color: '#a855f7' },
            }
            const SHELVES_PER_BOOKCASE = 3
            const totalBookcases = Math.max(1, Math.ceil(estanteListas.length / SHELVES_PER_BOOKCASE))
            const safeBookcasePage = Math.min(bookcasePage, totalBookcases - 1)
            const visibleShelves = estanteListas.slice(
              safeBookcasePage * SHELVES_PER_BOOKCASE,
              safeBookcasePage * SHELVES_PER_BOOKCASE + SHELVES_PER_BOOKCASE
            )

            return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Estante Pessoal Única com Setas para Mudar de Estante */}
              <section
                style={{
                  borderRadius: 18,
                  border: '3px solid rgba(158, 102, 62, 0.55)',
                  background: 'linear-gradient(180deg, rgba(36, 25, 18, 0.96) 0%, rgba(22, 16, 12, 0.98) 100%)',
                  boxShadow: 'inset 0 0 36px rgba(0, 0, 0, 0.55), 0 14px 36px rgba(0, 0, 0, 0.35)',
                  overflow: 'hidden',
                }}
              >
                {/* Topo da Estante */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                    padding: '18px 22px',
                    borderBottom: '2px solid rgba(158, 102, 62, 0.35)',
                    background: 'rgba(158, 75, 40, 0.08)',
                  }}
                >
                  <div>
                    {editingBookcaseName ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          const trimmed = bookcaseNameDraft.trim()
                          const next = { ...bookcaseNames, [safeBookcasePage]: trimmed || 'Minha Estante Pessoal' }
                          setBookcaseNames(next)
                          if (user?.id) {
                            try {
                              localStorage.setItem(`hub_bookcase_names_${user.id}`, JSON.stringify(next))
                            } catch (_) {}
                          }
                          setEditingBookcaseName(false)
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
                      >
                        <input
                          className={styles.input}
                          value={bookcaseNameDraft}
                          onChange={(e) => setBookcaseNameDraft(e.target.value)}
                          placeholder="Nome da estante..."
                          style={{ padding: '6px 10px', fontSize: '1.05rem', fontWeight: 700, maxWidth: 260 }}
                          autoFocus
                        />
                        <button type="submit" className={styles.btnPrimary} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Salvar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBookcaseName(false)}
                          className={styles.btnSecondary}
                          style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        >
                          Cancelar
                        </button>
                      </form>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h1 style={{ fontSize: '1.5rem', margin: '0 0 4px' }}>
                          {bookcaseNames[safeBookcasePage] || 'Minha Estante Pessoal'}
                        </h1>
                        <button
                          type="button"
                          title="Renomear estante"
                          onClick={() => {
                            setBookcaseNameDraft(bookcaseNames[safeBookcasePage] || 'Minha Estante Pessoal')
                            setEditingBookcaseName(true)
                          }}
                          className={styles.btnSecondary}
                          style={{ padding: '4px 7px', borderRadius: 8 }}
                        >
                          <Pencil size={14} />
                        </button>
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
                      {Object.entries(STATUS_COLORS).map(([k, info]) => (
                        <span
                          key={k}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            color: info.color,
                          }}
                        >
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: info.color, display: 'inline-block' }} />
                          {info.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Setinhas para mudar de estante pro lado */}
                    {(() => {
                      const allBookcasesFull =
                        estanteListas.length > 0 && estanteListas.every((s) => (s.livros || []).length >= 8)
                      const canGoNext = safeBookcasePage < totalBookcases - 1 || allBookcasesFull

                      return (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginRight: 4 }}>
                          <button
                            type="button"
                            title="Estante anterior"
                            disabled={safeBookcasePage === 0}
                            onClick={() => setBookcasePage((p) => Math.max(0, p - 1))}
                            className={styles.btnSecondary}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '50%',
                              opacity: safeBookcasePage === 0 ? 0.35 : 1,
                              cursor: safeBookcasePage === 0 ? 'default' : 'pointer',
                            }}
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <span style={{ fontSize: '0.8rem', fontWeight: 700, minWidth: 84, textAlign: 'center' }}>
                            Estante {safeBookcasePage + 1}/{totalBookcases}
                          </span>
                          <button
                            type="button"
                            title={
                              safeBookcasePage < totalBookcases - 1
                                ? 'Próxima estante'
                                : allBookcasesFull
                                ? 'Liberar mais 10 estantes'
                                : 'Use todas as estantes para ganhar mais 10'
                            }
                            disabled={!canGoNext}
                            onClick={() => {
                              if (safeBookcasePage < totalBookcases - 1) {
                                setBookcasePage((p) => p + 1)
                                return
                              }
                              if (allBookcasesFull) {
                                const baseId = Date.now()
                                const newShelves = Array.from({ length: 30 }, (_, i) => ({
                                  id: baseId + i,
                                  nome: `Prateleira ${estanteListas.length + i + 1}`,
                                  descricao: '',
                                  cor: '#9E4B28',
                                  visibilidade: 'Privada',
                                  showInProfile: false,
                                  livros: [],
                                  itens: [],
                                }))
                                const next = [...estanteListas, ...newShelves]
                                setEstanteListas(next)
                                if (user?.id) {
                                  try {
                                    localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                                  } catch (_) {}
                                }
                                setBookcasePage(totalBookcases)
                              }
                            }}
                            className={styles.btnSecondary}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '50%',
                              opacity: canGoNext ? 1 : 0.35,
                              cursor: canGoNext ? 'pointer' : 'default',
                            }}
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )
                    })()}
                  </div>
                </div>

                {/* Prateleiras dentro da estante */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {visibleShelves.map((est, idx) => {
                    const shelfColor = est.cor || '#8B5E3C'
                    const livros = Array.isArray(est.livros) ? est.livros : []
                    const totalSlots = Math.max(8, livros.length + (livros.length >= 8 ? 2 : 0))
                    const slots = Array.from({ length: totalSlots }, (_, i) => livros[i] || null)
                    const scrollVal = shelfScrollPct[est.id] || 0

                    return (
                      <div
                        key={est.id}
                        style={{
                          padding: '6px 18px 4px',
                          borderTop: idx > 0 ? '1px solid rgba(158, 102, 62, 0.22)' : 'none',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <button
                            type="button"
                            onClick={() => {
                              const next = estanteListas.map((s) =>
                                s.id === est.id ? { ...s, showInProfile: !s.showInProfile } : s
                              )
                              setEstanteListas(next)
                              if (user?.id) {
                                try {
                                  localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                                } catch (_) {}
                              }
                            }}
                            className={est.showInProfile ? styles.btnPrimary : styles.btnSecondary}
                            style={{
                              padding: '5px 12px',
                              fontSize: '0.76rem',
                              ...(est.showInProfile ? { background: shelfColor, borderColor: shelfColor } : {}),
                            }}
                          >
                            {est.showInProfile ? '✓ No perfil' : 'Exibir no perfil'}
                          </button>
                        </div>

                        {/* Prateleira horizontal arrastável com livros + quadradinhos '+' */}
                        <div
                          ref={(el) => {
                            if (el) shelfScrollRefs.current[est.id] = el
                          }}
                          onScroll={(e) => {
                            const el = e.currentTarget
                            const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth)
                            const pct = Math.round((el.scrollLeft / maxScroll) * 100)
                            setShelfScrollPct((prev) => ({ ...prev, [est.id]: pct }))
                          }}
                          style={{
                            display: 'flex',
                            gap: 20,
                            justifyContent: totalSlots <= 8 ? 'space-between' : 'flex-start',
                            overflowX: 'auto',
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            alignItems: 'flex-end',
                            padding: '6px 24px 10px',
                            borderBottom: '8px solid #5D3E29',
                            boxShadow: 'inset 0 -8px 14px -8px rgba(0, 0, 0, 0.75)',
                          }}
                        >
                          {slots.map((lv, slotIdx) => {
                            if (!lv) {
                              return (
                                <div
                                  key={`empty-${est.id}-${slotIdx}`}
                                  style={{
                                    width: 106,
                                    flexShrink: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 4,
                                  }}
                                >
                                  <button
                                    type="button"
                                    title="Adicionar livro neste espaço"
                                    onClick={() => {
                                      setFyBookSearchQuery('')
                                      setFyBookSearchResults([])
                                      setFyBookSearchEstanteId(est.id)
                                    }}
                                    style={{
                                      width: 106,
                                      height: 154,
                                      borderRadius: 6,
                                      border: '1.5px dashed rgba(198, 125, 83, 0.45)',
                                      background: 'rgba(158, 75, 40, 0.06)',
                                      color: '#C67D53',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <Plus size={22} />
                                  </button>
                                  <span style={{ fontSize: '0.64rem', opacity: 0.4 }}>Vazio</span>
                                  <div style={{ height: 10 }} />
                                </div>
                              )
                            }

                            const matchingFicha = fyFichas.find(
                              (f) => (f.obra?.titulo || '').toLowerCase() === (lv.titulo || '').toLowerCase()
                            )
                            const currentStatus = lv.personalStatus || matchingFicha?.status || 'quero_ler'
                            const currentNota = Number(lv.personalNota ?? matchingFicha?.nota_geral ?? 0)
                            const stInfo = STATUS_COLORS[currentStatus] || STATUS_COLORS.quero_ler

                            return (
                              <button
                                key={lv.id}
                                type="button"
                                onClick={() => {
                                  setFyBookCatForm({ status: currentStatus, nota: currentNota })
                                  setFySelectedShelfBook({
                                    estanteId: est.id,
                                    book: lv,
                                    ficha: matchingFicha || null,
                                  })
                                }}
                                title={`${lv.titulo} — Clique para categorizar e avaliar`}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  width: 106,
                                  flexShrink: 0,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: 4,
                                  color: 'inherit',
                                }}
                              >
                                <div
                                  style={{
                                    width: 106,
                                    height: 154,
                                    borderRadius: 6,
                                    overflow: 'hidden',
                                    border: `2px solid ${stInfo.color}`,
                                    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.55)',
                                    background: '#1a130f',
                                  }}
                                >
                                  {lv.capa_url ? (
                                    <img
                                      src={lv.capa_url}
                                      alt={lv.titulo}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                    />
                                  ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 8, textAlign: 'center' }}>
                                      <BookOpen size={24} style={{ color: stInfo.color, marginBottom: 6 }} />
                                      <span style={{ fontSize: '0.7rem', fontWeight: 700, lineHeight: 1.2 }}>{lv.titulo}</span>
                                    </div>
                                  )}
                                </div>

                                <span
                                  style={{
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 999,
                                    background: `${stInfo.color}28`,
                                    color: stInfo.color,
                                    border: `1px solid ${stInfo.color}66`,
                                  }}
                                >
                                  {stInfo.label}
                                </span>

                                <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      size={12}
                                      fill={star <= currentNota ? '#F59E0B' : 'transparent'}
                                      color={star <= currentNota ? '#F59E0B' : '#6b5f54'}
                                    />
                                  ))}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>
            )
          })()}

          {activeSection === 'resenhas' && (() => {
            const rawResenhas = [
              ...fyFichas
                .filter((f) => f.resenha)
                .map((f) => ({
                  id: `ficha-${f.id}`,
                  fichaRef: f,
                  obra: f.obra?.titulo || 'Livro',
                  autor: f.obra?.autor || 'Autora',
                  genero: f.obra?.genero || 'Romance',
                  nota: Number(f.nota_geral || 5),
                  mes: 'Dez',
                  capa_url: f.obra?.capa_url || '/img/covers/jardim-sinais.jpg',
                  texto: f.resenha,
                })),
              ...resenhas,
            ]
            const seenTitles = new Set()
            const allResenhas = rawResenhas.filter((r) => {
              const key = (r.obra || '').toLowerCase().trim()
              if (seenTitles.has(key)) return false
              seenTitles.add(key)
              return true
            })

            const generosDisponiveis = ['Todos', ...Array.from(new Set(allResenhas.map((r) => r.genero || 'Romance')))]
            const filteredResenhas = allResenhas.filter((r) => {
              if (resenhaGeneroFiltro !== 'Todos' && (r.genero || 'Romance') !== resenhaGeneroFiltro) return false
              if (resenhaNotaFiltro > 0 && Number(r.nota) !== resenhaNotaFiltro) return false
              return true
            })

            const meses = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
            const livrosPorMes = meses.map((m) => ({
              mes: m,
              qtd: allResenhas.filter((r) => r.mes === m).length,
            }))
            const maxMes = Math.max(1, ...livrosPorMes.map((x) => x.qtd))

            return (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1.85fr) minmax(290px, 1fr)',
                  gap: 18,
                  alignItems: 'start',
                }}
              >
                {/* Coluna Esquerda: cards retangulares de resenhas com quadrado da capa dentro */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {filteredResenhas.length === 0 ? (
                    <div className={styles.feedPostCard}>
                      <h3 className={styles.cardTitle}>Nenhuma resenha encontrada</h3>
                      <p className={styles.cardText} style={{ margin: 0 }}>
                        Nenhuma resenha corresponde aos filtros selecionados.
                      </p>
                    </div>
                  ) : (
                    filteredResenhas.map((r) => {
                      const openFichaFromResenha = () => {
                        if (r.fichaRef) {
                          setActiveFyFichaModal({ open: true, ficha: r.fichaRef, mode: 'view' })
                          return
                        }
                        const existing = fyFichas.find(
                          (f) => (f.obra?.titulo || '').toLowerCase() === (r.obra || '').toLowerCase()
                        )
                        if (existing) {
                          setActiveFyFichaModal({ open: true, ficha: existing, mode: 'view' })
                          return
                        }
                        setActiveFyFichaModal({
                          open: true,
                          mode: 'view',
                          ficha: {
                            id: null,
                            resenhaId: r.id,
                            user_name: displayName || user?.nome || 'Leitora',
                            privacidade: 'publica',
                            status: 'concluido',
                            progresso: 100,
                            pagina_atual: 280,
                            qtd_leituras: 1,
                            nota_geral: Number(r.nota || 5),
                            resenha: r.texto,
                            tags: [String(r.genero || 'Romance').toLowerCase()],
                            citacoes: [],
                            obra: {
                              titulo: r.obra,
                              autor: r.autor || 'Autora não informada',
                              genero: r.genero || 'Romance',
                              capa_url: r.capa_url || '',
                              num_paginas: 280,
                              formato: 'fisico',
                            },
                          },
                        })
                      }

                      return (
                      <article
                        key={r.id}
                        role="button"
                        tabIndex={0}
                        onClick={openFichaFromResenha}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openFichaFromResenha()
                          }
                        }}
                        className={styles.feedPostCard}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '96px minmax(0, 1fr)',
                          gap: 16,
                          alignItems: 'start',
                          padding: 16,
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            width: 96,
                            height: 132,
                            borderRadius: 10,
                            overflow: 'hidden',
                            background: 'rgba(158, 75, 40, 0.16)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {r.capa_url ? (
                            <img
                              src={r.capa_url}
                              alt={r.obra}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <BookOpen size={28} style={{ color: '#9E4B28' }} />
                          )}
                        </div>

                        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                            <div>
                              <strong style={{ fontSize: '1.08rem', display: 'block' }}>{r.obra}</strong>
                              <span className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                                {r.autor || 'Autora'} {r.mes ? `• ${r.mes}` : ''}
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className={styles.roleTag}>{r.genero || 'Romance'}</span>
                              <span className={styles.roleTag} style={{ color: '#F59E0B' }}>
                                {'★'.repeat(Number(r.nota || 5))}
                              </span>
                            </div>
                          </div>

                          <p className={styles.cardText} style={{ margin: '4px 0 0', fontSize: '0.9rem', lineHeight: 1.5 }}>
                            {r.texto}
                          </p>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                openFichaFromResenha()
                              }}
                              className={styles.btnSecondary}
                              style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                            >
                              <BookOpen size={12} /> Abrir Ficha Literária
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (r.fichaRef?.id && user?.id) {
                                  setFyFichas(deleteFichaFromEstante(user.id, r.fichaRef.id))
                                }
                                setResenhas((prev) =>
                                  prev.filter(
                                    (item) =>
                                      item.id !== r.id &&
                                      (item.obra || '').toLowerCase().trim() !== (r.obra || '').toLowerCase().trim()
                                  )
                                )
                              }}
                              className={styles.btnSecondary}
                              style={{ padding: '4px 10px', fontSize: '0.76rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.35)' }}
                            >
                              <Trash2 size={12} /> Excluir
                            </button>
                          </div>
                        </div>
                      </article>
                      )
                    })
                  )}
                </div>

                {/* Coluna Direita: Topo (Nova resenha) + Embaixo (Filtros e Gráficos) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <section className={styles.feedPostCard} style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <strong style={{ fontSize: '0.96rem' }}>Criar resenha</strong>
                      <button
                        type="button"
                        onClick={() => setShowNewResenha((p) => !p)}
                        className={styles.btnPrimary}
                        style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                      >
                        <Plus size={14} /> {showNewResenha ? 'Fechar' : 'Nova resenha'}
                      </button>
                    </div>

                    {showNewResenha && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault()
                          if (!resenhaForm.obra.trim() || !resenhaForm.texto.trim()) return
                          let capa = resenhaForm.capa_url
                          let autor = resenhaForm.autor.trim()
                          if (!capa) {
                            const found = await buscarDadosLivroPorTitulo(resenhaForm.obra)
                            if (found) {
                              capa = found.capa_url || ''
                              autor = autor || found.autor || ''
                            }
                          }
                          setResenhas((prev) => [
                            {
                              id: Date.now(),
                              obra: resenhaForm.obra.trim(),
                              autor: autor || 'Autora',
                              genero: resenhaForm.genero || 'Romance',
                              nota: Number(resenhaForm.nota || 5),
                              mes: 'Dez',
                              capa_url: capa || '/img/covers/jardim-sinais.jpg',
                              texto: resenhaForm.texto.trim(),
                            },
                            ...prev,
                          ])
                          setResenhaForm({ obra: '', autor: '', genero: 'Romance', nota: 5, texto: '', capa_url: '' })
                          setShowNewResenha(false)
                        }}
                        style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}
                      >
                        <input
                          className={styles.input}
                          placeholder="Nome do livro *"
                          value={resenhaForm.obra}
                          onChange={(e) => setResenhaForm({ ...resenhaForm, obra: e.target.value })}
                          required
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <input
                            className={styles.input}
                            placeholder="Autor(a)"
                            value={resenhaForm.autor}
                            onChange={(e) => setResenhaForm({ ...resenhaForm, autor: e.target.value })}
                          />
                          <select
                            className={styles.select}
                            value={resenhaForm.genero}
                            onChange={(e) => setResenhaForm({ ...resenhaForm, genero: e.target.value })}
                          >
                            {['Romance', 'Fantasia', 'Clássico', 'Mistério', 'Crônica', 'Ficção'].map((g) => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </div>
                        <select
                          className={styles.select}
                          value={resenhaForm.nota}
                          onChange={(e) => setResenhaForm({ ...resenhaForm, nota: Number(e.target.value) })}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} estrelas</option>
                          ))}
                        </select>
                        <textarea
                          className={styles.textarea}
                          rows={3}
                          placeholder="Sua resenha sobre a história, escrita e personagens..."
                          value={resenhaForm.texto}
                          onChange={(e) => setResenhaForm({ ...resenhaForm, texto: e.target.value })}
                          required
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="submit" className={styles.btnPrimary} style={{ flex: 1 }}>
                            Publicar resenha
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveFyFichaModal({ open: true, ficha: null, mode: 'edit' })}
                            className={styles.btnSecondary}
                            style={{ fontSize: '0.78rem' }}
                          >
                            Ficha completa
                          </button>
                        </div>
                      </form>
                    )}
                  </section>

                  {/* Filtros + Gráficos na parte de baixo da direita */}
                  <section className={styles.feedPostCard} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <strong style={{ fontSize: '0.94rem', display: 'block', marginBottom: 8 }}>
                        Filtrar por gênero
                      </strong>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {generosDisponiveis.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setResenhaGeneroFiltro(g)}
                            className={resenhaGeneroFiltro === g ? styles.btnPrimary : styles.btnSecondary}
                            style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <strong style={{ fontSize: '0.94rem', display: 'block', marginBottom: 8 }}>
                        Filtrar por nota
                      </strong>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {[0, 5, 4, 3].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setResenhaNotaFiltro(n)}
                            className={resenhaNotaFiltro === n ? styles.btnPrimary : styles.btnSecondary}
                            style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                          >
                            {n === 0 ? 'Todas' : `${n}★`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Gráfico 1: Distribuição de notas */}
                    <div style={{ paddingTop: 10, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
                      <strong style={{ fontSize: '0.92rem', display: 'block', marginBottom: 10 }}>
                        Notas das suas leituras
                      </strong>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {[5, 4, 3, 2, 1].map((n) => {
                          const qtd = allResenhas.filter((r) => Number(r.nota) === n).length
                          const pct = allResenhas.length > 0 ? Math.round((qtd / allResenhas.length) * 100) : 0
                          return (
                            <div key={n} style={{ display: 'grid', gridTemplateColumns: '34px 1fr 28px', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
                              <span>{n}★</span>
                              <div style={{ height: 8, borderRadius: 999, background: 'rgba(120, 96, 70, 0.18)', overflow: 'hidden' }}>
                                <div style={{ width: `${pct}%`, height: '100%', background: '#9E4B28', borderRadius: 999 }} />
                              </div>
                              <span style={{ textAlign: 'right', color: '#8A7E72' }}>{qtd}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Gráfico 2: Livros por mês */}
                    <div style={{ paddingTop: 10, borderTop: '1px solid rgba(120, 96, 70, 0.16)' }}>
                      <strong style={{ fontSize: '0.92rem', display: 'block', marginBottom: 10 }}>
                        Livros lidos por mês
                      </strong>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, alignItems: 'end', height: 96 }}>
                        {livrosPorMes.map((m) => (
                          <div key={m.mes} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                            <span style={{ fontSize: '0.7rem', color: '#8A7E72' }}>{m.qtd}</span>
                            <div
                              style={{
                                width: '100%',
                                maxWidth: 24,
                                height: m.qtd === 0 ? '4px' : `${Math.max(12, Math.round((m.qtd / maxMes) * 58))}px`,
                                opacity: m.qtd === 0 ? 0.25 : 1,
                                borderRadius: '6px 6px 2px 2px',
                                background: 'linear-gradient(180deg, #D98A4E 0%, #9E4B28 100%)',
                              }}
                            />
                            <span style={{ fontSize: '0.72rem', fontWeight: 600 }}>{m.mes}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )
          })()}

          {activeSection === 'anotacoes' && (
            <AnotacoesPessoais user={user} />
          )}

          {activeSection === 'historico' && (() => {
            const CARD_ACCENTS = ['#9E4B28', '#B47B38', '#4A6B5D', '#7D3B56', '#50637A', '#6D4C41']
            const historicoItems = readingHistory.filter(
              (p) => !p.isReaderPost && p.nome_editora !== 'Leitora' && (p.nome || '').trim().length > 0
            )

            return (
              <section className={styles.feedPostCard} style={{ padding: 20 }}>
                <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Histórico de Leitura</h1>
                <p className={styles.cardText} style={{ marginBottom: 18 }}>
                  Obras pagas dentro do HubLiterary abertas recentemente por você.
                </p>
                {historicoItems.length === 0 ? (
                  <p className={styles.cardText}>Você ainda não abriu nenhuma obra paga recentemente.</p>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                      gap: 16,
                    }}
                  >
                    {historicoItems.map((p, idx) => {
                      const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length]
                      return (
                        <div
                          key={p.id}
                          style={{
                            padding: '22px 16px',
                            borderRadius: 16,
                            border: `1px solid ${accent}66`,
                            background: `linear-gradient(180deg, ${accent}1c 0%, rgba(18, 13, 10, 0.35) 100%)`,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            textAlign: 'center',
                            gap: 12,
                            minHeight: 230,
                          }}
                        >
                          {p.capa_url ? (
                            <img
                              src={p.capa_url}
                              alt={p.nome}
                              style={{
                                width: 68,
                                height: 96,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: `1px solid ${accent}88`,
                                boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 58,
                                height: 58,
                                borderRadius: 14,
                                background: `${accent}26`,
                                border: `1px solid ${accent}55`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: accent,
                              }}
                            >
                              <BookOpen size={26} />
                            </div>
                          )}

                          <div style={{ minWidth: 0, width: '100%' }}>
                            <strong style={{ display: 'block', fontSize: '1rem', lineHeight: 1.3 }}>
                              {p.nome}
                            </strong>
                            <div className={styles.cardText} style={{ fontSize: '0.8rem', marginTop: 4 }}>
                              {p.nome_editora || 'Independente'}
                              {p.criador_nome ? ` • ${p.criador_nome}` : ''}
                            </div>
                          </div>

                          <Link
                            href={`/publicacoes/${p.id}`}
                            className={styles.btnPrimary}
                            style={{
                              background: accent,
                              borderColor: accent,
                              padding: '7px 18px',
                              fontSize: '0.82rem',
                              borderRadius: 10,
                            }}
                          >
                            Continuar lendo
                          </Link>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })()}

          {activeSection === 'clubes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <section className={styles.feedPostCard}>
                <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Clubes de Leitura</h1>
                <p className={styles.cardText} style={{ marginBottom: 12 }}>
                  Participe de grupos de leitura ou crie seu próprio clube literário.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!novoClube.nome.trim()) return
                    setClubes((prev) => [
                      {
                        id: Date.now(),
                        nome: novoClube.nome.trim(),
                        tema: novoClube.tema.trim() || 'Leitura compartilhada',
                        membros: 1,
                        participando: true,
                      },
                      ...prev,
                    ])
                    setNovoClube({ nome: '', tema: '' })
                  }}
                  style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}
                >
                  <input
                    className={styles.input}
                    placeholder="Nome do clube..."
                    value={novoClube.nome}
                    onChange={(e) => setNovoClube({ ...novoClube, nome: e.target.value })}
                    required
                  />
                  <input
                    className={styles.input}
                    placeholder="Tema / Gênero..."
                    value={novoClube.tema}
                    onChange={(e) => setNovoClube({ ...novoClube, tema: e.target.value })}
                  />
                  <button type="submit" className={styles.btnPrimary}>Criar clube</button>
                </form>
              </section>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                {clubes.map((clube) => (
                  <div key={clube.id} className={styles.feedPostCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Users size={18} style={{ color: '#9E4B28' }} />
                      <span className={styles.roleTag}>{clube.membros} membros</span>
                    </div>
                    <h2 className={styles.cardTitle} style={{ margin: 0 }}>{clube.nome}</h2>
                    <p className={styles.cardText} style={{ margin: 0, fontSize: '0.84rem' }}>{clube.tema}</p>
                    <button
                      type="button"
                      className={clube.participando ? styles.btnSecondary : styles.btnPrimary}
                      style={{ marginTop: 6, padding: '7px 12px', fontSize: '0.82rem' }}
                      onClick={() =>
                        setClubes((prev) =>
                          prev.map((item) =>
                            item.id === clube.id
                              ? {
                                  ...item,
                                  participando: !item.participando,
                                  membros: item.participando ? item.membros - 1 : item.membros + 1,
                                }
                              : item
                          )
                        )
                      }
                    >
                      {clube.participando ? 'Participando ✓' : 'Participar do clube'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'desafios' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <section className={styles.feedPostCard}>
                <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Desafios Literários</h1>
                <p className={styles.cardText}>
                  Acompanhe suas metas de leitura e celebre cada obra concluída.
                </p>
              </section>

              {desafios.map((d) => {
                const pct = Math.min(100, Math.round((d.atual / d.meta) * 100))
                return (
                  <div key={d.id} className={styles.feedPostCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <Trophy size={17} style={{ color: '#9E4B28' }} /> {d.titulo}
                      </strong>
                      <span className={styles.roleTag}>{d.atual} / {d.meta} ({pct}%)</span>
                    </div>
                    <div className={styles.dashGenreTrack} style={{ height: 10 }}>
                      <div
                        className={styles.dashGenreFill}
                        style={{ width: `${pct}%`, background: '#9E4B28' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className={styles.btnPrimary}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() =>
                          setDesafios((prev) =>
                            prev.map((item) =>
                              item.id === d.id
                                ? { ...item, atual: Math.min(item.meta, item.atual + 1) }
                                : item
                            )
                          )
                        }
                      >
                        + Registrar progresso
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {activeSection === 'assinatura' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className={styles.feedPostCard}>
                <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>
                  Assinatura &amp; Criação de Base
                </h1>
                <p className={styles.cardText} style={{ marginBottom: 12 }}>
                  Solicite a criação da sua própria editora (base) ou envie uma candidatura para escrever em uma editora existente.
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setAssinaturaTab('editora')}
                    className={`${styles.tabBtn} ${assinaturaTab === 'editora' ? styles.tabBtnActive : ''}`}
                  >
                    <Building2 size={14} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
                    Criar Base / Editora
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssinaturaTab('escritora')}
                    className={`${styles.tabBtn} ${assinaturaTab === 'escritora' ? styles.tabBtnActive : ''}`}
                  >
                    <Feather size={14} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
                    Candidatar-se como Escritora
                  </button>
                </div>
              </div>

              {assError && <div className={styles.alertError}>{assError}</div>}
              {assMsg && <div className={styles.alertSuccess}>{assMsg}</div>}

              {!user ? (
                <div className={styles.feedPostCard}>
                  <p className={styles.cardText}>
                    Faça login para solicitar a criação de uma editora ou enviar sua candidatura.
                  </p>
                  <div>
                    <Link href="/login" className={styles.btnPrimary}>Entrar na conta</Link>
                  </div>
                </div>
              ) : assinaturaTab === 'editora' ? (
                <>
                  <section className={styles.feedPostCard}>
                    <h2 className={styles.cardTitle}>Solicitar Nova Base / Editora</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault()
                        setAssError('')
                        setAssMsg('')
                        if (!isValidCNPJ(edForm.cnpj)) {
                          setAssError('CNPJ inválido.')
                          return
                        }
                        try {
                          await axios.post('/solicitacoes-editoras', edForm)
                          setAssMsg('Solicitação enviada para aprovação do Super Administrador!')
                          setEdForm({ nome: '', razao_social: '', cnpj: '', email: '', descricao: '' })
                          const { data } = await axios.get('/solicitacoes-editoras/minhas')
                          setMinhasSolsEd(data || [])
                        } catch (err) {
                          setAssError(err.response?.data?.error || 'Erro ao solicitar nova base.')
                        }
                      }}
                      style={{ marginTop: 10 }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Nome da Editora / Base</label>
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
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Linha editorial / Descrição</label>
                        <textarea
                          className={styles.textarea}
                          value={edForm.descricao}
                          onChange={(e) => setEdForm({ ...edForm, descricao: e.target.value })}
                        />
                      </div>
                      <button type="submit" className={styles.btnPrimary}>
                        Solicitar criação de base
                      </button>
                    </form>
                  </section>

                  <section className={styles.feedPostCard}>
                    <h2 className={styles.cardTitle}>Minhas Solicitações ({minhasSolsEd.length})</h2>
                    {minhasSolsEd.length === 0 ? (
                      <p className={styles.cardText}>Nenhuma solicitação enviada ainda.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {minhasSolsEd.map((s) => (
                          <div
                            key={s.id}
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              border: '1px solid rgba(120, 96, 70, 0.18)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 10,
                            }}
                          >
                            <div>
                              <strong>{s.nome}</strong>
                              <div className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                                {s.razao_social} • CNPJ: {s.cnpj}
                              </div>
                            </div>
                            <span className={styles.roleTag}>{s.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              ) : (
                <>
                  <section className={styles.feedPostCard}>
                    <h2 className={styles.cardTitle}>Enviar Candidatura de Escritora</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault()
                        setAssError('')
                        setAssMsg('')
                        try {
                          await axios.post('/candidaturas', candForm)
                          setAssMsg('Candidatura enviada com sucesso!')
                          setCandForm({
                            id_empresa: '',
                            pseudonimo: '',
                            generos: '',
                            tipo_escrita: '',
                            disponibilidade: '',
                            portfolio_url: '',
                            apresentacao: '',
                            texto_amostra: '',
                          })
                          const { data } = await axios.get('/candidaturas/minhas')
                          setMinhasCands(data || [])
                        } catch (err) {
                          setAssError(err.response?.data?.error || 'Erro ao enviar candidatura.')
                        }
                      }}
                      style={{ marginTop: 10 }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Editora de interesse</label>
                          <select
                            className={styles.select}
                            value={candForm.id_empresa}
                            onChange={(e) => setCandForm({ ...candForm, id_empresa: e.target.value })}
                          >
                            <option value="">Aberta para todas as editoras</option>
                            {(feed.editoras || []).map((ed) => (
                              <option key={ed.id} value={ed.id}>{ed.nome}</option>
                            ))}
                          </select>
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Pseudônimo</label>
                          <input
                            className={styles.input}
                            value={candForm.pseudonimo}
                            onChange={(e) => setCandForm({ ...candForm, pseudonimo: e.target.value })}
                            required
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Gêneros</label>
                          <input
                            className={styles.input}
                            value={candForm.generos}
                            onChange={(e) => setCandForm({ ...candForm, generos: e.target.value })}
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.label}>Disponibilidade</label>
                          <input
                            className={styles.input}
                            value={candForm.disponibilidade}
                            onChange={(e) => setCandForm({ ...candForm, disponibilidade: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Apresentação pessoal</label>
                        <textarea
                          className={styles.textarea}
                          value={candForm.apresentacao}
                          onChange={(e) => setCandForm({ ...candForm, apresentacao: e.target.value })}
                          required
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Texto de amostra</label>
                        <textarea
                          className={styles.textarea}
                          value={candForm.texto_amostra}
                          onChange={(e) => setCandForm({ ...candForm, texto_amostra: e.target.value })}
                        />
                      </div>
                      <button type="submit" className={styles.btnPrimary}>
                        <Send size={14} /> Enviar candidatura
                      </button>
                    </form>
                  </section>

                  <section className={styles.feedPostCard}>
                    <h2 className={styles.cardTitle}>Minhas Candidaturas ({minhasCands.length})</h2>
                    {minhasCands.length === 0 ? (
                      <p className={styles.cardText}>Nenhuma candidatura enviada ainda.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {minhasCands.map((c) => (
                          <div
                            key={c.id}
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              border: '1px solid rgba(120, 96, 70, 0.18)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 10,
                            }}
                          >
                            <div>
                              <strong>{c.pseudonimo}</strong>
                              <div className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                                {c.nome_editora || 'Aberta para todas as editoras'}
                              </div>
                            </div>
                            <span className={styles.roleTag}>{c.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {activeSection === 'comunidade' && (
            <ComunidadeChat user={user} followingPeople={followingPeople} />
          )}

          {activeSection === 'atividades' && (
            <section className={styles.feedPostCard}>
              <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Atividades</h1>
              <p className={styles.cardText} style={{ marginBottom: 14 }}>
                Acompanhe as últimas publicações e movimentações nas editoras do HubLiterary.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(feed.publicacoes || []).slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid rgba(120, 96, 70, 0.16)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <strong>{p.criador_nome}</strong> publicou <strong>{p.nome}</strong>
                      <div className={styles.cardText} style={{ fontSize: '0.8rem' }}>
                        {p.nome_editora} • {p.tipo}
                      </div>
                    </div>
                    <span className={styles.cardText} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem' }}>
                      <Clock size={12} /> Recente
                    </span>
                  </div>
                ))}
                {(feed.publicacoes || []).length === 0 && (
                  <p className={styles.cardText}>Nenhuma atividade recente registrada.</p>
                )}
              </div>
            </section>
          )}

          {activeSection === 'configuracoes' && (
            <section className={styles.feedPostCard}>
              <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Configurações</h1>
              <p className={styles.cardText} style={{ marginBottom: 14 }}>
                Gerencie preferências da conta, notificações e privacidade.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.checked)}
                  />
                  <span>Receber avisos de novas publicações e retornos por e-mail</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={notifyNewPosts}
                    onChange={(e) => setNotifyNewPosts(e.target.checked)}
                  />
                  <span>Notificar sobre atualizações das editoras que acompanho</span>
                </label>
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => setSavedPrefsMsg('Configurações salvas!')}
                  >
                    Salvar configurações
                  </button>
                  <Link href="/perfil" className={styles.btnSecondary}>
                    Ver meu perfil
                  </Link>
                </div>
                {savedPrefsMsg && <div className={styles.alertSuccess}>{savedPrefsMsg}</div>}
              </div>
            </section>
          )}

          {activeSection === 'personalizacao' && (
            <section className={styles.feedPostCard}>
              <h1 style={{ fontSize: '1.55rem', margin: '0 0 4px' }}>Personalização do Site</h1>
              <p className={styles.cardText} style={{ marginBottom: 14 }}>
                Ajuste a aparência e a leitura do HubLiterary do seu jeito.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <strong style={{ display: 'block', marginBottom: 8 }}>Tema de exibição</strong>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className={theme === 'light' ? styles.btnPrimary : styles.btnSecondary}
                      onClick={() => {
                        if (theme !== 'light') toggleTheme()
                      }}
                    >
                      <Sun size={15} /> Papel Claro
                    </button>
                    <button
                      type="button"
                      className={theme === 'dark' ? styles.btnPrimary : styles.btnSecondary}
                      onClick={() => {
                        if (theme !== 'dark') toggleTheme()
                      }}
                    >
                      <Moon size={15} /> Café Escuro
                    </button>
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={compactFeed}
                    onChange={(e) => setCompactFeed(e.target.checked)}
                  />
                  <span>Modo de leitura compacto no feed For You</span>
                </label>
              </div>
            </section>
          )}
            </main>

            {/* Right Sidebar: Favoritos (somente na aba For You) */}
            {activeSection === 'foryou' && (
            <aside className={styles.feedRight}>
              <div className={styles.feedRightCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Heart size={15} style={{ color: '#9E4B28' }} /> Favoritos ({favorites.length})
                  </strong>
                  <button
                    type="button"
                    onClick={() => setActiveSection('editoras')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9E4B28',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Descobrir
                  </button>
                </div>

                {favorites.length === 0 ? (
                  <p className={styles.cardText} style={{ fontSize: '0.84rem', margin: 0 }}>
                    Salve suas autoras e editoras favoritas clicando no coração para acessá-las rapidamente aqui.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {favorites.map((fav) => (
                      <div
                        key={fav.key}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (fav.tipo === 'editora' && fav.id) {
                              setSelectedEditoraId(String(fav.id))
                              setQuery('')
                            } else {
                              setSelectedEditoraId('')
                              setQuery(fav.nome)
                            }
                            setActiveSection('foryou')
                          }}
                          style={{
                            minWidth: 0,
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            padding: 0,
                            textAlign: 'left',
                            cursor: 'pointer',
                            color: 'inherit',
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {fav.nome}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#8A7E72' }}>
                            {fav.tipo === 'editora' ? 'Editora' : 'Autora'} {fav.extra ? `• ${fav.extra}` : ''}
                          </div>
                        </button>
                        <button
                          type="button"
                          title="Remover dos favoritos"
                          onClick={() => toggleFavorite(fav)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#8A7E72',
                            cursor: 'pointer',
                            padding: 4,
                            display: 'inline-flex',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowFyComposer(true)
                  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={styles.btnPrimary}
                style={{
                  width: '100%',
                  marginTop: 14,
                  padding: '12px 18px',
                  fontSize: '0.92rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Plus size={18} /> Nova postagem
              </button>
            </aside>
            )}
          </div>
        </div>
      </div>
      {fyActionToast && (
        <div
          className={styles.alertSuccess}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 110,
            margin: 0,
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.35)',
          }}
        >
          {fyActionToast}
        </div>
      )}

      {aiCheckResult && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAiCheckResult(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 115,
            background: 'rgba(12, 9, 7, 0.75)',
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
            style={{ width: 'min(480px, 100%)', borderTop: '3px solid #D97736' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '1rem' }}>
                <Bot size={18} style={{ color: '#D97736' }} /> Verificação de Texto (IA)
              </strong>
              <button
                type="button"
                onClick={() => setAiCheckResult(null)}
                className={styles.themeToggleBtn}
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ fontSize: '0.86rem', marginBottom: 12 }}>
              <strong>{aiCheckResult.titulo}</strong> • <span className={styles.cardText}>{aiCheckResult.autor}</span>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: 'rgba(120, 96, 70, 0.08)', marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}>
                <span>Estilo Humano / Autoral</span>
                <strong style={{ color: '#22c55e' }}>{aiCheckResult.humanScore}%</strong>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'rgba(120, 96, 70, 0.25)', overflow: 'hidden', marginBottom: 10 }}>
                <div style={{ width: `${aiCheckResult.humanScore}%`, height: '100%', background: '#22c55e' }} />
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.45 }}>
                {aiCheckResult.veredicto}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 14 }} className={styles.cardText}>
              <span>Palavras analisadas: <strong>{aiCheckResult.palavras}</strong></span>
              <span>Diversidade lexical: <strong>{aiCheckResult.diversidade}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => setAiCheckResult(null)}
              className={styles.btnPrimary}
              style={{ width: '100%' }}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {showFyEstanteModal && (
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
            padding: 16,
          }}
          onClick={() => setShowFyEstanteModal(false)}
        >
          <form
            className={styles.card}
            style={{ width: '100%', maxWidth: 460, padding: 22, borderRadius: 16, background: 'var(--bg-elevated, #1d1612)', display: 'flex', flexDirection: 'column', gap: 12 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault()
              if (!fyEstanteForm.nome.trim()) return
              const created = {
                id: Date.now(),
                nome: fyEstanteForm.nome.trim(),
                descricao: fyEstanteForm.descricao.trim(),
                cor: fyEstanteForm.cor || '#9E4B28',
                visibilidade: fyEstanteForm.visibilidade,
                showInProfile: Boolean(fyEstanteForm.showInProfile),
                livros: [],
                itens: [],
              }
              const next = [...estanteListas, created]
              setEstanteListas(next)
              if (user?.id) {
                try {
                  localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                } catch (_) {}
              }
              setFyEstanteForm({ nome: '', descricao: '', cor: '#9E4B28', visibilidade: 'Público - Todos podem ver', showInProfile: false })
              setShowFyEstanteModal(false)
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className={styles.cardTitle} style={{ margin: 0 }}>Minha estante</h3>
              <button type="button" onClick={() => setShowFyEstanteModal(false)} className={styles.btnSecondary} style={{ padding: '4px 8px' }}>
                <X size={15} />
              </button>
            </div>
            <div>
              <label className={styles.label}>Qual vai ser o nome da estante?</label>
              <input
                className={styles.input}
                placeholder="Ex.: Leituras de Dezembro"
                value={fyEstanteForm.nome}
                onChange={(e) => setFyEstanteForm({ ...fyEstanteForm, nome: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={styles.label}>Qual descrição dela? (opcional)</label>
              <textarea
                className={styles.textarea}
                rows={2}
                maxLength={150}
                value={fyEstanteForm.descricao}
                onChange={(e) => setFyEstanteForm({ ...fyEstanteForm, descricao: e.target.value })}
              />
            </div>
            <div>
              <label className={styles.label}>Qual a cor principal dela?</label>
              <input
                type="color"
                value={fyEstanteForm.cor}
                onChange={(e) => setFyEstanteForm({ ...fyEstanteForm, cor: e.target.value })}
                style={{ width: '100%', height: 38, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent' }}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(fyEstanteForm.showInProfile)}
                onChange={(e) => setFyEstanteForm({ ...fyEstanteForm, showInProfile: e.target.checked })}
              />
              Exibir esta prateleira também na estante do perfil
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 4 }}>
              <button type="button" onClick={() => setShowFyEstanteModal(false)} className={styles.btnSecondary}>Cancelar</button>
              <button type="submit" className={styles.btnPrimary} style={{ background: fyEstanteForm.cor, borderColor: fyEstanteForm.cor }}>Salvar</button>
            </div>
          </form>
        </div>
      )}

      {fyBookSearchEstanteId !== null && (() => {
        const targetShelf = estanteListas.find((s) => s.id === fyBookSearchEstanteId)
        const shelfColor = targetShelf?.cor || '#9E4B28'
        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(12, 9, 6, 0.72)',
              backdropFilter: 'blur(4px)',
              zIndex: 1310,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
            onClick={() => setFyBookSearchEstanteId(null)}
          >
            <div
              className={styles.card}
              style={{ width: '100%', maxWidth: 560, maxHeight: '85vh', overflowY: 'auto', padding: 22, borderRadius: 16, background: 'var(--bg-elevated, #1d1612)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 className={styles.cardTitle} style={{ margin: 0 }}>Pesquisar livro</h3>
                <button type="button" onClick={() => setFyBookSearchEstanteId(null)} className={styles.btnSecondary} style={{ padding: '4px 8px' }}>
                  <X size={15} />
                </button>
              </div>
              <input
                className={styles.input}
                placeholder="Pelo menos 3 caracteres (título, autora ou ISBN)"
                value={fyBookSearchQuery}
                onChange={(e) => setFyBookSearchQuery(e.target.value)}
                style={{ marginBottom: 12 }}
                autoFocus
              />
              {fyBookSearching ? (
                <p className={styles.cardText}>Buscando livros...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                  {fyBookSearchResults.map((bk) => (
                    <div
                      key={bk.id}
                      style={{ display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr) auto', gap: 12, alignItems: 'center', padding: 10, borderRadius: 10, border: '1px solid rgba(120,96,70,0.22)' }}
                    >
                      {bk.capa_url ? (
                        <img src={bk.capa_url} alt={bk.titulo} style={{ width: 56, height: 82, objectFit: 'cover', borderRadius: 6 }} />
                      ) : (
                        <div style={{ width: 56, height: 82, borderRadius: 6, background: 'rgba(120,96,70,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <BookOpen size={18} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.92rem' }}>{bk.titulo}</strong>
                        <span className={styles.cardText} style={{ fontSize: '0.78rem' }}>{bk.autor}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = estanteListas.map((s) => {
                            if (s.id !== fyBookSearchEstanteId) return s
                            const prevBooks = Array.isArray(s.livros) ? s.livros : []
                            if (prevBooks.some((x) => x.titulo.toLowerCase() === bk.titulo.toLowerCase())) return s
                            return { ...s, livros: [...prevBooks, bk] }
                          })
                          setEstanteListas(next)
                          if (user?.id) {
                            try {
                              localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                            } catch (_) {}
                            saveFichaCompleta(
                              user,
                              {
                                titulo: bk.titulo,
                                autor: bk.autor,
                                capa_url: bk.capa_url,
                                num_paginas: bk.num_paginas,
                                genero: bk.genero,
                                idioma_edicao: bk.idioma,
                              },
                              { status: 'quero_ler', pagina_atual: 0, privacidade: 'publica' }
                            )
                            setFyFichas(loadFichasLeitura(user.id))
                          }
                          setFyBookSearchEstanteId(null)
                        }}
                        className={styles.btnPrimary}
                        style={{ background: shelfColor, borderColor: shelfColor, padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        <Plus size={13} /> Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setFyManualBook((prev) => ({ ...prev, titulo: prev.titulo || fyBookSearchQuery.trim() }))
                  setShowFyManualBook((p) => !p)
                }}
                className={styles.btnSecondary}
                style={{ width: '100%', justifyContent: 'center', marginBottom: 10, fontSize: '0.82rem' }}
              >
                <Plus size={14} /> {showFyManualBook ? 'Fechar cadastro manual' : 'Não encontrou? Cadastrar manualmente'}
              </button>

              {showFyManualBook && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!fyManualBook.titulo.trim() || !fyManualBook.autor.trim()) return
                    const bk = {
                      id: `manual_${Date.now()}`,
                      titulo: fyManualBook.titulo.trim(),
                      autor: fyManualBook.autor.trim(),
                      num_paginas: Number(fyManualBook.num_paginas) || 200,
                      formato: fyManualBook.formato,
                      idioma: fyManualBook.idioma,
                      capa_url: fyManualBook.capa_url.trim(),
                    }
                    const next = estanteListas.map((s) =>
                      s.id === fyBookSearchEstanteId ? { ...s, livros: [...(s.livros || []), bk] } : s
                    )
                    setEstanteListas(next)
                    if (user?.id) {
                      try {
                        localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                      } catch (_) {}
                      saveFichaCompleta(user, bk, { status: 'quero_ler', pagina_atual: 0, privacidade: 'publica' })
                      setFyFichas(loadFichasLeitura(user.id))
                    }
                    setFyManualBook({ titulo: '', autor: '', num_paginas: '', formato: 'Físico', idioma: 'Português', capa_url: '' })
                    setShowFyManualBook(false)
                    setFyBookSearchEstanteId(null)
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 10, background: 'rgba(120,96,70,0.08)' }}
                >
                  <input className={styles.input} placeholder="Título *" value={fyManualBook.titulo} onChange={(e) => setFyManualBook({ ...fyManualBook, titulo: e.target.value })} required />
                  <input className={styles.input} placeholder="Autor(a) *" value={fyManualBook.autor} onChange={(e) => setFyManualBook({ ...fyManualBook, autor: e.target.value })} required />
                  <input className={styles.input} placeholder="URL da capa (opcional)" value={fyManualBook.capa_url} onChange={(e) => setFyManualBook({ ...fyManualBook, capa_url: e.target.value })} />
                  <button type="submit" className={styles.btnPrimary} style={{ background: shelfColor, borderColor: shelfColor }}>Salvar e adicionar</button>
                </form>
              )}
            </div>
          </div>
        )
      })()}

      {fySelectedShelfBook && (() => {
        const STATUS_OPTS = [
          { value: 'concluido', label: 'Já li', color: '#22c55e' },
          { value: 'lendo', label: 'Lendo', color: '#f59e0b' },
          { value: 'quero_ler', label: 'Quero ler', color: '#3b82f6' },
          { value: 'pausado', label: 'Pausado', color: '#a855f7' },
        ]
        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(12, 9, 6, 0.72)',
              backdropFilter: 'blur(4px)',
              zIndex: 1320,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
            onClick={() => setFySelectedShelfBook(null)}
          >
            <div
              className={styles.card}
              style={{ width: '100%', maxWidth: 420, padding: 22, borderRadius: 16, background: 'var(--bg-elevated, #1d1612)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
                <div>
                  <h3 className={styles.cardTitle} style={{ margin: 0 }}>{fySelectedShelfBook.book.titulo}</h3>
                  <span className={styles.cardText} style={{ fontSize: '0.82rem' }}>{fySelectedShelfBook.book.autor}</span>
                </div>
                <button type="button" onClick={() => setFySelectedShelfBook(null)} className={styles.btnSecondary} style={{ padding: '4px 8px' }}>
                  <X size={15} />
                </button>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label className={styles.label}>Categoria de leitura</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {STATUS_OPTS.map((opt) => {
                    const active = fyBookCatForm.status === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFyBookCatForm({ ...fyBookCatForm, status: opt.value })}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: `2px solid ${active ? opt.color : 'rgba(120,96,70,0.28)'}`,
                          background: active ? `${opt.color}22` : 'transparent',
                          color: active ? opt.color : 'inherit',
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        ● {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label className={styles.label}>Sua nota</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFyBookCatForm({ ...fyBookCatForm, nota: fyBookCatForm.nota === star ? 0 : star })}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                    >
                      <Star
                        size={24}
                        fill={star <= fyBookCatForm.nota ? '#F59E0B' : 'transparent'}
                        color={star <= fyBookCatForm.nota ? '#F59E0B' : '#6b5f54'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const next = estanteListas.map((s) =>
                      s.id === fySelectedShelfBook.estanteId
                        ? { ...s, livros: (s.livros || []).filter((x) => x.id !== fySelectedShelfBook.book.id) }
                        : s
                    )
                    setEstanteListas(next)
                    if (user?.id) {
                      try {
                        localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                      } catch (_) {}
                    }
                    setFySelectedShelfBook(null)
                  }}
                  className={styles.btnSecondary}
                  style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.35)', fontSize: '0.82rem' }}
                >
                  <Trash2 size={13} /> Remover
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const b = fySelectedShelfBook.book
                      const f = fySelectedShelfBook.ficha || {
                        obra: { titulo: b.titulo, autor: b.autor, capa_url: b.capa_url || '', num_paginas: b.num_paginas || 0 },
                        status: fyBookCatForm.status,
                        nota_geral: fyBookCatForm.nota,
                        privacidade: 'publica',
                      }
                      setFySelectedShelfBook(null)
                      setActiveFyFichaModal({ open: true, ficha: f, mode: 'view' })
                    }}
                    className={styles.btnSecondary}
                    style={{ fontSize: '0.82rem' }}
                  >
                    Abrir Ficha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = estanteListas.map((s) =>
                        s.id === fySelectedShelfBook.estanteId
                          ? {
                              ...s,
                              livros: (s.livros || []).map((x) =>
                                x.id === fySelectedShelfBook.book.id
                                  ? { ...x, personalStatus: fyBookCatForm.status, personalNota: fyBookCatForm.nota }
                                  : x
                              ),
                            }
                          : s
                      )
                      setEstanteListas(next)
                      if (user?.id) {
                        try {
                          localStorage.setItem(`hub_estantes_${user.id}`, JSON.stringify(next))
                        } catch (_) {}
                        saveFichaCompleta(
                          user,
                          {
                            titulo: fySelectedShelfBook.book.titulo,
                            autor: fySelectedShelfBook.book.autor,
                            capa_url: fySelectedShelfBook.book.capa_url || '',
                            num_paginas: fySelectedShelfBook.book.num_paginas || 0,
                          },
                          {
                            ...(fySelectedShelfBook.ficha || {}),
                            status: fyBookCatForm.status,
                            nota_geral: fyBookCatForm.nota,
                            privacidade: fySelectedShelfBook.ficha?.privacidade || 'publica',
                          }
                        )
                        setFyFichas(loadFichasLeitura(user.id))
                      }
                      setFySelectedShelfBook(null)
                    }}
                    className={styles.btnPrimary}
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      <FichaLiterariaModal
        isOpen={activeFyFichaModal.open}
        onClose={() => setActiveFyFichaModal({ open: false, ficha: null, mode: 'view' })}
        ficha={activeFyFichaModal.ficha}
        initialMode={activeFyFichaModal.mode}
        user={user}
        accentHex="#9E4B28"
        onSaved={(saved) => {
          if (user?.id) setFyFichas(loadFichasLeitura(user.id))
          setActiveFyFichaModal({ open: true, ficha: saved, mode: 'view' })
        }}
        onDeleted={(fichaId, fichaObj) => {
          if (fichaId && user?.id) setFyFichas(deleteFichaFromEstante(user.id, fichaId))
          const tituloDel = (fichaObj?.obra?.titulo || '').toLowerCase().trim()
          setResenhas((prev) =>
            prev.filter(
              (item) =>
                item.id !== fichaObj?.resenhaId &&
                (!tituloDel || (item.obra || '').toLowerCase().trim() !== tituloDel)
            )
          )
          setActiveFyFichaModal({ open: false, ficha: null, mode: 'view' })
        }}
      />
    </div>
  )
}
