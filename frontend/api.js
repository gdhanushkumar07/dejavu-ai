export async function post(route, payload) {
  const response = await fetch('/api/' + route, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(response.status === 422 ? 'Check the deal fields and try again.' : 'The service is unavailable. Please try again.')
  return response.json()
}
