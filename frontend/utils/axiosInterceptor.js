import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

let initialized = false

const setupAxiosInterceptors = () => {
  axios.defaults.baseURL = API_BASE_URL
  if (initialized) return
  initialized = true

  axios.interceptors.request.use(
    (config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token')
        const rawBase = localStorage.getItem('selectedBase')

        if (token) {
          config.headers = {
            ...config.headers,
            Authorization: `Bearer ${token}`,
          }
        }

        if (rawBase) {
          try {
            const base = JSON.parse(rawBase)
            if (base?.id_empresa) {
              config.headers = {
                ...config.headers,
                'x-empresa-id': String(base.id_empresa),
              }
            }
          } catch {
            // Ignora JSON inválido no localStorage
          }
        }
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (
        error.response &&
        error.response.status === 401 &&
        typeof window !== 'undefined'
      ) {
        localStorage.removeItem('token')
        localStorage.removeItem('userData')
        localStorage.removeItem('userBases')
        localStorage.removeItem('selectedBase')
      }
      return Promise.reject(error)
    }
  )
}

export default setupAxiosInterceptors
