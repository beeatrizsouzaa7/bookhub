import '../styles/globals.css'
import { useAuth } from '../utils/auth'
import { useThemeMode } from '../utils/theme'
import setupAxiosInterceptors from '../utils/axiosInterceptor'
import Head from 'next/head'; // Importa o Head
import { useEffect } from 'react'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-brand',
})

export default function App({ Component, pageProps }) {
  const auth = useAuth()
  useThemeMode()

  // Configurar interceptors do axios uma vez
  useEffect(() => {
    setupAxiosInterceptors();
  }, []);

  return (
    <div className={poppins.variable}>
      <Head>
        <title>HubLiterary — Ecossistema Editorial Independente</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <Component {...pageProps} auth={auth} />
    </div>
  )
}

