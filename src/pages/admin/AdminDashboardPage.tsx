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
  AlertCircle,
  RefreshCw,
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
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Overview | Dr. Ali Haidar Rain';
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [appRes, msgRes, artRes] = await Promise.all([
        fetchAppointments(),
        fetchMessages(),
        fetchAllArticles(),
      ]);

      setAppointments(appRes.success && appRes.data ? appRes.data : []);
      setMessages(msgRes.success && msgRes.data ? msgRes.data : []);
      setArticles(artRes.success && artRes.data ? artRes.data : []);

      const failures = [appRes, msgRes, artRes]
        .filter((res) => !res.success)
        .map((res) => res.error)
        .filter((msg): msg is string => Boolean(msg));

      if (failures.length > 0) {
        setLoadError(failures[0]);
      }
    } catch (err) {
      setAppointments([]);
      setMessages([]);
      setArticles([]);
      setLoadError(err instanceof Error ? err.message : 'Could not load dashboard data.');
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
    <div className="admin-page">
      {/* Header */}
      <div className="admin-page-head">
        <div className="admin-page-head-copy">
          <h1 className="admin-page-title">Dashboard Overview</h1>
          <p className="admin-page-desc">
            Clinical consultation enquiries, message inbox, and article publications.
          </p>
        </div>

        <div className="admin-page-actions">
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

      {loadError ? (
        <div className="card admin-empty-card admin-error-card" role="alert">
          <AlertCircle size={48} />
          <h3>Unable to load dashboard data</h3>
          <p>{loadError}</p>
          <button type="button" onClick={loadData} className="btn btn-secondary btn-sm">
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      ) : (
        <>
      {/* Metric Cards Grid - Real database queries */}
      <div className="admin-stat-grid">
        {/* Total Appointments */}
        <div className="card admin-stat-card">
          <div className="admin-stat-head">
            <div>
              <span className="admin-stat-label">Total Enquiries</span>
              <div className="admin-stat-value">{appointments.length}</div>
            </div>
            <div className="admin-stat-icon">
              <Calendar size={20} />
            </div>
          </div>
          <div className="admin-stat-foot">
            <Link to="/admin/appointments">View Schedule &rarr;</Link>
          </div>
        </div>

        {/* Pending Appointments */}
        <div className="card admin-stat-card admin-stat-card--pending">
          <div className="admin-stat-head">
            <div>
              <span className="admin-stat-label">Pending Review</span>
              <div className="admin-stat-value admin-stat-value--pending">{pendingCount}</div>
            </div>
            <div className="admin-stat-icon admin-stat-icon--pending">
              <Clock size={20} />
            </div>
          </div>
          <div className="admin-stat-foot">
            Requires clinical confirmation
          </div>
        </div>

        {/* Confirmed Appointments */}
        <div className="card admin-stat-card admin-stat-card--confirmed">
          <div className="admin-stat-head">
            <div>
              <span className="admin-stat-label">Confirmed Slots</span>
              <div className="admin-stat-value admin-stat-value--confirmed">{confirmedCount}</div>
            </div>
            <div className="admin-stat-icon admin-stat-icon--confirmed">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="admin-stat-foot">
            Active patient appointments
          </div>
        </div>

        {/* Unread Contact Messages */}
        <div className="card admin-stat-card admin-stat-card--messages">
          <div className="admin-stat-head">
            <div>
              <span className="admin-stat-label">Unread Messages</span>
              <div className={`admin-stat-value${unreadMessagesCount > 0 ? ' admin-stat-value--alert' : ''}`}>
                {unreadMessagesCount}
              </div>
            </div>
            <div className="admin-stat-icon admin-stat-icon--accent">
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="admin-stat-foot">
            {messages.length} total messages received
          </div>
        </div>
      </div>

      {/* Two Column Layout: Real Database Enquiries & Messages with Clean Empty States */}
      <div className="admin-dash-grid">
        {/* Left: Recent Appointment Requests */}
        <div className="card admin-panel-card">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">Recent Appointment Enquiries</h2>
            <Link to="/admin/appointments" className="admin-panel-link">
              View All &rarr;
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="admin-empty">
              <div className="admin-empty-icon">
                <CalendarX size={26} />
              </div>
              <p className="admin-empty-title">No enquiries yet</p>
              <p className="admin-empty-text">
                Patient consultation requests submitted through the appointment booking form will appear here.
              </p>
            </div>
          ) : (
            <div className="admin-list">
              {appointments.slice(0, 5).map((app) => (
                <div key={app.id} className="admin-appt-item">
                  <div className="admin-appt-top">
                    <strong className="admin-appt-name">{app.patient_name}</strong>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>
                  <div className="admin-appt-meta">
                    📅 {app.preferred_date} &bull; ⏰ {app.preferred_time}
                  </div>
                  {app.reason && (
                    <div className="admin-appt-reason">
                      "{app.reason}"
                    </div>
                  )}
                  {app.status === 'pending' && (
                    <div className="admin-appt-actions">
                      <button
                        type="button"
                        onClick={() => handleQuickStatusUpdate(app.id, 'confirmed')}
                        className="btn btn-primary btn-sm admin-btn-compact"
                      >
                        Confirm Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickStatusUpdate(app.id, 'cancelled')}
                        className="btn btn-secondary btn-sm admin-btn-compact admin-danger-btn"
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
        <div className="admin-dash-side">
          {/* Recent Messages */}
          <div className="card admin-panel-card">
            <div className="admin-panel-head">
              <h2 className="admin-panel-title">Recent Contact Messages</h2>
              <Link to="/admin/messages" className="admin-panel-link">
                View Inbox &rarr;
              </Link>
            </div>

            {messages.length === 0 ? (
              <div className="admin-empty">
                <div className="admin-empty-icon">
                  <Inbox size={26} />
                </div>
                <p className="admin-empty-title">No messages yet</p>
                <p className="admin-empty-text">
                  Inquiries and communications submitted via the website contact form will appear here.
                </p>
              </div>
            ) : (
              <div className="admin-list">
                {messages.slice(0, 4).map((msg) => (
                  <div
                    key={msg.id}
                    className={`admin-msg-item${msg.is_read ? '' : ' admin-msg-item--unread'}`}
                  >
                    <div className="admin-msg-top">
                      <strong className="admin-msg-name">{msg.name}</strong>
                      <span className="admin-msg-date">
                        {new Date(msg.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="admin-msg-subject">
                      {msg.subject}
                    </div>
                    <p className="admin-msg-preview">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Published Articles Stat */}
          <div className="card admin-panel-card">
            <div className="admin-panel-head">
              <h2 className="admin-panel-title">Educational Articles</h2>
              <Link to="/admin/articles" className="btn btn-secondary btn-sm">
                Manage
              </Link>
            </div>
            <p className="admin-panel-text">
              <strong>{publishedArticlesCount}</strong> live health education articles available on the website.
            </p>
            <div>
              <Link to="/admin/articles" className="btn btn-primary btn-sm admin-articles-action-btn">
                <PlusCircle size={16} />
                <span>Publish New Article</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
