import { useEffect, useState } from 'react'
import {
  fetchSupportMessages,
  listenToSupportChat,
  sendSupportMessage,
  type SupportChatUser,
  type SupportMessage,
} from '../services/supportChatApi'

export type SupportChatStatus = 'loading' | 'ready' | 'error'

const addMessage = (messages: SupportMessage[], message: SupportMessage) =>
  messages.some(item => item.id === message.id) ? messages : [...messages, message]

/** Loads the messages of the user when the chat panel is opened and keeps them live. The chat itself is created by the first message. */
export const useSupportChat = (user: SupportChatUser, apiUrl: string) => {
  const [messages, setMessages] = useState<SupportMessage[]>([])
  const [status, setStatus] = useState<SupportChatStatus>('loading')

  useEffect(() => {
    const load = () =>
      fetchSupportMessages(apiUrl, user.userId)
        .then(data => {
          setMessages(data)
          setStatus('ready')
        })
        .catch(() => setStatus('error'))

    load()

    return listenToSupportChat(apiUrl, user.userId, {
      onMessage: message => setMessages(prev => addMessage(prev, message)),
      onReconnect: load,
    })
  }, [apiUrl, user.userId])

  /** Resolves true when the message was saved. */
  const send = async (text: string) => {
    try {
      const message = await sendSupportMessage(apiUrl, user, text)
      setMessages(prev => addMessage(prev, message))
      return true
    } catch {
      return false
    }
  }

  return { messages, status, send }
}
