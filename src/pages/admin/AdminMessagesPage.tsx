import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Search,
  Mail,
  Phone,
  Trash2,
  CheckCircle,
  Eye,
  X,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { ContactMessage } from '../../types';
import {
  fetchMessages,
  markMessageAsRead,
  deleteMessage,
} from '../../services/messageService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminMessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    document.title = 'Contact Messages | Doctor Admin';
    loadMessages();
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    const res = await fetchMessages();
    setMessages(res.data);
    setLoading(false);
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    await markMessageAsRead(msg.id, !msg.is_read);
    await loadMessages();
    if (selectedMessage?.id === msg.id) {
      setSelectedMessage({ ...selectedMessage, is_read: !msg.is_read });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      await deleteMessage(id);
      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }
      await loadMessages();
    }
  };

  const openMessage = async (msg: ContactMessage) => {
    setSelectedMessage(msg);
    if (!msg.is_read) {
      await markMessageAsRead(msg.id, true);
      await loadMessages();
    }
  };

  const filteredMessages = messages.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--navy-900)' }}>Contact Messages</h1>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
            Inquiries, correspondence, and patient communications from the website contact form.
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search
            size={16}
            color="var(--navy-400)"
            style={{
              position: 'absolute',
              left: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '2.4rem', paddingBlock: '0.5rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* Messages Table */}
      {loading ? (
        <LoadingSpinner message="Loading inbox..." />
      ) : filteredMessages.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <MessageSquare size={48} color="var(--navy-300)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No messages found</h3>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.9rem' }}>
            No incoming communications match your search filters.
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--navy-50)', borderBottom: '1px solid var(--navy-200)', color: 'var(--navy-700)' }}>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>Sender</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Subject</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Date</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((msg) => (
                  <tr
                    key={msg.id}
                    style={{
                      borderBottom: '1px solid var(--navy-100)',
                      backgroundColor: msg.is_read ? 'transparent' : 'rgba(2, 132, 199, 0.04)',
                      fontWeight: msg.is_read ? 400 : 600,
                    }}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ color: 'var(--navy-900)' }}>{msg.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', fontWeight: 400 }}>
                        {msg.email} {msg.phone ? `• ${msg.phone}` : ''}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem', maxWidth: '320px' }}>
                      <div style={{ color: 'var(--navy-900)' }}>{msg.subject}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--navy-600)', fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {msg.message}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem', color: 'var(--navy-600)', fontSize: '0.85rem', fontWeight: 400 }}>
                      {new Date(msg.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem 1rem' }}>
                      <span className={`badge ${msg.is_read ? 'badge-blue' : 'badge-pending'}`}>
                        {msg.is_read ? 'Read' : 'Unread'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={() => openMessage(msg)}
                          className="btn btn-secondary btn-sm"
                          title="Read Message"
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#dc2626' }}
                          title="Delete Message"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Message View Modal */}
      {selectedMessage && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '1rem',
          }}
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '560px',
              backgroundColor: '#ffffff',
              padding: '2rem',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <span className={`badge ${selectedMessage.is_read ? 'badge-blue' : 'badge-pending'}`} style={{ marginBottom: '0.35rem' }}>
                  {selectedMessage.is_read ? 'Read' : 'New'}
                </span>
                <h2 style={{ fontSize: '1.35rem', color: 'var(--navy-900)' }}>
                  {selectedMessage.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Sender Info */}
            <div
              style={{
                backgroundColor: 'var(--navy-50)',
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                fontSize: '0.9rem',
              }}
            >
              <div>
                <span style={{ color: 'var(--navy-500)' }}>From: </span>
                <strong style={{ color: 'var(--navy-900)' }}>{selectedMessage.name}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--navy-500)' }}>Email: </span>
                <a href={`mailto:${selectedMessage.email}`} style={{ fontWeight: 600 }}>
                  {selectedMessage.email}
                </a>
              </div>
              {selectedMessage.phone && (
                <div>
                  <span style={{ color: 'var(--navy-500)' }}>Phone: </span>
                  <a href={`tel:${selectedMessage.phone}`}>{selectedMessage.phone}</a>
                </div>
              )}
              <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.25rem' }}>
                Received: {new Date(selectedMessage.created_at).toLocaleString()}
              </div>
            </div>

            {/* Message Body */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', marginBottom: '0.5rem' }}>
                MESSAGE CONTENT:
              </div>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--navy-200)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                  fontSize: '0.95rem',
                  lineHeight: 1.7,
                  color: 'var(--navy-800)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {selectedMessage.message}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => handleToggleRead(selectedMessage)}
                className="btn btn-secondary btn-sm"
              >
                {selectedMessage.is_read ? 'Mark as Unread' : 'Mark as Read'}
              </button>

              <a
                href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                className="btn btn-primary btn-sm"
              >
                <Mail size={15} />
                <span>Reply by Email</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

