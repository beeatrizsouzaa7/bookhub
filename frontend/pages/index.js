import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { BookOpen, Feather, Newspaper, Coins, ArrowRight } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import styles from '../styles/hub.module.css'

const TABS = [
  {
    id: 'leitura',
    label: 'Leitura',
    icon: BookOpen,
    title: 'Descoberta e experiência literária',
    description:
      'Explore jornais, revistas, blogs e cartas independentes, crie listas de leitura, avalie textos e acompanhe suas escritoras favoritas.',
    highlights: [
      { title: 'Biblioteca e Listas', text: 'Organize leituras e acompanhe seu progresso por edição ou texto.' },
      { title: 'Seleções Editoriais', text: 'Curadoria viva com recomendações personalizadas e descoberta multilíngue.' },
      { title: 'Perfis de Leitoras', text: 'Siga autoras, publique avaliações e descubra novas vozes independentes.' },
    ],
  },
  {
    id: 'criacao',
    label: 'Criação',
    icon: Feather,
    title: 'Autonomia total para escritores',
    description:
      'Desenvolva sua própria identidade editorial com visual personalizado, categorias próprias e colaboração entre autores.',
    highlights: [
      { title: 'Identidade Editorial', text: 'Cores, logotipo, capa e linha editorial exclusivas para cada publicação.' },
      { title: 'Envio e Aprovação', text: 'Fluxo de submissão e revisão para autores colaboradores e editores.' },
      { title: 'Multilíngue desde o início', text: 'Publique e traduza textos para alcançar leitores de outros países.' },
    ],
  },
  {
    id: 'publicacao',
    label: 'Publicação',
    icon: Newspaper,
    title: 'Jornais, revistas, blogs e cartas',
    description:
      'Estruture seu conteúdo em edições organizadas, mantenha arquivo de edições anteriores e gerencie rascunhos com clareza.',
    highlights: [
      { title: 'Formatos Diversos', text: 'De cartas literárias semanais a revistas temáticas de psicologia ou cinema.' },
      { title: 'Edições e Arquivo', text: 'Numeração de edições, histórico completo e acesso organizado.' },
      { title: 'Base Multi-tenant', text: 'Cada organização ou selo editorial opera em sua própria base isolada.' },
    ],
  },
  {
    id: 'monetizacao',
    label: 'Monetização',
    icon: Coins,
    title: 'Projetos editoriais sustentáveis',
    description:
      'Transforme sua produção literária em renda recorrente com assinaturas mensais, planos de acesso e compras avulsas.',
    highlights: [
      { title: 'Assinaturas Mensais', text: 'Planos recorrentes por publicação ou por selo editorial.' },
      { title: 'Conteúdo Exclusivo', text: 'Combine textos gratuitos para descoberta com edições exclusivas para assinantes.' },
      { title: 'Compra Individual', text: 'Venda edições específicas ou textos avulsos diretamente aos leitores.' },
    ],
  },
]

export default function Home({ auth }) {
  const [activeTab, setActiveTab] = useState('leitura')
  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0]

  return (
    <div className={styles.page}>
      <Head>
        <title>HubLiterary — Um espaço para ler, criar, publicar e descobrir</title>
        <meta
          name="description"
          content="Ecossistema editorial independente para ler, criar, publicar e monetizar jornais, revistas, blogs e cartas."
        />
      </Head>

      <HubHeader auth={auth} />

      <main>
        <section className={styles.hero}>
          <div className={styles.container}>
            <div className={styles.eyebrow}>Ecossistema Editorial Independente</div>
            <h1 className={styles.heroTitle}>
              HubLiterary: um espaço vivo para ler, criar, publicar e descobrir.
            </h1>
            <p className={styles.heroSubtitle}>
              Conectamos leitores, escritores e criadores por meio de revistas digitais, jornais,
              blogs e cartas — com identidade editorial própria, suporte multilíngue e monetização.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link href={auth?.user ? '/explorar' : '/login'} className={styles.btnPrimary}>
                {auth?.user ? 'Entrar na plataforma' : 'Acessar minha base'}
                <ArrowRight size={16} />
              </Link>
              <Link href="/explorar" className={styles.btnSecondary}>
                Explorar publicações
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.tabsSection}>
          <div className={styles.container}>
            <div className={styles.tabsBar}>
              {TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = tab.id === activeTab
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ''}`}
                  >
                    <Icon size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: '1.8rem', margin: '0 0 8px' }}>{currentTab.title}</h2>
              <p className={styles.cardText} style={{ maxWidth: 720 }}>
                {currentTab.description}
              </p>
            </div>

            <div className={styles.grid}>
              {currentTab.highlights.map((item) => (
                <article key={item.title} className={styles.card}>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardText}>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
