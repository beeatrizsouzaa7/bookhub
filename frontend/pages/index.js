import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { ArrowRight, Sparkles, Feather, LayoutDashboard, Coins, BookOpen, Bookmark, Users, Globe, ChevronLeft, ChevronRight } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import LandingBackdrop from '../components/LandingBackdrop'
import styles from '../styles/landing.module.css'

const FEATURED_BOOKS = [
  {
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    genre: 'Romance',
    cover: 'https://covers.openlibrary.org/b/isbn/9780195103083-L.jpg?default=false',
    fallbackCover: '/img/covers/cronicas-neblina.jpg',
    accent: '#ddd6fe',
  },
  {
    title: 'A Hora da Estrela',
    author: 'Clarice Lispector',
    genre: 'Ficção',
    cover: 'https://covers.openlibrary.org/b/isbn/9780811219495-L.jpg?default=false',
    fallbackCover: '/img/covers/cartas-outono.jpg',
    accent: '#bae6fd',
  },
  {
    title: '1984',
    author: 'George Orwell',
    genre: 'Distopia',
    cover: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg?default=false',
    fallbackCover: '/img/covers/revista-vertice.jpg',
    accent: '#e9d5ff',
  },
  {
    title: 'Orgulho e Preconceito',
    author: 'Jane Austen',
    genre: 'Clássico',
    cover: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg?default=false',
    fallbackCover: '/img/covers/jardim-sinais.jpg',
    accent: '#a5f3fc',
  },
  {
    title: 'O Pequeno Príncipe',
    author: 'Antoine de Saint-Exupéry',
    genre: 'Fábula',
    cover: 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg?default=false',
    fallbackCover: '/img/covers/diario-atlantico.jpg',
    accent: '#bfdbfe',
  },
  {
    title: 'Cem Anos de Solidão',
    author: 'Gabriel García Márquez',
    genre: 'Realismo Mágico',
    cover: 'https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg?default=false',
    fallbackCover: '/img/covers/jardim-sinais.jpg',
    accent: '#ddd6fe',
  },
  {
    title: 'A Metamorfose',
    author: 'Franz Kafka',
    genre: 'Novela',
    cover: 'https://covers.openlibrary.org/b/isbn/9780553213690-L.jpg?default=false',
    fallbackCover: '/img/covers/cronicas-neblina.jpg',
    accent: '#bae6fd',
  },
  {
    title: 'O Grande Gatsby',
    author: 'F. Scott Fitzgerald',
    genre: 'Romance',
    cover: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg?default=false',
    fallbackCover: '/img/covers/revista-vertice.jpg',
    accent: '#e9d5ff',
  },
  {
    title: 'Crime e Castigo',
    author: 'Fiódor Dostoiévski',
    genre: 'Clássico',
    cover: 'https://covers.openlibrary.org/b/isbn/9780143058144-L.jpg?default=false',
    fallbackCover: '/img/covers/cartas-outono.jpg',
    accent: '#a5f3fc',
  },
  {
    title: 'Frankenstein',
    author: 'Mary Shelley',
    genre: 'Gótico',
    cover: 'https://covers.openlibrary.org/b/isbn/9780141439471-L.jpg?default=false',
    fallbackCover: '/img/covers/diario-atlantico.jpg',
    accent: '#bfdbfe',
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
  const activeCreatorView = creatorMode ? CREATOR_MODES[creatorMode] : null
  const totalSlides = APP_SCREENS.length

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
                    <Link href={auth?.user ? '/explorar' : '/criar-conta'} className={styles.btnPrimary}>
                      {auth?.user ? 'Entrar na plataforma' : 'Criar conta'}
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
                  <article key={`${book.title}-${idx}`} className={styles.bookCard}>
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
                  </article>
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
    </LandingBackdrop>
  )
}
