import { useEffect, useMemo, useState } from 'react'
import { CometChat } from '@cometchat/chat-sdk-javascript'
import { initCometChat } from '../cometchat/init'

const DEMO_USERS = [
  { uid: 'alice', name: 'Alice' },
  { uid: 'bob', name: 'Bob' },
]

function getPeerUser(currentUid) {
  return DEMO_USERS.find((user) => user.uid !== currentUid)
}

export default function CometChatDemo() {
  const APP_ID = import.meta.env.VITE_COMETCHAT_APP_ID
  const REGION = import.meta.env.VITE_COMETCHAT_REGION
  const AUTH_KEY = String(import.meta.env.VITE_COMETCHAT_AUTH_KEY || import.meta.env.VITE_COMETCHAT_API_KEY || '').trim()
  const missingAppId = !APP_ID

  const [ready, setReady] = useState(false)
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [selectedUid, setSelectedUid] = useState(DEMO_USERS[0].uid)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const peerUser = useMemo(
    () => (loggedInUser ? getPeerUser(loggedInUser.uid) : null),
    [loggedInUser]
  )

  useEffect(() => {
    if (missingAppId) {
      return
    }

    console.log('CometChat init params', {
      APP_ID,
      REGION,
      AUTH_KEY_LENGTH: AUTH_KEY.length,
      authKeyLoaded: Boolean(AUTH_KEY),
    })

    initCometChat(APP_ID, REGION)
      .then(() => {
        setReady(true)
        setStatus('CometChat ready')
      })
      .catch((initError) => {
        console.error(initError)
        setError('Failed to initialize CometChat')
        setReady(false)
      })
  }, [APP_ID, REGION, AUTH_KEY, missingAppId])

  useEffect(() => {
    if (!ready || !loggedInUser) {
      console.log('Message listener not ready', { ready, loggedInUser: loggedInUser?.uid })
      return
    }

    console.log('Attaching message listener for', loggedInUser.uid)

    const messageListener = new CometChat.MessageListener({
      onTextMessageReceived: (message) => {
        const rawMessage = message.getRawMessage?.() ?? message.getData?.()
        const rawSenderEntity =
          rawMessage?.entities?.sender?.entity ??
          rawMessage?.data?.entities?.sender?.entity
        const rawReceiverEntity =
          rawMessage?.entities?.receiver?.entity ??
          rawMessage?.data?.entities?.receiver?.entity

        const sender =
          message.getSender?.() ||
          message.sender ||
          rawSenderEntity ||
          {}
        const receiver =
          message.getReceiver?.() ||
          message.receiver ||
          rawReceiverEntity ||
          {}

        const senderUid =
          sender.getUid?.() ??
          sender.uid ??
          sender.id ??
          rawSenderEntity?.uid ??
          rawSenderEntity?.id ??
          'unknown'
        const receiverUid =
          receiver.getUid?.() ??
          receiver.uid ??
          receiver.id ??
          message.getReceiverId?.() ??
          message.receiverId ??
          rawReceiverEntity?.uid ??
          rawReceiverEntity?.id ??
          'unknown'
        const senderName =
          sender.getName?.() ??
          sender.name ??
          senderUid
        const receiverName =
          receiver.getName?.() ??
          receiver.name ??
          receiverUid
        const text = message.getText?.() ?? message.text ?? ''
        const currentUid = loggedInUser.uid

        const isIncoming = senderUid !== currentUid && receiverUid === currentUid
        const ambiguousSender =
          senderUid === currentUid &&
          receiverUid === currentUid &&
          rawSenderEntity?.uid
        const actualSenderUid = ambiguousSender
          ? rawSenderEntity.uid
          : isIncoming
          ? senderUid
          : currentUid
        const actualSenderName = ambiguousSender
          ? rawSenderEntity.name ?? senderName
          : isIncoming
          ? senderName
          : loggedInUser.name

        console.log('Received message', {
          senderUid,
          senderName,
          receiverUid,
          receiverName,
          currentUid,
          isIncoming,
          ambiguousSender,
          actualSenderUid,
          actualSenderName,
          messageId: message.getId?.(),
          text,
          receiverType: message.getReceiverType?.(),
          rawSenderEntity,
          rawReceiverEntity,
        })

        setMessages((current) => [
          ...current,
          {
            id: message.getId?.() ?? `${Date.now()}`,
            senderUid: actualSenderUid,
            senderName: actualSenderName,
            text,
            timestamp: Date.now(),
          },
        ])
      },
      onError: (error) => {
        console.error('Message listener error', error)
      },
    })

    CometChat.addMessageListener('CHAT_LISTENER', messageListener)
    console.log('Message listener attached for', loggedInUser.uid)

    return () => {
      console.log('Removing message listener for', loggedInUser.uid)
      CometChat.removeMessageListener('CHAT_LISTENER')
    }
  }, [ready, loggedInUser])

  const handleLogin = async () => {
    if (!ready) {
      setError('CometChat is not ready yet')
      return
    }

    if (!AUTH_KEY) {
      setError('Set VITE_COMETCHAT_AUTH_KEY in .env')
      return
    }

    const userInfo = DEMO_USERS.find((user) => user.uid === selectedUid)
    if (!userInfo) {
      setError('Selected user is not valid')
      return
    }

    setError('')
    setStatus(`Signing in as ${userInfo.name} ...`)

    try {
      console.log('Logging in with CometChat', {
        selectedUid,
        uid: userInfo.uid,
        authKeyLength: AUTH_KEY.length,
        authKeyPresent: Boolean(AUTH_KEY),
        authKeyPreview: AUTH_KEY ? `${AUTH_KEY.slice(0, 6)}...` : '(empty)',
      })

      console.log('CometChat login attempt: string form', {
        uid: userInfo.uid,
        authKeyLength: AUTH_KEY.length,
        authKeyType: typeof AUTH_KEY,
        uidType: typeof userInfo.uid,
      })

      await CometChat.login(userInfo.uid, AUTH_KEY)
      console.log('CometChat login string form succeeded')
      setLoggedInUser(userInfo)
      setMessages([])
      setStatus(`Logged in as ${userInfo.name}`)
    } catch (loginError) {
      console.error('CometChat login error', loginError)
      const errorMessage =
        loginError?.message || loginError?.error || loginError?.name || String(loginError)
      setError(
        `Login failed. Check auth key / app ID / UID. ${errorMessage}`
      )
      setStatus('')
    }
  }

  const handleSend = async () => {
    if (!draft.trim() || !loggedInUser || !peerUser) return

    const text = draft.trim()
    setDraft('')
    setSending(true)
    setError('')

    try {
      const message = new CometChat.TextMessage(
        peerUser.uid,
        text,
        CometChat.RECEIVER_TYPE.USER
      )
      const sentMessage = await CometChat.sendMessage(message)
      const sentText = sentMessage.getText?.() ?? text

      console.log('Sent message', {
        recipientUid: peerUser.uid,
        senderUid: loggedInUser.uid,
        senderName: loggedInUser.name,
        text: sentText,
      })

      setMessages((current) => [
        ...current,
        {
          id: sentMessage.getId?.() ?? `${Date.now()}`,
          senderUid: loggedInUser.uid,
          senderName: loggedInUser.name,
          text: sentText,
          timestamp: Date.now(),
        },
      ])
      setStatus('Message sent')
    } catch (sendError) {
      console.error(sendError)
      setError('Failed to send the message')
      setStatus('')
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <section className="chat-demo">
      <div className="chat-panel">
        <div className="chat-header">
          <h2>CometChat Demo</h2>
          <p className="status">{status || (ready ? 'Ready to sign in' : 'Initializing...')}</p>
        </div>

        <div className="chat-body">
          {!ready && missingAppId && (
            <div className="alert error">
              <p>Set <code>VITE_COMETCHAT_APP_ID</code> in <code>.env</code> and restart Vite.</p>
            </div>
          )}

          {!ready && !missingAppId && (
            <div className="alert">
              <p>Waiting for CometChat initialization. Check your .env values.</p>
            </div>
          )}

          {error && <div className="alert error">{error}</div>}

          <div className="login-controls">
            <label htmlFor="user-select">Choose a user</label>
            <select
              id="user-select"
              value={selectedUid}
              onChange={(event) => setSelectedUid(event.target.value)}
            >
              {DEMO_USERS.map((demoUser) => (
                <option key={demoUser.uid} value={demoUser.uid}>
                  {demoUser.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={handleLogin} disabled={!ready || sending}>
              Sign in
            </button>
          </div>

          {loggedInUser && peerUser && (
            <div className="chat-box">
              <div className="chat-meta">
                <span>Signed in as {loggedInUser.name}</span>
                <span>Chat with {peerUser.name}</span>
              </div>

              <div className="messages">
                {messages.length === 0 ? (
                  <div className="empty-state">No messages yet. Start the conversation.</div>
                ) : (
                  messages.map((message) => {
                    const isOwn = message.senderUid === loggedInUser.uid
                    return (
                      <div
                        key={message.id}
                        className={`message ${isOwn ? 'message-outgoing' : 'message-incoming'}`}
                      >
                        <div className="message-sender">
                          {isOwn ? 'You' : message.senderName || peerUser.name}
                        </div>
                        <div className="message-text">{message.text}</div>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="composer">
                <textarea
                  rows={3}
                  placeholder={`Message ${peerUser.name}...`}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button type="button" onClick={handleSend} disabled={!draft.trim() || sending}>
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          )}

          {!AUTH_KEY && (
            <p className="hint">
              Add <code>VITE_COMETCHAT_AUTH_KEY</code> or <code>VITE_COMETCHAT_API_KEY</code> to <code>.env</code> so the demo can create and login demo users.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
