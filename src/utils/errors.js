import { tr } from '@/utils/tr'
// Turns an axios error from the Laravel API into readable text.
export const apiMessage = (error, fallback = tr('Something went wrong. Please try again.', 'មានបញ្ហា។ សូមព្យាយាមម្តងទៀត។')) => {
  if (!error?.response) return tr('Cannot reach the server. Check that the backend is running (php artisan serve).', 'មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេបានទេ។ សូមពិនិត្យថា backend កំពុងដំណើរការ (php artisan serve)។')
  const data = error.response.data || {}
  const fields = Object.values(data.errors || {}).flat()
  if (error.response.status === 429) return tr('Too many attempts. Please wait a minute and try again.', 'ព្យាយាមច្រើនដងពេក។ សូមរង់ចាំមួយនាទី រួចសាកម្តងទៀត។')
  return fields.length ? fields.join(' ') : data.message || fallback
}

// { field: 'first message' } from a 422 response, for showing next to inputs.
export const fieldErrors = (error) => Object.fromEntries(
  Object.entries(error?.response?.data?.errors || {}).map(([key, list]) => [key, Array.isArray(list) ? list[0] : String(list)])
)
