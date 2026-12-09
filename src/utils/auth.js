// The session lives in localStorage when "Remember me" is ticked (survives a
// browser restart) and in sessionStorage otherwise (gone when the browser closes).
const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

const hasSessionToken = () => {
  try { return !!sessionStorage.getItem(TOKEN_KEY) } catch { return false }
}

let persistent = !hasSessionToken()

export const setRemember = (remember) => { persistent = !!remember }

const read = (key) => {
  try {
    const value = sessionStorage.getItem(key) ?? localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

const write = (key, value) => {
  try {
    const [target, other] = persistent ? [localStorage, sessionStorage] : [sessionStorage, localStorage]
    other.removeItem(key)
    target.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Error saving session', e)
  }
}

const drop = (key) => {
  try {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  } catch { /* storage unavailable */ }
}

export const getToken = () => read(TOKEN_KEY)
export const setToken = (token) => write(TOKEN_KEY, token)
export const removeToken = () => drop(TOKEN_KEY)

export const getUser = () => read(USER_KEY)
export const setUser = (user) => write(USER_KEY, user)
export const removeUser = () => drop(USER_KEY)
