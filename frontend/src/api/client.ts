const BASE = '/api'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface SSEEvent {
  type: 'text' | 'tool_call' | 'tool_result' | 'error' | 'done'
  content?: string
  tool?: string
  id?: string
}

export interface DeptStats {
  [key: string]: number | string
}

export interface Stats {
  crm: DeptStats
  oms: DeptStats
  pms: DeptStats
  finance: DeptStats
  hms: DeptStats
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${BASE}/stats`)
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${BASE}/health`)
  return res.json()
}

export function streamChat(
  message: string,
  history: ChatMessage[],
  onEvent: (event: SSEEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  return fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
    signal,
  }).then(async (res) => {
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Chat request failed: ${text}`)
    }
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event: SSEEvent = JSON.parse(line.slice(6))
            onEvent(event)
          } catch {
            // ignore malformed events
          }
        }
      }
    }
  })
}
