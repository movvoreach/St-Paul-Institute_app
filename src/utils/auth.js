import { getItem, setItem, removeItem } from './storage'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

export const getToken = () => getItem(TOKEN_KEY)
export const setToken = (token) => setItem(TOKEN_KEY, token)
export const removeToken = () => removeItem(TOKEN_KEY)

export const getUser = () => getItem(USER_KEY)
export const setUser = (user) => setItem(USER_KEY, user)
export const removeUser = () => removeItem(USER_KEY)
