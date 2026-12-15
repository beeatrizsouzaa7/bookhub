import { useEffect, useState, useRef } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import axios from 'axios'
import { Check, X, FileText, Download, AlertCircle, CheckCircle2 } from 'lucide-react'
import HubHeader from '../components/menu/HubHeader'
import LandingBackdrop from '../components/LandingBackdrop'
import styles from '../styles/landing.module.css'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function RevisarEscritoraPage({ auth }) {
  const router = useRouter()
  const { token, decision: initialDecision } = router.query
  const autoAppliedRef = useRef(false)

  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [resultMsg, setResultMsg] = useState('')
  const [finalDecision, setFinalDecision] = useState(null)

  useEffect(() => {
    if (!router.isReady || !token) return

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await axios.get('/auth/writer-verification/details', {
          params: { token },
        })
        setDetails(data)
      } catch (err) {
        setError(err.response?.data?.error || 'Não foi possível carregar a solicitação.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [router.isReady, token])

  const handleDecision = async (decision) => {
    if (!token || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const { data } = await axios.post('/auth/writer-verification/decide', {
        token,
        decision,
        motivo,
      })
      setFinalDecision(decision)
      setResultMsg(data.message)
      if (data.emailSent === false) {
        setError(data.message)
      }
      setDetails((prev) => (prev ? { ...prev, ativo: data.ativo } : prev))
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao registrar decisão.')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (
      details &&
      !autoAppliedRef.current &&
      (initialDecision === 'approve' || initialDecision === 'reject')
    ) {
      autoAppliedRef.current = true
      handleDecision(initialDecision)
    }
  }, [details, initialDecision])

  const fileUrl = token
    ? `${API_BASE_URL}/auth/writer-verification/file?token=${encodeURIComponent(String(token))}`
    : ''

  return (
    <LandingBackdrop>
      <Head>
        <title>Revisar Escritora — HubLiterary</title>
      </Head>

      <HubHeader auth={auth} variant="landing" />

      <div className={styles.authWrapper}>
        <div className={`${styles.authCard} ${styles.reviewModalCard}`}>
          <div className={styles.reviewHeader}>
            <div>
              <span className={styles.reviewBadge}>Verificação Editorial</span>
              <h1 className={styles.authTitle} style={{ marginTop: 8 }}>
                {details ? `${details.pseudonimo || details.nome} (${details.username})` : 'Avaliar obra'}
              </h1>
              {details && (
                <p className={styles.authSubtitle} style={{ marginBottom: 0 }}>
                  {details.email} • {details.tipo_escrita || 'Obra'} • {details.genero_escreve || 'Geral'}
                </p>
              )}
            </div>
          </div>

          {loading && <p className={styles.authSubtitle}>Carregando obra enviada...</p>}
          {error && (
            <div className={styles.authAlertError} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {resultMsg && (
            <div
              className={
                finalDecision === 'approve' ? styles.authAlertSuccess : styles.authAlertError
              }
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              {finalDecision === 'approve' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span>{resultMsg}</span>
            </div>
          )}

          {details && (
            <>
              <div className={styles.reviewViewerBox}>
                <div className={styles.reviewViewerBar}>
                  <span className={styles.reviewFileMeta}>
                    <FileText size={15} />
                    {details.fileName || 'Arquivo enviado'}
                  </span>
                  {fileUrl && (
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.writerUploadBtn}
                      style={{ textDecoration: 'none' }}
                    >
                      <Download size={14} />
                      Abrir em nova aba
                    </a>
                  )}
                </div>

                {details.isPdf ? (
                  <iframe
                    src={fileUrl}
                    title={details.fileName || 'Obra enviada'}
                    className={styles.reviewPdfFrame}
                  />
                ) : details.isText && details.textContent !== null ? (
                  <pre className={styles.reviewTextReader}>{details.textContent}</pre>
                ) : (
                  <div className={styles.reviewFallbackBox}>
                    <p className={styles.authSubtitle} style={{ margin: 0 }}>
                      Pré-visualização direta disponível para PDF, TXT e MD. Use o botão acima para baixar e abrir o arquivo ({details.fileExt?.toUpperCase()}).
                    </p>
                  </div>
                )}
              </div>

              {finalDecision || details.ativo ? (
                <div className={styles.reviewDoneBox}>
                  <span
                    className={
                      finalDecision === 'reject'
                        ? styles.reviewStatusRejected
                        : styles.reviewStatusApproved
                    }
                  >
                    {finalDecision === 'reject' ? (
                      <>
                        <X size={16} /> Solicitação rejeitada
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} /> Autora aprovada
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className={styles.reviewActionsWrap}>
                  <input
                    className={styles.authInput}
                    placeholder="Observação opcional para enviar no e-mail da autora..."
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    maxLength={300}
                  />

                  <div className={styles.reviewBtnRow}>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDecision('approve')}
                      className={styles.reviewApproveBtn}
                    >
                      <Check size={17} />
                      {submitting ? 'Processando...' : 'Aceitar autora'}
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDecision('reject')}
                      className={styles.reviewRejectBtn}
                    >
                      <X size={17} />
                      {submitting ? 'Processando...' : 'Rejeitar autora'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </LandingBackdrop>
  )
}

