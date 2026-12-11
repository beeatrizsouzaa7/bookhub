import Link from 'next/link'
import { useRouter } from 'next/router'
import { BookOpen, LogOut, Shield, Feather, Compass, Building2 } from 'lucide-react'
import styles from '../../styles/hub.module.css'

export default function HubHeader({ auth }) {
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

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand}>
            <BookOpen size={22} />
            <span>HubLiterary</span>
            <span className={styles.brandBadge}>Editorial</span>
          </Link>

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

