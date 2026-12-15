import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Clock, Image as ImageIcon, MessageSquare, Plus, Search, Send, Smile, UserCheck, Users, X } from 'lucide-react'
import styles from '../styles/hub.module.css'

function getInitials(name) {
  return (
    String(name || 'U')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'U'
  )
}

export default function ComunidadeChat({ user, followingPeople = [] }) {
  const [chats, setChats] = useState([]) // Sem conversas iniciais
  const [invites, setInvites] = useState([]) // Convites pendentes de aceitação
  const [activeChatId, setActiveChatId] = useState(null)
  const [chatSearch, setChatSearch] = useState('')
  const [chatFilter, setChatFilter] = useState('direto') // 'direto' | 'grupos' | 'convites'
  const [messageDraft, setMessageDraft] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)

  // Modais de criação
  const [createMode, setCreateMode] = useState(null) // 'direto' | 'grupo' | null
  const [groupName, setGroupName] = useState('')
  const [selectedMembers, setSelectedMembers] = useState([])
  const [inviteFeedback, setInviteFeedback] = useState('')

  const messagesEndRef = useRef(null)

  const chatsKey = `hub_user_chats_${user?.id || 'guest'}`
  const invitesKey = `hub_user_chat_invites_${user?.id || 'guest'}`
  const followersKey = `hub_followers_${user?.id || 'guest'}`

  const [myFollowers, setMyFollowers] = useState([])

  useEffect(() => {
    try {
      const cRaw = localStorage.getItem(chatsKey)
      if (cRaw) {
        const parsed = JSON.parse(cRaw)
        if (Array.isArray(parsed)) setChats(parsed)
      } else {
        setChats([])
      }
      const iRaw = localStorage.getItem(invitesKey)
      if (iRaw) {
        const parsedInv = JSON.parse(iRaw)
        if (Array.isArray(parsedInv)) setInvites(parsedInv)
      } else {
        setInvites([])
      }
      const fRaw = localStorage.getItem(followersKey)
      if (fRaw) {
        const parsedFol = JSON.parse(fRaw)
        if (Array.isArray(parsedFol)) setMyFollowers(parsedFol)
      }
    } catch (_) {}
  }, [chatsKey, invitesKey, followersKey])

  const saveChats = (next) => {
    setChats(next)
    try {
      localStorage.setItem(chatsKey, JSON.stringify(next))
    } catch (_) {}
  }

  const saveInvites = (next) => {
    setInvites(next)
    try {
      localStorage.setItem(invitesKey, JSON.stringify(next))
    } catch (_) {}
  }

  // Verifica se existe seguimento mútuo (você segue a pessoa E ela segue você)
  const isMutualFollow = (personName) => {
    const norm = String(personName || '').toLowerCase().trim()
    if (!norm) return false
    const iFollow = followingPeople.some((f) => (f.nome || '').toLowerCase().trim() === norm)
    const followsMe = myFollowers.some((f) => (f.nome || f).toString().toLowerCase().trim() === norm)
    return iFollow && followsMe
  }

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  )

  const filteredChats = useMemo(() => {
    const q = chatSearch.trim().toLowerCase()
    return chats.filter((c) => {
      if (chatFilter === 'grupos' && c.tipo !== 'grupo') return false
      if (chatFilter === 'direto' && c.tipo === 'grupo') return false
      if (!q) return true
      return (
        c.nome.toLowerCase().includes(q) ||
        (c.papel || '').toLowerCase().includes(q) ||
        (c.mensagens || []).some((m) => (m.texto || '').toLowerCase().includes(q))
      )
    })
  }, [chats, chatSearch, chatFilter])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeChat?.id, activeChat?.mensagens?.length])

  const handleSendMessage = (e, imageDataUrl = '') => {
    if (e) e.preventDefault()
    if (!activeChat) return
    const trimmed = messageDraft.trim()
    if (!trimmed && !imageDataUrl) return

    const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    const newMsg = {
      id: Date.now(),
      autor: user?.nome || 'Você',
      papel: user?.tipo_perfil || 'Leitora',
      deMim: true,
      texto: trimmed,
      imagem: imageDataUrl || '',
      hora: nowTime,
    }

    const next = chats.map((c) =>
      c.id === activeChat.id ? { ...c, naoLidas: 0, mensagens: [...(c.mensagens || []), newMsg] } : c
    )
    saveChats(next)
    setMessageDraft('')
    setShowEmojiPicker(false)
  }

  const sendDirectInvite = (person) => {
    if (!isMutualFollow(person.nome)) {
      setInviteFeedback(`Você e ${person.nome} precisam se seguir mutuamente para iniciar uma conversa.`)
      return
    }
    const alreadyChat = chats.some((c) => c.tipo === 'direto' && c.nome.toLowerCase() === person.nome.toLowerCase())
    if (alreadyChat) {
      setInviteFeedback(`Você já possui uma conversa ativa com ${person.nome}.`)
      return
    }
    const alreadyInvited = invites.some((inv) => inv.tipo === 'direto' && inv.alvoNome.toLowerCase() === person.nome.toLowerCase())
    if (alreadyInvited) {
      setInviteFeedback(`Convite para ${person.nome} já foi enviado e aguarda aceitação.`)
      return
    }

    const newInv = {
      id: Date.now(),
      tipo: 'direto',
      alvoNome: person.nome,
      papel: person.extra || 'Leitora',
      status: 'aguardando_aceitacao',
      criadoEm: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }
    saveInvites([newInv, ...invites])
    setCreateMode(null)
    setChatFilter('convites')
  }

  const handleCreateGroup = (e) => {
    e.preventDefault()
    if (!groupName.trim() || selectedMembers.length === 0) return
    const invalid = selectedMembers.some((name) => !isMutualFollow(name))
    if (invalid) {
      setInviteFeedback('Todos os participantes precisam seguir você e serem seguidos por você.')
      return
    }
    const newInv = {
      id: Date.now(),
      tipo: 'grupo',
      alvoNome: groupName.trim(),
      participantes: selectedMembers,
      status: 'aguardando_aceitacao',
      criadoEm: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }
    saveInvites([newInv, ...invites])
    setGroupName('')
    setSelectedMembers([])
    setCreateMode(null)
    setChatFilter('convites')
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'stretch',
        height: 'calc(100vh - 120px)',
        minHeight: 620,
      }}
    >
      {/* Quadrado da Esquerda: Conversa ativa ou estado vazio */}
      <section
        className={styles.feedPostCard}
        style={{
          flex: '999 1 480px',
          minWidth: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          height: '100%',
        }}
      >
        {!activeChat ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 28,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'rgba(158, 75, 40, 0.14)',
                border: '1px solid rgba(198, 125, 83, 0.35)',
                color: '#C67D53',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <MessageSquare size={26} />
            </div>
            <h2 className={styles.cardTitle} style={{ margin: '0 0 6px' }}>Nenhuma conversa aberta</h2>
            <p className={styles.cardText} style={{ maxWidth: 420, margin: '0 0 18px', fontSize: '0.88rem', lineHeight: 1.5 }}>
              Inicie uma conversa individual ou crie um grupo no painel ao lado. Só é possível conversar com pessoas que seguem você, que você também segue e que aceitem o convite.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setInviteFeedback('')
                  setCreateMode('direto')
                }}
                className={styles.btnPrimary}
              >
                <Plus size={15} /> Criar conversa
              </button>
              <button
                type="button"
                onClick={() => {
                  setInviteFeedback('')
                  setGroupName('')
                  setSelectedMembers([])
                  setCreateMode('grupo')
                }}
                className={styles.btnSecondary}
              >
                <Users size={15} /> Criar grupo
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid rgba(120, 96, 70, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                background: 'rgba(158, 75, 40, 0.06)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: activeChat.cor || '#9E4B28',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    flexShrink: 0,
                  }}
                >
                  {activeChat.tipo === 'grupo' ? <Users size={18} /> : getInitials(activeChat.nome)}
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '1rem' }}>{activeChat.nome}</strong>
                  <span className={styles.cardText} style={{ fontSize: '0.76rem' }}>
                    {activeChat.papel || 'Conversa privada'}
                  </span>
                </div>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: 18,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                background: 'rgba(14, 10, 7, 0.35)',
              }}
            >
              {(activeChat.mensagens || []).length === 0 ? (
                <p className={styles.cardText} style={{ textAlign: 'center', margin: 'auto' }}>
                  Conversa aceita! Envie a primeira mensagem abaixo.
                </p>
              ) : (
                (activeChat.mensagens || []).map((m) => {
                  const mine = Boolean(m.deMim) || (user?.nome && m.autor === user.nome)
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: mine ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        padding: '10px 14px',
                        borderRadius: mine ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                        background: mine ? 'rgba(158, 75, 40, 0.28)' : 'rgba(120, 96, 70, 0.16)',
                        border: mine ? '1px solid rgba(198, 125, 83, 0.4)' : '1px solid rgba(120, 96, 70, 0.24)',
                      }}
                    >
                      {!mine && (
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#C67D53', marginBottom: 4 }}>
                          {m.autor}
                        </div>
                      )}
                      {m.imagem && (
                        <img
                          src={m.imagem}
                          alt="Imagem enviada"
                          style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 10, marginBottom: m.texto ? 6 : 0, display: 'block' }}
                        />
                      )}
                      {m.texto && (
                        <div style={{ fontSize: '0.9rem', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
                          {m.texto}
                        </div>
                      )}
                      <div style={{ fontSize: '0.68rem', opacity: 0.65, textAlign: 'right', marginTop: 4 }}>
                        {m.hora} {mine ? '✓✓' : ''}
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(e) => handleSendMessage(e)}
              style={{
                padding: '12px 16px',
                borderTop: '1px solid rgba(120, 96, 70, 0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={() => setShowEmojiPicker((p) => !p)}
                className={styles.btnSecondary}
                style={{ padding: '8px', borderRadius: 10 }}
                title="Emojis"
              >
                <Smile size={17} />
              </button>

              {showEmojiPicker && (
                <div
                  className={styles.card}
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    left: 16,
                    marginBottom: 8,
                    padding: 8,
                    display: 'flex',
                    gap: 6,
                    zIndex: 30,
                  }}
                >
                  {['📖', '✨', '❤️', '😭', '🔥', '☕', '👏'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setMessageDraft((prev) => `${prev}${em}`)}
                      style={{ background: 'none', border: 'none', fontSize: '1.15rem', cursor: 'pointer', padding: 4 }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <label className={styles.btnSecondary} style={{ padding: '8px', borderRadius: 10, cursor: 'pointer' }} title="Enviar imagem">
                <ImageIcon size={17} />
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const reader = new FileReader()
                    reader.onload = () => {
                      handleSendMessage(null, String(reader.result || ''))
                    }
                    reader.readAsDataURL(file)
                    e.target.value = ''
                  }}
                />
              </label>

              <input
                className={styles.input}
                style={{ flex: 1 }}
                placeholder="Digite sua mensagem..."
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
              />
              <button type="submit" className={styles.btnPrimary} style={{ padding: '9px 16px' }}>
                <Send size={15} /> Enviar
              </button>
            </form>
          </>
        )}
      </section>

      {/* Ponta Direita: Lista de conversas, grupos e botões de criação */}
      <aside
        className={styles.feedPostCard}
        style={{
          flex: '1 1 280px',
          maxWidth: 340,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          height: '100%',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '1.02rem' }}>
            {chatFilter === 'grupos' ? 'Grupos' : chatFilter === 'convites' ? 'Convites' : 'Conversas'}
          </strong>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              onClick={() => setChatFilter('direto')}
              className={chatFilter === 'direto' ? styles.btnPrimary : styles.btnSecondary}
              style={{ padding: '4px 9px', fontSize: '0.72rem' }}
            >
              Conversas
            </button>
            <button
              type="button"
              onClick={() => setChatFilter('grupos')}
              className={chatFilter === 'grupos' ? styles.btnPrimary : styles.btnSecondary}
              style={{ padding: '4px 9px', fontSize: '0.72rem' }}
            >
              Grupos
            </button>
            <button
              type="button"
              onClick={() => setChatFilter('convites')}
              className={chatFilter === 'convites' ? styles.btnPrimary : styles.btnSecondary}
              style={{ padding: '4px 9px', fontSize: '0.72rem' }}
            >
              Convites ({invites.length})
            </button>
          </div>
        </div>

        {/* Botão contextual da aba: Criar conversa (em Conversas) ou Criar grupo (em Grupos) */}
        {chatFilter === 'direto' && (
          <button
            type="button"
            onClick={() => {
              setInviteFeedback('')
              setCreateMode('direto')
            }}
            className={styles.btnPrimary}
            style={{ width: '100%', padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }}
          >
            <Plus size={14} /> Criar conversa
          </button>
        )}
        {chatFilter === 'grupos' && (
          <button
            type="button"
            onClick={() => {
              setInviteFeedback('')
              setGroupName('')
              setSelectedMembers([])
              setCreateMode('grupo')
            }}
            className={styles.btnPrimary}
            style={{ width: '100%', padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }}
          >
            <Users size={14} /> Criar grupo
          </button>
        )}

        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#8A7E72' }} />
          <input
            className={styles.input}
            style={{ paddingLeft: 32, fontSize: '0.82rem' }}
            placeholder={chatFilter === 'grupos' ? 'Buscar grupo...' : 'Buscar conversa...'}
            value={chatSearch}
            onChange={(e) => setChatSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', flex: 1 }}>
          {chatFilter === 'convites' ? (
            invites.length === 0 ? (
              <p className={styles.cardText} style={{ fontSize: '0.82rem', textAlign: 'center', marginTop: 18 }}>
                Nenhum convite pendente.
              </p>
            ) : (
              invites.map((inv) => (
                <div
                  key={inv.id}
                  style={{
                    padding: 10,
                    borderRadius: 12,
                    border: '1px solid rgba(120, 96, 70, 0.22)',
                    background: 'rgba(120, 96, 70, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.86rem' }}>{inv.alvoNome}</strong>
                    <span className={styles.roleTag} style={{ fontSize: '0.66rem' }}>
                      {inv.tipo === 'grupo' ? 'Grupo' : 'Individual'}
                    </span>
                  </div>
                  <span className={styles.cardText} style={{ fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#C67D53' }}>
                    <Clock size={12} /> Aguardando aceitação da pessoa ({inv.criadoEm})
                  </span>
                </div>
              ))
            )
          ) : filteredChats.length === 0 ? (
            <p className={styles.cardText} style={{ fontSize: '0.82rem', textAlign: 'center', marginTop: 18 }}>
              {chatFilter === 'grupos' ? 'Nenhum grupo ativo ainda.' : 'Nenhuma conversa ativa ainda.'}
            </p>
          ) : (
            filteredChats.map((c) => {
              const selected = c.id === activeChat?.id
              const lastMsg = (c.mensagens || [])[(c.mensagens || []).length - 1]
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveChatId(c.id)
                    if (c.naoLidas > 0) {
                      const next = chats.map((item) => (item.id === c.id ? { ...item, naoLidas: 0 } : item))
                      saveChats(next)
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 10px',
                    borderRadius: 12,
                    border: selected ? `1px solid ${c.cor}` : '1px solid rgba(120, 96, 70, 0.16)',
                    background: selected ? `${c.cor}22` : 'rgba(120, 96, 70, 0.04)',
                    color: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: c.cor || '#9E4B28',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      flexShrink: 0,
                    }}
                  >
                    {c.tipo === 'grupo' ? <Users size={16} /> : getInitials(c.nome)}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.nome}
                      </strong>
                      <span className={styles.cardText} style={{ fontSize: '0.7rem', flexShrink: 0 }}>
                        {lastMsg?.hora || ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <span
                        className={styles.cardText}
                        style={{ fontSize: '0.76rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      >
                        {lastMsg?.texto || 'Sem mensagens ainda'}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </aside>

      {/* Modal: Criar Conversa Individual ou Grupo (apenas seguimento mútuo + aceitação) */}
      {createMode && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 9, 6, 0.74)',
            backdropFilter: 'blur(4px)',
            zIndex: 1350,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setCreateMode(null)}
        >
          <div
            className={styles.card}
            style={{ width: '100%', maxWidth: 460, padding: 22, borderRadius: 16, background: 'var(--bg-elevated, #1d1612)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className={styles.cardTitle} style={{ margin: 0 }}>
                {createMode === 'grupo' ? 'Criar grupo literário' : 'Criar conversa individual'}
              </h3>
              <button type="button" onClick={() => setCreateMode(null)} className={styles.btnSecondary} style={{ padding: '4px 8px' }}>
                <X size={15} />
              </button>
            </div>
            <p className={styles.cardText} style={{ fontSize: '0.82rem', marginBottom: 14, lineHeight: 1.45 }}>
              Regra de privacidade: você só pode convidar quem <strong>segue você</strong>, quem <strong>você segue</strong> e após a pessoa <strong>aceitar o convite</strong>.
            </p>

            {inviteFeedback && (
              <div style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(239, 68, 68, 0.14)', color: '#ef4444', fontSize: '0.8rem', marginBottom: 12 }}>
                {inviteFeedback}
              </div>
            )}

            {createMode === 'grupo' && (
              <div style={{ marginBottom: 12 }}>
                <label className={styles.label}>Nome do grupo *</label>
                <input
                  className={styles.input}
                  placeholder="Ex: Clube de Fantasia..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
              {followingPeople.length === 0 ? (
                <p className={styles.cardText} style={{ fontSize: '0.82rem' }}>
                  Você ainda não segue nenhuma pessoa. Siga autoras ou leitoras e aguarde o seguimento mútuo.
                </p>
              ) : (
                followingPeople.map((person) => {
                  const mutual = isMutualFollow(person.nome)
                  const selected = selectedMembers.includes(person.nome)
                  return (
                    <div
                      key={person.key || person.nome}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: '1px solid rgba(120, 96, 70, 0.22)',
                        opacity: mutual ? 1 : 0.6,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.86rem' }}>{person.nome}</strong>
                        <span className={styles.cardText} style={{ fontSize: '0.72rem' }}>
                          {mutual ? '✓ Seguimento mútuo' : 'Não segue você de volta'}
                        </span>
                      </div>

                      {createMode === 'direto' ? (
                        <button
                          type="button"
                          disabled={!mutual}
                          onClick={() => sendDirectInvite(person)}
                          className={mutual ? styles.btnPrimary : styles.btnSecondary}
                          style={{ padding: '5px 10px', fontSize: '0.76rem', cursor: mutual ? 'pointer' : 'not-allowed' }}
                        >
                          <UserCheck size={13} /> Convidar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!mutual}
                          onClick={() =>
                            setSelectedMembers((prev) =>
                              selected ? prev.filter((x) => x !== person.nome) : [...prev, person.nome]
                            )
                          }
                          className={selected ? styles.btnPrimary : styles.btnSecondary}
                          style={{ padding: '5px 10px', fontSize: '0.76rem', cursor: mutual ? 'pointer' : 'not-allowed' }}
                        >
                          {selected ? <><Check size={13} /> Selecionada</> : 'Selecionar'}
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </div>

            {createMode === 'grupo' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
                <button type="button" onClick={() => setCreateMode(null)} className={styles.btnSecondary}>
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!groupName.trim() || selectedMembers.length === 0}
                  onClick={handleCreateGroup}
                  className={styles.btnPrimary}
                >
                  Enviar convites e criar grupo
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
