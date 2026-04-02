import { useState, useRef, useCallback } from 'react'
import { streamChat, type ChatMessage, type SSEEvent } from '../api/client'

export interface ToolCall {
  id: string
  tool: string
  done: boolean
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  toolCalls?: ToolCall[]
  isStreaming?: boolean
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return
    setError(null)

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text }
    const assistantMsgId = (Date.now() + 1).toString()
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      toolCalls: [],
      isStreaming: true,
    }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setIsLoading(true)

    // Build history for the API (exclude the new assistant placeholder)
    const history: ChatMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    abortRef.current = new AbortController()

    try {
      await streamChat(
        text,
        history,
        (event: SSEEvent) => {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantMsgId) return m
              if (event.type === 'text') {
                return { ...m, content: m.content + (event.content ?? '') }
              }
              if (event.type === 'tool_call') {
                return {
                  ...m,
                  toolCalls: [...(m.toolCalls ?? []), { id: event.id!, tool: event.tool!, done: false }],
                }
              }
              if (event.type === 'tool_result') {
                return {
                  ...m,
                  toolCalls: (m.toolCalls ?? []).map((tc) =>
                    tc.id === event.id ? { ...tc, done: true } : tc,
                  ),
                }
              }
              if (event.type === 'done') {
                return { ...m, isStreaming: false }
              }
              if (event.type === 'error') {
                return { ...m, content: `Error: ${event.content}`, isStreaming: false }
              }
              return m
            }),
          )
        },
        abortRef.current.signal,
      )
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError((e as Error).message)
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, isStreaming: false, content: 'Failed to get response.' } : m,
          ),
        )
      }
    } finally {
      setIsLoading(false)
    }
  }, [messages, isLoading])

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
    setIsLoading(false)
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
    )
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return { messages, isLoading, error, sendMessage, stopStreaming, clearMessages }
}
