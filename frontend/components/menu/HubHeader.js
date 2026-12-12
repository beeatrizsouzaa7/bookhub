import Link from 'next/link'
import { useRouter } from 'next/router'
import { LogOut, Shield, Feather, Compass, Building2, ArrowRight } from 'lucide-react'
import styles from '../../styles/hub.module.css'

function BrandLogo({ isLanding }) {
  return (
    <Link href="/" className={styles.brand}>
      <span className={styles.brandIcon} aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 5.5L8.5 8.2C9.6 7.75 10.78 7.5 12 7.5C13.22 7.5 14.4 7.75 15.5 8.2L19.5 5.5L18.7 12.2C18.55 13.45 17.92 14.6 16.95 15.42L12 19.5L7.05 15.42C6.08 14.6 5.45 13.45 5.3 12.2L4.5 5.5Z"
            stroke="white"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M5.6 11.8L9.2 13.8L12 19.5M18.4 11.8L14.8 13.8L12 19.5"
            stroke="white"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <circle cx="9.6" cy="11.6" r="0.85" fill="white" />
          <circle cx="14.4" cy="11.6" r="0.85" fill="white" />
          <path d="M11.2 15.7H12.8L12 16.7L11.2 15.7Z" fill="white" />
        </svg>
      </span>
      <span className={styles.brandText}>
        <span className={isLanding ? styles.landingBrandTitle : styles.brandTitle}>HubLiterary</span>
        <span className={isLanding ? styles.landingBrandSubtitle : styles.brandSubtitle}>
          {isLanding ? 'O seu universo literário' : 'sua estante compartilhada'}
        </span>
      </span>
    </Link>
  )
}

export default function HubHeader({ auth, variant = 'default' }) {
  const router = useRouter()
  const { user, selectedBase, logout } = auth || {}

  const handleLogout = () => {
    logout?.()
    router.push('/login')
  }

  const canAccessAdmin =
    user?.is_super_admin ||
    selectedBase?.cargo === 'super_admin' ||
    selectedBase?.cargo === 'admin'

  const handleSectionClick = (e, sectionId) => {
    if (router.pathname === '/') {
      const target = document.getElementById(sectionId)
      if (target) {
        e.preventDefault()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  if (variant === 'landing') {
    return (
      <header className={styles.landingHeaderWrap}>
        <div className={styles.landingPill}>
          <BrandLogo isLanding />

          <div className={styles.landingRight}>
            <nav className={styles.landingNav}>
              <Link
                href="/#sobre"
                onClick={(e) => handleSectionClick(e, 'sobre')}
                className={styles.landingNavLink}
              >
                Sobre nós
              </Link>
              <Link
                href="/#hubliterary"
                onClick={(e) => handleSectionClick(e, 'hubliterary')}
                className={styles.landingNavLink}
              >
                HubLiterary
              </Link>
              <Link
                href="/#criadores"
                onClick={(e) => handleSectionClick(e, 'criadores')}
                className={styles.landingNavLink}
              >
                Criadores
              </Link>
            </nav>

            <div className={styles.actions}>
              {user ? (
                <>
                  <Link href="/selecionar-base" className={styles.landingBasePill} title="Trocar de base">
                    <Building2 size={14} />
                    <span>{selectedBase ? selectedBase.nome_base : 'Selecionar base'}</span>
                    {selectedBase?.cargo && (
                      <span className={styles.roleTag}>{selectedBase.cargo}</span>
                    )}
                  </Link>
                  <button type="button" onClick={handleLogout} className={styles.landingLogoutBtn}>
                    <LogOut size={15} />
                    Sair
                  </button>
                </>
              ) : (
                <Link href="/login" className={styles.landingCta}>
                  Entrar
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.headerInner}>
          <BrandLogo isLanding={false} />

          <nav className={styles.nav}>
            <Link
              href="/explorar"
              className={`${styles.navLink} ${router.pathname === '/explorar' ? styles.navLinkActive : ''}`}
            >
              <Compass size={15} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
              Explorar
            </Link>
            <Link
              href="/estudio"
              className={`${styles.navLink} ${router.pathname === '/estudio' ? styles.navLinkActive : ''}`}
            >
              <Feather size={15} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
              Estúdio
            </Link>
            {canAccessAdmin && (
              <Link
                href="/admin"
                className={`${styles.navLink} ${router.pathname === '/admin' ? styles.navLinkActive : ''}`}
              >
                <Shield size={15} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                Painel de Admin
              </Link>
            )}
          </nav>

          <div className={styles.actions}>
            {user ? (
              <>
                <Link href="/selecionar-base" className={styles.basePill} title="Trocar de base">
                  <Building2 size={14} />
                  <span>{selectedBase ? selectedBase.nome_base : 'Selecionar base'}</span>
                  {selectedBase?.cargo && (
                    <span className={styles.roleTag}>{selectedBase.cargo}</span>
                  )}
                </Link>
                <button type="button" onClick={handleLogout} className={styles.btnSecondary}>
                  <LogOut size={15} />
                  Sair
                </button>
              </>
            ) : (
              <Link href="/login" className={styles.btnPrimary}>
                Entrar
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
