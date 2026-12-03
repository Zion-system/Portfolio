// Types VercelRequest / VercelResponse déclarés localement.
// @vercel/node a été retiré (0 vulnérabilité) : ces interfaces couvrent
// le sous-ensemble utilisé par les Functions du portfolio. Aucun type du
// package vercel n'est requis — les Functions restent portables.
export interface VercelRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
  query?: Record<string, string | string[]>
  body?: unknown
  socket?: { remoteAddress?: string }
}

export interface VercelResponse {
  status: (code: number) => VercelResponse
  json: (body: unknown) => void
  setHeader: (name: string, value: string) => void
  end: () => void
}
