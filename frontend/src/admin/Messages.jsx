import { useState, useEffect, useMemo } from 'react'
import './Messages.css'

const API = 'http://localhost:5000/api/admin'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [selectedEmail, setSelectedEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [replyText, setReplyText] = useState('')
  const [replying, setReplying] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [replySuccess, setReplySuccess] = useState('')

  const userThreads = useMemo(() => {
    const seen = new Set()
    return messages
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .filter((message) => {
        const emailKey = message.email?.trim().toLowerCase() || ''
        if (seen.has(emailKey)) return false
        seen.add(emailKey)
        return true
      })
  }, [messages])

  const selectedUserMessages = useMemo(() => {
    if (!selectedEmail) return []
    return messages
      .filter((message) => (message.email?.trim().toLowerCase() || '') === selectedEmail)
      .slice()
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  }, [messages, selectedEmail])

  const selectedThreadMessage = useMemo(() => {
    if (!selectedUserMessages.length) return null
    return selectedUserMessages[selectedUserMessages.length - 1]
  }, [selectedUserMessages])

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true)
      setError('')
      try {
        const token = localStorage.getItem('token')
        const res = await fetch(`${API}/messages`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.message || 'Unable to load messages')
        }

        const data = await res.json()
        setMessages(data)
      } catch (err) {
        setError(err.message || 'Server error loading messages')
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [])

  useEffect(() => {
    if (!selectedEmail && userThreads.length > 0) {
      setSelectedEmail(userThreads[0].email?.trim().toLowerCase() || '')
    }
  }, [userThreads, selectedEmail])

  const handleReplySubmit = async (event) => {
    event.preventDefault()

    if (!selectedThreadMessage || !replyText.trim()) return

    setReplying(true)
    setReplyError('')
    setReplySuccess('')

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/messages/${selectedThreadMessage._id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reply: replyText.trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Unable to send reply')
      }

      setMessages((prev) => [...prev, data.data])
      setReplyText('')
      setReplySuccess('Reply sent successfully')
    } catch (err) {
      setReplyError(err.message || 'Unable to send reply')
    } finally {
      setReplying(false)
    }
  }

  return (
    <div className="messages-page">
      <div className="messages-header">
        <div>
          <h1 className="messages-title">Messages</h1>
          <p className="messages-subtitle">Review customer contact requests submitted through the Contact page.</p>
        </div>
      </div>

      {loading ? (
        <div className="messages-empty">Loading messages...</div>
      ) : error ? (
        <div className="messages-empty messages-empty--error">{error}</div>
      ) : messages.length === 0 ? (
        <div className="messages-empty">No messages have been submitted yet.</div>
      ) : (
        <div className="messages-grid">
          <div className="messages-list-card">
            <h2 className="messages-card-heading">Recent Contact Messages</h2>
            <div className="messages-list">
              {userThreads.map((message) => (
                <button
                  key={message._id}
                  type="button"
                  className={`messages-list-item ${selectedEmail === message.email?.trim().toLowerCase() ? 'messages-list-item--active' : ''}`}
                  onClick={() => setSelectedEmail(message.email?.trim().toLowerCase() || '')}
                >
                  <div>
                    <p className="messages-list-item__name">{message.name}</p>
                    <p className="messages-list-item__email">{message.email}</p>
                  </div>
                  <span className="messages-list-item__date">{formatDate(message.createdAt)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="messages-detail-card">
            <h2 className="messages-card-heading">Message</h2>
            {selectedEmail ? (
              <div className="messages-detail-body">
                <div className="messages-detail-field messages-detail-field--full">
                  {selectedUserMessages.map((message) => (
                    <div key={message._id} className={`messages-thread-item ${message.sender === 'admin' ? 'messages-thread-item--reply' : ''}`}>
                      <div className="messages-thread-meta">
                        <strong>{formatDate(message.createdAt)}</strong>
                        <span>{message.sender === 'admin' ? 'Admin Reply' : message.name}</span>
                      </div>
                      <p>{message.message}</p>
                    </div>
                  ))}
                </div>

                {selectedThreadMessage && (
                  <form className="messages-reply-form" onSubmit={handleReplySubmit}>
                    <label className="messages-reply-label" htmlFor="replyText">Reply to this message</label>
                    <p className="messages-reply-context">Replying to: {selectedThreadMessage.message}</p>
                    <textarea
                      id="replyText"
                      rows="4"
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write your reply to this customer..."
                    />
                    <div className="messages-reply-actions">
                      <button type="submit" disabled={replying || !replyText.trim()}>
                        {replying ? 'Sending...' : 'Send Reply'}
                      </button>
                    </div>
                    {replyError ? <p className="messages-reply-error">{replyError}</p> : null}
                    {replySuccess ? <p className="messages-reply-success">{replySuccess}</p> : null}
                  </form>
                )}
              </div>
            ) : (
              <div className="messages-empty">Select a message thread to see its details.</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
