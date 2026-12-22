import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Search,
  Mail,
  Trash2,
  Eye,
  X,
  AlertCircle,
  RefreshCw,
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
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    document.title = 'Contact Messages | Doctor Admin';
    loadMessages();
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetchMessages();
      if (!res.success) {
        setMessages([]);
        setLoadError(res.error || 'Could not load contact messages from the database.');
      } else {
        setMessages(res.data);
      }
    } catch (err) {
      setMessages([]);
      setLoadError(err instanceof Error ? err.message : 'Could not load contact messages.');
    } finally {
      setLoading(false);
    }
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
    <div className="admin-page">
      {/* Header */}
      <div className="admin-page-head">
        <div className="admin-page-head-copy">
          <h1 className="admin-page-title">Contact Messages</h1>
          <p className="admin-page-desc">
            Inquiries, correspondence, and patient communications from the website contact form.
          </p>
        </div>

        {/* Search */}
        <div className="admin-search">
          <span className="admin-search-icon">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
          />
        </div>
      </div>

      {/* Messages Table */}
      {loading ? (
        <LoadingSpinner message="Loading inbox..." />
      ) : loadError ? (
        <div className="card admin-empty-card admin-error-card" role="alert">
          <AlertCircle size={48} />
          <h3>Unable to load contact messages</h3>
          <p>{loadError}</p>
          <button type="button" onClick={loadMessages} className="btn btn-secondary btn-sm">
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="card admin-empty-card">
          <MessageSquare size={48} />
          <h3>No messages found</h3>
          <p>
            No incoming communications match your search filters.
          </p>
        </div>
      ) : (
        <div className="card admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table admin-table--messages">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((msg) => (
                  <tr
                    key={msg.id}
                    className={msg.is_read ? '' : 'is-unread'}
                  >
                    <td>
                      <div className="admin-cell-main">{msg.name}</div>
                      <div className="admin-cell-sub">
                        {msg.email} {msg.phone ? `• ${msg.phone}` : ''}
                      </div>
                    </td>
                    <td>
                      <div className="admin-cell-main">{msg.subject}</div>
                      <div className="admin-cell-sub admin-cell-truncate admin-cell-truncate--subject">
                        {msg.message}
                      </div>
                    </td>
                    <td className="admin-cell-muted">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <span className={`badge ${msg.is_read ? 'badge-blue' : 'badge-pending'}`}>
                        {msg.is_read ? 'Read' : 'Unread'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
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
                          className="btn btn-secondary btn-sm admin-icon-btn admin-danger-btn"
                          title="Delete Message"
                          aria-label="Delete Message"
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
          className="modal-overlay"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="modal-panel admin-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Message details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div className="admin-modal-head-copy">
                <div className="admin-modal-badge-row">
                  <span className={`badge ${selectedMessage.is_read ? 'badge-blue' : 'badge-pending'}`}>
                    {selectedMessage.is_read ? 'Read' : 'New'}
                  </span>
                </div>
                <h2 className="admin-modal-title">
                  {selectedMessage.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="admin-modal-close"
                aria-label="Close message"
              >
                <X size={22} />
              </button>
            </div>

            {/* Sender Info */}
            <div className="admin-contact-block">
              <div className="admin-contact-row">
                <span>From: </span>
                <strong>{selectedMessage.name}</strong>
              </div>
              <div className="admin-contact-row">
                <span>Email: </span>
                <a href={`mailto:${selectedMessage.email}`}>
                  {selectedMessage.email}
                </a>
              </div>
              {selectedMessage.phone && (
                <div className="admin-contact-row">
                  <span>Phone: </span>
                  <a href={`tel:${selectedMessage.phone}`}>{selectedMessage.phone}</a>
                </div>
              )}
              <div className="admin-contact-date">
                Received: {new Date(selectedMessage.created_at).toLocaleString()}
              </div>
            </div>

            {/* Message Body */}
            <div className="admin-detail-section">
              <div className="admin-detail-label">
                MESSAGE CONTENT:
              </div>
              <div className="admin-message-box">
                {selectedMessage.message}
              </div>
            </div>

            {/* Actions */}
            <div className="admin-message-modal-actions">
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

export default AdminMessagesPage;
