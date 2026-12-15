import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { ArrowRight, Sparkles, Feather, LayoutDashboard, Coins, BookOpen, Bookmark, Users, Globe, ChevronLeft, ChevronRight, X } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import LandingBackdrop from '../components/LandingBackdrop'
import styles from '../styles/landing.module.css'

const FEATURED_BOOKS = [
  {
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    genre: 'Romance',
    year: '1899',
    pages: '256 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780195103083-L.jpg?default=false',
    fallbackCover: '/img/covers/cronicas-neblina.jpg',
    accent: '#fecdd3',
    synopsis:
      'Bentinho revisita suas memórias de juventude e o intenso amor por Capitu, entre dúvidas, ciúmes e a eterna incerteza sobre a traição.',
    quote: '“Olhos de cigana oblíqua e dissimulada.”',
  },
  {
    title: 'A Hora da Estrela',
    author: 'Clarice Lispector',
    genre: 'Ficção',
    year: '1977',
    pages: '88 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780811219495-L.jpg?default=false',
    fallbackCover: '/img/covers/cartas-outono.jpg',
    accent: '#fecdd3',
    synopsis:
      'A história delicada e comovente de Macabéa, uma jovem nordestina simples vivendo no Rio de Janeiro, narrada pelo olhar inquieto de Rodrigo S.M.',
    quote: '“Enquanto eu tiver perguntas e não houver resposta continuarei a escrever.”',
  },
  {
    title: '1984',
    author: 'George Orwell',
    genre: 'Distopia',
    year: '1949',
    pages: '328 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg?default=false',
    fallbackCover: '/img/covers/revista-vertice.jpg',
    accent: '#ffe4e6',
    synopsis:
      'Sob o olhar constante do Grande Irmão, Winston Smith desafia um regime totalitário que controla a verdade, a linguagem e até os pensamentos.',
    quote: '“Quem controla o passado controla o futuro; quem controla o presente controla o passado.”',
  },
  {
    title: 'Orgulho e Preconceito',
    author: 'Jane Austen',
    genre: 'Clássico',
    year: '1813',
    pages: '424 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg?default=false',
    fallbackCover: '/img/covers/jardim-sinais.jpg',
    accent: '#a5f3fc',
    synopsis:
      'Elizabeth Bennet e o reservado Sr. Darcy precisam superar julgamentos apressados e convenções sociais na Inglaterra rural do século XIX.',
    quote: '“É uma verdade universalmente reconhecida que um homem solteiro, de posse de boa fortuna, deve estar necessitando de uma esposa.”',
  },
  {
    title: 'O Pequeno Príncipe',
    author: 'Antoine de Saint-Exupéry',
    genre: 'Fábula',
    year: '1943',
    pages: '96 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg?default=false',
    fallbackCover: '/img/covers/diario-atlantico.jpg',
    accent: '#fecdd3',
    synopsis:
      'Um piloto perdido no deserto conhece um jovem príncipe vindo de outro planeta, em uma jornada poética sobre amizade, amor e o essencial da vida.',
    quote: '“O essencial é invisível aos olhos.”',
  },
  {
    title: 'Cem Anos de Solidão',
    author: 'Gabriel García Márquez',
    genre: 'Realismo Mágico',
    year: '1967',
    pages: '448 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg?default=false',
    fallbackCover: '/img/covers/jardim-sinais.jpg',
    accent: '#fecdd3',
    synopsis:
      'A saga épica de sete gerações da família Buendía na mítica cidade de Macondo, onde o cotidiano se mistura ao fantástico e ao destino.',
    quote: '“Muitos anos depois, diante do pelotão de fuzilamento, o coronel Aureliano Buendía havia de recordar aquela tarde remota...”',
  },
  {
    title: 'A Metamorfose',
    author: 'Franz Kafka',
    genre: 'Novela',
    year: '1915',
    pages: '104 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780553213690-L.jpg?default=false',
    fallbackCover: '/img/covers/cronicas-neblina.jpg',
    accent: '#fecdd3',
    synopsis:
      'Gregor Samsa acorda certa manhã transformado em um inseto monstruoso, expondo o isolamento, a culpa e as tensões familiares.',
    quote: '“Quando certa manhã Gregor Samsa acordou de sonhos intranquilos, encontrou-se em sua cama metamorfoseado num inseto monstruoso.”',
  },
  {
    title: 'O Grande Gatsby',
    author: 'F. Scott Fitzgerald',
    genre: 'Romance',
    year: '1925',
    pages: '208 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg?default=false',
    fallbackCover: '/img/covers/revista-vertice.jpg',
    accent: '#ffe4e6',
    synopsis:
      'Na efervescente Era do Jazz em Nova York, o misterioso milionário Jay Gatsby organiza festas grandiosas movido por um amor do passado.',
    quote: '“E assim seguimos em frente, barcos contra a corrente, empurrados incessantemente de volta para o passado.”',
  },
  {
    title: 'Crime e Castigo',
    author: 'Fiódor Dostoiévski',
    genre: 'Clássico',
    year: '1866',
    pages: '576 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780143058144-L.jpg?default=false',
    fallbackCover: '/img/covers/cartas-outono.jpg',
    accent: '#a5f3fc',
    synopsis:
      'Um mergulho psicológico na mente do ex-estudante Raskólnikov após cometer um crime em São Petersburgo e enfrentar o peso da própria consciência.',
    quote: '“O sofrimento e a dor são sempre inevitáveis para uma inteligência ampla e um coração profundo.”',
  },
  {
    title: 'Frankenstein',
    author: 'Mary Shelley',
    genre: 'Gótico',
    year: '1818',
    pages: '280 páginas',
    cover: 'https://covers.openlibrary.org/b/isbn/9780141439471-L.jpg?default=false',
    fallbackCover: '/img/covers/diario-atlantico.jpg',
    accent: '#fecdd3',
    synopsis:
      'O jovem cientista Victor Frankenstein dá vida a uma criatura feita de partes humanas, desencadeando uma trágica reflexão sobre ambição e rejeição.',
    quote: '“Cuidado; pois não conheço o medo e, portanto, sou poderoso.”',
  },
]

const CREATOR_MODES = {
  escritores: {
    subtitle:
      'Um painel completo para escrever suas histórias, gerenciar edições e monetizar diretamente.',
    cards: [
      {
        icon: LayoutDashboard,
        tag: 'Painel exclusivo',
        title: 'Painel do Escritor',
        text: 'Escreva capítulos, organize rascunhos, revise textos com colaboradores e acompanhe o alcance de cada obra.',
      },
      {
        icon: Feather,
        tag: 'Sua identidade',
        title: 'Publique do Seu Jeito',
        text: 'Personalize capa, cores e linha editorial para publicar livros, revistas ou cartas com a sua marca.',
      },
      {
        icon: Coins,
        tag: 'Renda direta',
        title: 'Cobre pela Escrita',
        text: 'Crie assinaturas mensais, libere capítulos exclusivos para apoiadores ou venda edições avulsas.',
      },
    ],
  },
  leitores: {
    subtitle:
      'Descubra novas vozes, publique resenhas, monte sua estante e apoie diretamente seus autores favoritos.',
    cards: [
      {
        icon: BookOpen,
        tag: 'Leitura imersiva',
        title: 'Leitura Fluida',
        text: 'Acompanhe livros, crônicas, revistas e cartas com progresso salvo automaticamente em qualquer tela.',
      },
      {
        icon: Bookmark,
        tag: 'Estante viva',
        title: 'Organize Suas Leituras',
        text: 'Crie listas personalizadas, salve favoritos, registre notas de leitura e acompanhe novos capítulos.',
      },
      {
        icon: Users,
        tag: 'Resenhas & comunidade',
        title: 'Resenhas e Apoio Direto',
        text: 'Escreva resenhas e avaliações sobre suas leituras, siga escritores independentes e apoie projetos reais.',
      },
    ],
  },
}

const APP_SCREENS = [
  {
    tag: 'Leitura imersiva',
    title: 'Estante organizada e leitura confortável',
    description:
      'Acompanhe livros, crônicas, revistas e cartas com progresso salvo automaticamente, marcadores e espaço para resenhas.',
    image: '/img/app/app-leitura.jpg',
  },
  {
    tag: 'Estúdio de criação',
    title: 'Escreva e publique no seu ritmo',
    description:
      'Painel completo para redigir capítulos, gerenciar rascunhos, revisar com colaboradores e publicar edições com a sua identidade.',
    image: '/img/app/app-estudio.jpg',
  },
  {
    tag: 'Monetização direta',
    title: 'Acompanhe receitas e assinantes',
    description:
      'Visualize assinaturas mensais, leitores recorrentes e vendas avulsas em tempo real direto no seu painel de criador.',
    image: '/img/app/app-monetizacao.jpg',
  },
]

export default function Home({ auth }) {
  const [creatorMode, setCreatorMode] = useState(null)
  const [appSlide, setAppSlide] = useState(0)
  const [selectedBook, setSelectedBook] = useState(null)
  const activeCreatorView = creatorMode ? CREATOR_MODES[creatorMode] : null
  const totalSlides = APP_SCREENS.length

  useEffect(() => {
    if (!selectedBook) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedBook(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedBook])

  const prevAppSlide = () => setAppSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  const nextAppSlide = () => setAppSlide((prev) => (prev + 1) % totalSlides)

  return (
    <LandingBackdrop>
      <Head>
        <title>HubLiterary — O seu universo literário</title>
        <meta
          name="description"
          content="Ecossistema editorial independente para ler, criar, publicar e monetizar jornais, revistas, blogs e cartas."
        />
      </Head>

      <HubHeader auth={auth} variant="landing" />

        <main>
          <section className={styles.hero}>
            <div className={styles.container}>
              <div className={styles.heroGrid}>
                <div>
                  <div className={styles.eyebrow}>
                    <Sparkles size={13} />
                    Ecossistema Editorial
                  </div>
                  <h1 className={styles.heroTitle}>
                    HUBLITERARY: Seu{' '}
                    <span className={styles.heroTitleAccent}>
                      universo
                      <br />
                      de palavras
                    </span>
                    .
                  </h1>
                  <p className={styles.heroSubtitle}>
                    Crie e publique suas histórias com identidade própria —
                    <br />
                    conquiste leitores, construa sua comunidade e transforme suas
                    <br />
                    palavras em renda.
                  </p>
                  <div className={styles.heroActions}>
                    <Link href="/criar-conta" className={styles.btnPrimary}>
                      Criar conta
                      <ArrowRight size={16} />
                    </Link>
                    <Link href="/explorar" className={styles.btnSecondary}>
                      Explorar publicações
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="classicos" className={styles.booksSection}>
            <div className={styles.container}>
              <div className={styles.booksHeader}>
                <h2 className={styles.sectionTitle}>Clássicos da literatura</h2>
              </div>
            </div>

            <div className={styles.booksMarqueeWrap}>
              <div className={styles.booksTrack}>
                {[...FEATURED_BOOKS, ...FEATURED_BOOKS].map((book, idx) => (
                  <button
                    key={`${book.title}-${idx}`}
                    type="button"
                    onClick={() => setSelectedBook(book)}
                    className={styles.bookCard}
                    title={`Ver detalhes de "${book.title}"`}
                  >
                    <img
                      src={book.cover}
                      alt={`Capa de ${book.title}`}
                      className={styles.bookCoverImg}
                      onError={(e) => {
                        if (e.currentTarget.dataset.fallbackApplied) return
                        e.currentTarget.dataset.fallbackApplied = '1'
                        e.currentTarget.src = book.fallbackCover
                      }}
                    />
                    <div className={styles.bookOverlay} />
                    <span className={styles.bookGenre} style={{ color: book.accent }}>
                      {book.genre}
                    </span>
                    <div className={styles.bookMeta}>
                      <h3 className={styles.bookTitle}>{book.title}</h3>
                      <p className={styles.bookAuthor}>{book.author}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section id="sobre" className={styles.section}>
            <div className={styles.container}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Sobre nós</h2>
                <p className={styles.sectionSubtitle}>
                  Tudo o que leitores e escritores precisam em um só lugar — da descoberta de novas
                  histórias à publicação e monetização independente.
                </p>
              </div>

              <div className={styles.bentoGrid}>
                <article className={`${styles.card} ${styles.bentoCard} ${styles.bentoWide}`}>
                  <div className={styles.bentoTop}>
                    <span className={styles.cardIconBadge}>
                      <BookOpen size={18} />
                    </span>
                    <span className={styles.bentoNum}>01</span>
                  </div>
                  <div className={styles.bentoBottom}>
                    <h3 className={styles.cardTitle}>Leitura &amp; Descoberta</h3>
                    <p className={styles.cardText}>
                      Explore revistas, jornais, blogs e cartas, monte sua estante e acompanhe suas
                      autoras favoritas em um só lugar.
                    </p>
                  </div>
                </article>

                <article className={`${styles.card} ${styles.bentoCard}`}>
                  <div className={styles.bentoTop}>
                    <span className={styles.cardIconBadge}>
                      <Feather size={18} />
                    </span>
                    <span className={styles.bentoNum}>02</span>
                  </div>
                  <div className={styles.bentoBottom}>
                    <h3 className={styles.cardTitle}>Criação &amp; Estúdio</h3>
                    <p className={styles.cardText}>
                      Escreva com autonomia, colabore com editores e publique com identidade visual
                      própria.
                    </p>
                  </div>
                </article>

                <article className={`${styles.card} ${styles.bentoCard}`}>
                  <div className={styles.bentoTop}>
                    <span className={styles.cardIconBadge}>
                      <Globe size={18} />
                    </span>
                    <span className={styles.bentoNum}>03</span>
                  </div>
                  <div className={styles.bentoBottom}>
                    <h3 className={styles.cardTitle}>Publicação Multilíngue</h3>
                    <p className={styles.cardText}>
                      Organize edições, mantenha arquivo completo e alcance leitores em diferentes
                      idiomas.
                    </p>
                  </div>
                </article>

                <article className={`${styles.card} ${styles.bentoCard} ${styles.bentoWide}`}>
                  <div className={styles.bentoTop}>
                    <span className={styles.cardIconBadge}>
                      <Coins size={18} />
                    </span>
                    <span className={styles.bentoNum}>04</span>
                  </div>
                  <div className={styles.bentoBottom}>
                    <h3 className={styles.cardTitle}>Monetização Direta</h3>
                    <p className={styles.cardText}>
                      Ofereça assinaturas mensais, conteúdo exclusivo e venda edições avulsas para
                      seus leitores sem intermediários.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section id="hubliterary" className={styles.section}>
            <div className={styles.container}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>HubLiterary</h2>
                <p className={styles.sectionSubtitle}>
                  Uma experiência pensada para quem lê e para quem escreve — do rascunho à monetização.
                </p>
              </div>

              <div className={styles.appCarouselStage}>
                <button
                  type="button"
                  onClick={prevAppSlide}
                  className={`${styles.appArrowBtn} ${styles.appArrowLeft}`}
                  aria-label="Tela anterior"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className={styles.appCarouselViewport}>
                  <div
                    className={styles.appCarouselTrack}
                    style={{ transform: `translateX(-${appSlide * 100}%)` }}
                  >
                    {APP_SCREENS.map((screen, idx) => (
                      <div key={screen.tag} className={styles.appSlide}>
                        <div className={styles.appSlideImageWrap}>
                          <img
                            src={screen.image}
                            alt={screen.title}
                            className={styles.appSlideImg}
                          />
                        </div>
                        <div className={styles.appSlideInfo}>
                          <div className={styles.appSlideMetaRow}>
                            <span className={styles.appSlideTag}>
                              0{idx + 1} / 0{totalSlides} • {screen.tag}
                            </span>
                            <h3 className={styles.appSlideTitle}>{screen.title}</h3>
                          </div>
                          <p className={styles.appSlideDesc}>{screen.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={nextAppSlide}
                  className={`${styles.appArrowBtn} ${styles.appArrowRight}`}
                  aria-label="Próxima tela"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className={styles.appDots} role="tablist" aria-label="Telas do aplicativo">
                {APP_SCREENS.map((screen, idx) => (
                  <button
                    key={screen.tag}
                    type="button"
                    role="tab"
                    aria-selected={appSlide === idx}
                    aria-label={screen.tag}
                    onClick={() => setAppSlide(idx)}
                    className={`${styles.appDotBtn} ${appSlide === idx ? styles.appDotBtnActive : ''}`}
                  />
                ))}
              </div>
            </div>
          </section>

          <section id="criadores" className={styles.section}>
            <div className={styles.container}>
              <div className={styles.creatorsTop}>
                <div className={styles.sectionHeader} style={{ marginBottom: 0 }}>
                  <h2 className={styles.sectionTitle}>Criadores e Leitores</h2>
                  <p className={styles.sectionSubtitle}>
                    {activeCreatorView
                      ? activeCreatorView.subtitle
                      : 'Selecione um perfil para ver como o HubLiterary funciona para quem escreve e para quem lê.'}
                  </p>
                </div>

                <div className={styles.modeSwitch} role="tablist" aria-label="Alternar perfil">
                  <span
                    aria-hidden="true"
                    className={`${styles.modeSlider} ${
                      creatorMode === 'leitores'
                        ? styles.modeSliderRight
                        : creatorMode === 'escritores'
                          ? styles.modeSliderLeft
                          : styles.modeSliderHidden
                    }`}
                  />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={creatorMode === 'escritores'}
                    onClick={() => setCreatorMode((prev) => (prev === 'escritores' ? null : 'escritores'))}
                    className={`${styles.modeBtn} ${creatorMode === 'escritores' ? styles.modeBtnActive : ''}`}
                  >
                    <Feather size={15} />
                    Escritores
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={creatorMode === 'leitores'}
                    onClick={() => setCreatorMode((prev) => (prev === 'leitores' ? null : 'leitores'))}
                    className={`${styles.modeBtn} ${creatorMode === 'leitores' ? styles.modeBtnActive : ''}`}
                  >
                    <BookOpen size={15} />
                    Leitores
                  </button>
                </div>
              </div>

              {activeCreatorView && (
                <div key={creatorMode} className={styles.grid}>
                  {activeCreatorView.cards.map((item, idx) => {
                    const Icon = item.icon
                    return (
                      <article
                        key={item.title}
                        className={`${styles.card} ${styles.dynamicCard} ${styles.creatorsFade}`}
                        style={{ animationDelay: `${idx * 90}ms` }}
                      >
                        <div className={styles.cardTopRow}>
                          <span className={styles.cardIconBadge}>
                            <Icon size={18} />
                          </span>
                          <span className={styles.cardTag}>{item.tag}</span>
                        </div>
                        <h3 className={styles.cardTitle}>{item.title}</h3>
                        <p className={styles.cardText}>{item.text}</p>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        </main>

        {selectedBook && (
          <div
            className={styles.bookModalBackdrop}
            onClick={() => setSelectedBook(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="classic-book-modal-title"
          >
            <div
              className={styles.bookModalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className={styles.bookModalClose}
                onClick={() => setSelectedBook(null)}
                aria-label="Fechar modal"
              >
                <X size={18} />
              </button>

              <div className={styles.bookModalGrid}>
                <div className={styles.bookModalCoverWrap}>
                  <img
                    src={selectedBook.cover}
                    alt={`Capa de ${selectedBook.title}`}
                    className={styles.bookModalCoverImg}
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackApplied) return
                      e.currentTarget.dataset.fallbackApplied = '1'
                      e.currentTarget.src = selectedBook.fallbackCover
                    }}
                  />
                </div>

                <div className={styles.bookModalContent}>
                  <span className={styles.bookModalGenre} style={{ color: selectedBook.accent }}>
                    {selectedBook.genre}
                  </span>
                  <h3 id="classic-book-modal-title" className={styles.bookModalTitle}>
                    {selectedBook.title}
                  </h3>
                  <p className={styles.bookModalAuthor}>por {selectedBook.author}</p>

                  <div className={styles.bookModalMetaRow}>
                    <span className={styles.bookModalMetaPill}>Publicado em {selectedBook.year}</span>
                    <span className={styles.bookModalMetaPill}>{selectedBook.pages}</span>
                  </div>

                  <p className={styles.bookModalSynopsis}>{selectedBook.synopsis}</p>

                  {selectedBook.quote && (
                    <blockquote className={styles.bookModalQuote}>{selectedBook.quote}</blockquote>
                  )}

                  <div className={styles.bookModalActions}>
                    <Link href="/explorar" className={styles.btnPrimary}>
                      Explorar catálogo
                      <ArrowRight size={15} />
                    </Link>
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => setSelectedBook(null)}
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
    </LandingBackdrop>
  )
}
