// Turns an axios error from the Laravel API into readable text.
export const apiMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error?.response) return 'Cannot reach the server. Check that the backend is running (php artisan serve).'
  const data = error.response.data || {}
  const fields = Object.values(data.errors || {}).flat()
  if (error.response.status === 429) return 'Too many attempts. Please wait a minute and try again.'
  return fields.length ? fields.join(' ') : data.message || fallback
}

// { field: 'first message' } from a 422 response, for showing next to inputs.
export const fieldErrors = (error) => Object.fromEntries(
  Object.entries(error?.response?.data?.errors || {}).map(([key, list]) => [key, Array.isArray(list) ? list[0] : String(list)])
)
