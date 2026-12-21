import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle,
  MessageSquare,
  PlusCircle,
  CalendarX,
  Inbox,
} from 'lucide-react';
import { Appointment, ContactMessage, Article } from '../../types';
import { fetchAppointments, updateAppointmentStatus } from '../../services/appointmentService';
import { fetchMessages } from '../../services/messageService';
import { fetchAllArticles } from '../../services/articleService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminDashboardPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Admin Overview | Dr. Ali Haidar Rain';
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [appRes, msgRes, artRes] = await Promise.all([
        fetchAppointments(),
        fetchMessages(),
        fetchAllArticles(),
      ]);

      setAppointments(appRes.success && appRes.data ? appRes.data : []);
      setMessages(msgRes.success && msgRes.data ? msgRes.data : []);
      setArticles(artRes.success && artRes.data ? artRes.data : []);
    } catch {
      setAppointments([]);
      setMessages([]);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickStatusUpdate = async (id: string, newStatus: 'confirmed' | 'completed' | 'cancelled') => {
    await updateAppointmentStatus(id, newStatus);
    loadData();
  };

  if (loading) {
    return <LoadingSpinner message="Loading clinical metrics..." />;
  }

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length;
  const unreadMessagesCount = messages.filter((m) => !m.is_read).length;
  const publishedArticlesCount = articles.filter((a) => a.is_published).length;

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--navy-900)', fontWeight: 800 }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
            Clinical consultation enquiries, message inbox, and article publications.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/admin/articles" className="btn btn-secondary btn-sm">
            <PlusCircle size={16} />
            <span>Write New Article</span>
          </Link>
          <Link to="/admin/appointments" className="btn btn-primary btn-sm">
            <Calendar size={16} />
            <span>View All Enquiries</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid - Real database queries */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem',
        }}
      >
        {/* Total Appointments */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)', fontWeight: 600 }}>Total Enquiries</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy-900)', marginTop: '0.25rem' }}>
                {appointments.length}
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--primary-100)',
                color: 'var(--primary-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Calendar size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--primary-700)', marginTop: '0.75rem', fontWeight: 600 }}>
            <Link to="/admin/appointments">View Schedule &rarr;</Link>
          </div>
        </div>

        {/* Pending Appointments */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--status-pending)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)', fontWeight: 600 }}>Pending Review</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--status-pending)', marginTop: '0.25rem' }}>
                {pendingCount}
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--status-pending-bg)',
                color: 'var(--status-pending)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.75rem' }}>
            Requires clinical confirmation
          </div>
        </div>

        {/* Confirmed Appointments */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--status-confirmed)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)', fontWeight: 600 }}>Confirmed Slots</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--status-confirmed)', marginTop: '0.25rem' }}>
                {confirmedCount}
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--status-confirmed-bg)',
                color: 'var(--status-confirmed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.75rem' }}>
            Active patient appointments
          </div>
        </div>

        {/* Unread Contact Messages */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)', fontWeight: 600 }}>Unread Messages</span>
              <div
                style={{
                  fontSize: '2rem',
                  fontWeight: 800,
                  color: unreadMessagesCount > 0 ? '#dc2626' : 'var(--navy-900)',
                  marginTop: '0.25rem',
                }}
              >
                {unreadMessagesCount}
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--accent-100)',
                color: 'var(--accent-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MessageSquare size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.75rem' }}>
            {messages.length} total messages received
          </div>
        </div>
      </div>

      {/* Two Column Layout: Real Database Enquiries & Messages with Clean Empty States */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
        {/* Left: Recent Appointment Requests */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--navy-900)', fontWeight: 700 }}>
              Recent Appointment Enquiries
            </h2>
            <Link to="/admin/appointments" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-700)' }}>
              View All &rarr;
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '3rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
              }}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--navy-100)',
                  color: 'var(--navy-400)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CalendarX size={26} />
              </div>
              <p style={{ color: 'var(--navy-700)', fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>
                No enquiries yet
              </p>
              <p style={{ color: 'var(--navy-500)', fontSize: '0.85rem', margin: 0 }}>
                Patient consultation requests submitted through the appointment booking form will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {appointments.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--navy-200)',
                    backgroundColor: 'var(--navy-50)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--navy-900)' }}>{app.patient_name}</strong>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--navy-600)', marginBottom: '0.5rem' }}>
                    📅 {app.preferred_date} &bull; ⏰ {app.preferred_time}
                  </div>
                  {app.reason && (
                    <div style={{ fontSize: '0.825rem', color: 'var(--navy-700)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                      "{app.reason}"
                    </div>
                  )}
                  {app.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleQuickStatusUpdate(app.id, 'confirmed')}
                        className="btn btn-primary btn-sm"
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                      >
                        Confirm Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickStatusUpdate(app.id, 'cancelled')}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', color: '#dc2626' }}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Recent Messages & Quick Overview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Recent Messages */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.2rem', color: 'var(--navy-900)', fontWeight: 700 }}>
                Recent Contact Messages
              </h2>
              <Link to="/admin/messages" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                View Inbox &rarr;
              </Link>
            </div>

            {messages.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '3rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--navy-100)',
                    color: 'var(--navy-400)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Inbox size={26} />
                </div>
                <p style={{ color: 'var(--navy-700)', fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>
                  No messages yet
                </p>
                <p style={{ color: 'var(--navy-500)', fontSize: '0.85rem', margin: 0 }}>
                  Inquiries and communications submitted via the website contact form will appear here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {messages.slice(0, 4).map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-lg)',
                      border: `1px solid ${msg.is_read ? 'var(--navy-200)' : 'var(--primary-300)'}`,
                      backgroundColor: msg.is_read ? 'transparent' : 'var(--primary-50)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--navy-900)' }}>{msg.name}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--navy-500)' }}>
                        {new Date(msg.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-800)' }}>
                      {msg.subject}
                    </div>
                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--navy-600)',
                        marginTop: '0.2rem',
                        marginBottom: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Published Articles Stat */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', fontWeight: 700 }}>Educational Articles</h2>
              <Link to="/admin/articles" className="btn btn-secondary btn-sm">
                Manage
              </Link>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: '1rem' }}>
              <strong>{publishedArticlesCount}</strong> live health education articles available on the website.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/admin/articles" className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                <PlusCircle size={16} />
                <span>Publish New Article</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
