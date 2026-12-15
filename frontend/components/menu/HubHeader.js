import Link from 'next/link'
import { useRouter } from 'next/router'
import { LogOut, Shield, Feather, Compass, Building2, ArrowRight, Moon, Sun } from 'lucide-react'
import { useThemeMode } from '../../utils/theme'
import FoxIcon from '../FoxIcon'
import styles from '../../styles/hub.module.css'

function BrandLogo({ isLanding }) {
  return (
    <Link href="/" className={styles.brand}>
      <span className={styles.brandIcon} aria-hidden="true">
        <FoxIcon size={24} />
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
  const { theme, toggleTheme } = useThemeMode()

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
              <button
                type="button"
                onClick={toggleTheme}
                className={styles.themeToggleBtn}
                title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <Link href="/login" className={styles.landingCta}>
                Entrar
                <ArrowRight size={15} />
              </Link>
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
            <Link
              href="/candidaturas"
              className={`${styles.navLink} ${router.pathname === '/candidaturas' ? styles.navLinkActive : ''}`}
            >
              Candidaturas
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
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeToggleBtn}
              title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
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
