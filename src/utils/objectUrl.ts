const apiURL = (import.meta.env.VITE_API_URL as string) || ''

function isInlineOrBlobUrl(url: string): boolean {
  return url.startsWith('blob:') || url.startsWith('data:')
}

export async function resolveObjectUrl(url: string): Promise<string | null> {
  if (url == null || url.trim() === '') return null

  let trimmed = url.trim()
  if (isInlineOrBlobUrl(trimmed)) return trimmed

  if (trimmed.startsWith('/') && apiURL) {
    trimmed = `${apiURL.replace(/\/+$/, '')}${trimmed}`
  }

  try {
    const response = await fetch(trimmed)
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`)
    }
    const blob = await response.blob()
    return URL.createObjectURL(blob)
  } catch {
    return trimmed
  }
}
