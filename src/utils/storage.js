export const setItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Error saving to localStorage', e)
  }
}

export const getItem = (key) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch (e) {
    console.error('Error reading from localStorage', e)
    return null
  }
}

export const removeItem = (key) => {
  try {
    localStorage.removeItem(key)
  } catch (e) {
    console.error('Error removing from localStorage', e)
  }
}

export const clear = () => {
  try {
    localStorage.clear()
  } catch (e) {
    console.error('Error clearing localStorage', e)
  }
}
