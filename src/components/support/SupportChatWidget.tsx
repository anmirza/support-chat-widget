import { useEffect, useRef, useState } from 'react'
import { Headset, LifeBuoy, Send, TriangleAlert, X } from 'lucide-react'
import { useSupportChat } from '../../hooks/useSupportChat'
import { normalizeApiUrl, type SupportChatUser } from '../../services/supportChatApi'
import ErrorBoundary from './ErrorBoundary'

const formatTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const SupportUnavailable = () => (
  <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
    <p>We could not reach support right now. Please close this chat and try again in a moment.</p>
  </div>
)

const ChatMessages = ({ user, apiUrl }: { user: SupportChatUser; apiUrl: string }) => {
  const { messages, status, send } = useSupportChat(user, apiUrl)
  const [text, setText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [sendFailed, setSendFailed] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, status])

  const handleSend = async () => {
    if (!text.trim() || isSending) return

    setIsSending(true)
    setSendFailed(false)
    const sent = await send(text.trim())
    setIsSending(false)

    if (sent) setText('')
    else setSendFailed(true)
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto bg-slate-50 px-4 py-4">
        {status === 'loading' && (
          <div className="animate-pulse space-y-3">
            <div className="h-9 w-2/3 rounded-2xl bg-slate-200" />
            <div className="ml-auto h-9 w-1/2 rounded-2xl bg-slate-200" />
          </div>
        )}

        {status === 'error' && <SupportUnavailable />}

        {status === 'ready' && messages.length === 0 && (
          <div className="flex flex-col items-center px-2 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <LifeBuoy className="h-6 w-6" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">Need help, {user.name.split(' ')[0]}?</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Tell us what is going wrong with your verification. Our support team will answer right here, so you can come back to this chat
              any time to read the reply.
            </p>
          </div>
        )}

        {messages.map((message, index) => {
          const isUser = message.from === 'user'
          const startsGroup = messages[index - 1]?.from !== message.from

          return (
            <div
              key={message.id}
              className={`flex flex-col ${
                isUser ? 'items-end [&:has(+.items-end)_.time]:hidden' : 'items-start [&:has(+.items-start)_.time]:hidden'
              } ${startsGroup ? 'mt-3' : 'mt-1'}`}
            >
              {startsGroup && !isUser && (
                <span className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-slate-500">
                  <span className="font-medium text-slate-700">{message.senderName}</span>
                  <span className="rounded bg-slate-200/70 px-1 py-px text-[10px] font-semibold text-slate-600">Support</span>
                </span>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap ${
                  isUser ? 'rounded-br-md bg-slate-200 text-slate-900' : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                }`}
              >
                {message.text}
              </div>
              <span className="time mt-0.5 px-1 text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
            </div>
          )
        })}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-200 bg-white p-3">
        {sendFailed && <p className="mb-2 text-xs text-red-500">Your message could not be sent. Please try again.</p>}
        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            value={text}
            disabled={status !== 'ready'}
            onChange={event => setText(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                void handleSend()
              }
            }}
            placeholder="Describe your issue..."
            className="max-h-28 min-h-9 flex-1 resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!text.trim() || isSending || status !== 'ready'}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  )
}

const ChatPanel = ({ user, apiUrl, onClose }: { user: SupportChatUser; apiUrl: string; onClose: () => void }) => (
  <div className="flex h-[500px] max-h-[calc(100dvh-6rem)] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10">
    <header className="relative flex items-center gap-3 overflow-hidden bg-linear-to-br from-red-600 to-red-700 px-4 py-4 text-white">
      <span className="pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full bg-white/10" />
      <span className="pointer-events-none absolute -bottom-12 right-14 h-20 w-20 rounded-full bg-white/5" />
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-red-600 shadow-sm">
        <Headset className="h-5 w-5" />
      </span>
      <div className="relative min-w-0 flex-1">
        <p className="text-sm font-semibold">VerifiNow Support</p>
        <p className="text-xs text-red-100">Our team replies to you here</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close chat"
        className="relative rounded-full p-1.5 text-red-100 hover:bg-white/15 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </header>

    {/* Closing and reopening the panel mounts the messages again, so a crash is retried there too. */}
    <ErrorBoundary
      fallback={
        <div className="flex-1 bg-slate-50 px-4 py-4">
          <SupportUnavailable />
        </div>
      }
    >
      <ChatMessages user={user} apiUrl={apiUrl} />
    </ErrorBoundary>
  </div>
)

export interface SupportChatWidgetProps {
  /** The person chatting with support. */
  user: SupportChatUser
  /**
   * Url of the support system backend, such as `https://support-backend.example.com`.
   * Defaults to the VerifiNow support system (`https://support-backend.verifinow.io`).
   */
  apiUrl?: string
  /**
   * Where the widget is drawn. `top` (the default) puts it in the browser's top layer, above every z-index,
   * so full-screen overlays of the app or of SDKs such as Incode cannot cover it.
   * `page` draws it in the page with `z-index: 50`, so the app's own overlays can cover it.
   */
  layer?: 'top' | 'page'
}

/** Support help button and panel. */
const ChatWidget = ({ user, apiUrl, layer = 'top' }: SupportChatWidgetProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    // Browsers without the Popover API ignore the attribute and keep the highest z-index.
    if (layer !== 'top' || !root || typeof root.showPopover !== 'function') return

    root.showPopover()
    return () => {
      if (root.matches(':popover-open')) root.hidePopover()
    }
  }, [layer])

  return (
    <div
      ref={rootRef}
      popover={layer === 'top' ? 'manual' : undefined}
      className={`verifinow-support fixed right-4 bottom-4 ${layer === 'top' ? 'z-[2147483647]' : 'z-50'}`}
    >
      {isOpen ? (
        <ChatPanel user={user} apiUrl={normalizeApiUrl(apiUrl)} onClose={() => setIsOpen(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Chat with support"
          className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-slate-700"
        >
          <LifeBuoy className="h-5 w-5" />
          Need help?
        </button>
      )}
    </div>
  )
}

/** An error in the widget hides it instead of breaking the app around it. */
const SupportChatWidget = (props: SupportChatWidgetProps) => (
  <ErrorBoundary>
    <ChatWidget {...props} />
  </ErrorBoundary>
)

export default SupportChatWidget
