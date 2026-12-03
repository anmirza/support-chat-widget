import axios from 'axios'
import { Transmit } from '@adonisjs/transmit-client'

// The chat lives in the support system, which is a different backend from the IDV one.
const supportApiUrl = import.meta.env.VITE_SUPPORT_API_URL

const supportApi = axios.create({ baseURL: supportApiUrl })

export const isSupportChatEnabled = Boolean(supportApiUrl)

export interface SupportChatUser {
  userId: string
  name: string
  email: string
  /** Base url of the IDV web app the user came from. */
  baseUrl?: string
}

export interface SupportMessage {
  id: number
  from: 'user' | 'staff'
  senderName: string
  text: string
  createdAt: string
}

export const fetchSupportMessages = async (userId: string): Promise<SupportMessage[]> => {
  const { data } = await supportApi.get(`/api/widget/chats/${userId}/messages`)
  return data.data
}

/** The first message also creates the chat, so the user details are sent with every message. */
export const sendSupportMessage = async ({ userId, name, email, baseUrl }: SupportChatUser, text: string): Promise<SupportMessage> => {
  const { data } = await supportApi.post(`/api/widget/chats/${userId}/messages`, { name, email, baseUrl, text })
  return data.data
}

interface SupportChatEvent {
  message: SupportMessage
}

interface SupportChatListener {
  onMessage: (message: SupportMessage) => void
  /** The stream was down for a while, so messages may have been missed. */
  onReconnect: () => void
}

export const listenToSupportChat = (userId: string, { onMessage, onReconnect }: SupportChatListener) => {
  const transmit = new Transmit({ baseUrl: supportApiUrl })
  const subscription = transmit.subscription(`chats/user/${userId}`)
  let wasDisconnected = false

  transmit.on('disconnected', () => {
    wasDisconnected = true
  })
  transmit.on('reconnecting', () => {
    wasDisconnected = true
  })
  transmit.on('connected', () => {
    if (!wasDisconnected) return
    wasDisconnected = false
    onReconnect()
  })

  subscription.onMessage<SupportChatEvent>(event => onMessage(event.message))
  subscription.create().catch(() => {})

  return () => {
    subscription.delete().catch(() => {})
    transmit.close()
  }
}
