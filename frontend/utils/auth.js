import { useEffect, useState, useCallback } from 'react'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [bases, setBases] = useState([])
  const [selectedBase, setSelectedBase] = useState(null)
  const [loading, setLoading] = useState(true)

  const syncUserData = useCallback(() => {
    if (typeof window === 'undefined') return

    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('userData')
    const userBases = localStorage.getItem('userBases')
    const rawSelectedBase = localStorage.getItem('selectedBase')

    if (token && userData) {
      try {
        setUser(JSON.parse(userData))
        setBases(userBases ? JSON.parse(userBases) : [])
        setSelectedBase(rawSelectedBase ? JSON.parse(rawSelectedBase) : null)
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('userData')
        localStorage.removeItem('userBases')
        localStorage.removeItem('selectedBase')
        setUser(null)
        setBases([])
        setSelectedBase(null)
      }
    } else {
      setUser(null)
      setBases([])
      setSelectedBase(null)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    syncUserData()
    window.addEventListener('storage', syncUserData)
    return () => window.removeEventListener('storage', syncUserData)
  }, [syncUserData])

  const saveSession = useCallback(({ token, user: nextUser, bases: nextBases }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('userData', JSON.stringify(nextUser))
    localStorage.setItem('userBases', JSON.stringify(nextBases || []))
    setUser(nextUser)
    setBases(nextBases || [])

    if (nextBases && nextBases.length === 1) {
      localStorage.setItem('selectedBase', JSON.stringify(nextBases[0]))
      setSelectedBase(nextBases[0])
    } else {
      localStorage.removeItem('selectedBase')
      setSelectedBase(null)
    }
  }, [])

  const selectBase = useCallback((base) => {
    localStorage.setItem('selectedBase', JSON.stringify(base))
    setSelectedBase(base)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userData')
    localStorage.removeItem('userBases')
    localStorage.removeItem('selectedBase')
    setUser(null)
    setBases([])
    setSelectedBase(null)
  }, [])

  return {
    user,
    bases,
    selectedBase,
    loading,
    saveSession,
    selectBase,
    logout,
    syncUserData,
  }
}
