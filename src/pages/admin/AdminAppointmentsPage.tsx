import React, { useEffect, useState, useMemo } from 'react';
import {
  Calendar,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Eye,
  Phone,
  Mail,
  X,
  Check,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';
import {
  fetchAppointments,
  updateAppointmentStatus,
  deleteAppointment,
} from '../../services/appointmentService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminAppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    document.title = 'Manage Appointments | Doctor Admin';
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetchAppointments();
      if (!res.success) {
        setAppointments([]);
        setLoadError(res.error || 'Could not load appointment enquiries from the database.');
      } else {
        setAppointments(res.data);
      }
    } catch (err) {
      setAppointments([]);
      setLoadError(err instanceof Error ? err.message : 'Could not load appointment enquiries.');
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((app) => {
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        app.patient_name.toLowerCase().includes(query) ||
        app.email.toLowerCase().includes(query) ||
        app.phone.toLowerCase().includes(query) ||
        (app.reason && app.reason.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [appointments, statusFilter, searchQuery]);

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus) => {
    setActionLoading(true);
    await updateAppointmentStatus(id, newStatus, adminNoteInput || undefined);
    await loadAppointments();
    if (selectedAppointment && selectedAppointment.id === id) {
      setSelectedAppointment({
        ...selectedAppointment,
        status: newStatus,
        admin_notes: adminNoteInput || selectedAppointment.admin_notes,
      });
    }
    setActionLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this appointment request? This action cannot be undone.')) {
      setActionLoading(true);
      await deleteAppointment(id);
      if (selectedAppointment?.id === id) {
        setSelectedAppointment(null);
      }
      await loadAppointments();
      setActionLoading(false);
    }
  };

  const openDetails = (app: Appointment) => {
    setSelectedAppointment(app);
    setAdminNoteInput(app.admin_notes || '');
  };

  return (
    <div className="admin-page">
      {/* Title */}
      <div className="admin-page-head">
        <div className="admin-page-head-copy">
          <h1 className="admin-page-title">Appointment Enquiries</h1>
          <p className="admin-page-desc">
            Review, confirm, complete, or manage patient clinical consultation requests.
          </p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="card admin-toolbar">
        {/* Status Tabs */}
        <div className="admin-filter-tabs">
          {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => {
            const count =
              status === 'all'
                ? appointments.length
                : appointments.filter((a) => a.status === status).length;
            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`admin-filter-tab${isActive ? ' is-active' : ''}`}
              >
                <span>{status}</span>
                <span className="admin-filter-count">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="admin-search">
          <span className="admin-search-icon">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search patient, phone, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
          />
        </div>
      </div>

      {/* Appointments List / Table */}
      {loading ? (
        <LoadingSpinner message="Loading appointment requests..." />
      ) : loadError ? (
        <div className="card admin-empty-card admin-error-card" role="alert">
          <AlertCircle size={48} />
          <h3>Unable to load appointment enquiries</h3>
          <p>{loadError}</p>
          <button type="button" onClick={loadAppointments} className="btn btn-secondary btn-sm">
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card admin-empty-card">
          <Calendar size={48} />
          <h3>No enquiries found</h3>
          <p>
            No appointment records match the selected status filter or search parameters.
          </p>
        </div>
      ) : (
        <div className="card admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Schedule</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="admin-cell-title">{app.patient_name}</div>
                      <div className="admin-cell-sub">
                        {app.phone} • {app.email}
                      </div>
                    </td>
                    <td>
                      <div className="admin-cell-main">{app.preferred_date}</div>
                      <div className="admin-cell-sub">
                        {app.preferred_time}
                      </div>
                    </td>
                    <td>
                      <div className="admin-cell-truncate">
                        {app.reason || 'General Consultation'}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${app.status}`}>{app.status}</span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => openDetails(app)}
                          className="btn btn-secondary btn-sm"
                          title="View Details"
                        >
                          <Eye size={15} />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(app.id)}
                          className="btn btn-secondary btn-sm admin-icon-btn admin-danger-btn"
                          title="Delete Request"
                          aria-label="Delete Request"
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

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="modal-panel admin-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Appointment details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div className="admin-modal-head-copy">
                <div className="admin-modal-badge-row">
                  <span className={`badge badge-${selectedAppointment.status}`}>
                    {selectedAppointment.status}
                  </span>
                </div>
                <h2 className="admin-modal-title">
                  {selectedAppointment.patient_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="admin-modal-close"
                aria-label="Close details"
              >
                <X size={22} />
              </button>
            </div>

            {/* Patient Contacts */}
            <div className="admin-detail-block">
              <div className="admin-detail-line">
                <Phone size={16} />
                <a href={`tel:${selectedAppointment.phone}`}>
                  {selectedAppointment.phone}
                </a>
              </div>
              <div className="admin-detail-line">
                <Mail size={16} />
                <a href={`mailto:${selectedAppointment.email}`}>
                  {selectedAppointment.email}
                </a>
              </div>
              <div className="admin-detail-line">
                <Calendar size={16} />
                <span>
                  Requested: <strong>{selectedAppointment.preferred_date}</strong> at <strong>{selectedAppointment.preferred_time}</strong>
                </span>
              </div>
            </div>

            {/* Reason & Message */}
            <div className="admin-detail-section">
              <div className="admin-detail-label">
                REASON FOR ENQUIRY:
              </div>
              <p className="admin-detail-text">
                {selectedAppointment.reason || 'General Health Consultation'}
              </p>

              {selectedAppointment.message && (
                <>
                  <div className="admin-detail-label">
                    PATIENT MESSAGE:
                  </div>
                  <p className="admin-message-box">
                    {selectedAppointment.message}
                  </p>
                </>
              )}
            </div>

            {/* Doctor / Admin Internal Notes */}
            <div className="admin-note-field">
              <label htmlFor="admin_note" className="form-label">
                Clinical Desk Notes (Private / Admin only):
              </label>
              <textarea
                id="admin_note"
                rows={2}
                className="form-textarea"
                placeholder="e.g. Called patient on Nov 10; confirmed for OPD room 3."
                value={adminNoteInput}
                onChange={(e) => setAdminNoteInput(e.target.value)}
              />
            </div>

            {/* Change Status Buttons */}
            <div>
              <div className="admin-status-label">
                Update Appointment Status:
              </div>
              <div className="admin-status-buttons">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'confirmed')}
                  className="btn btn-primary btn-sm"
                >
                  <Check size={16} />
                  Mark Confirmed
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'completed')}
                  className="btn btn-secondary btn-sm admin-success-btn"
                >
                  <CheckCircle size={16} />
                  Mark Completed
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'pending')}
                  className="btn btn-secondary btn-sm admin-warning-btn"
                >
                  <Clock size={16} />
                  Reset to Pending
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'cancelled')}
                  className="btn btn-secondary btn-sm admin-danger-btn"
                >
                  <XCircle size={16} />
                  Mark Cancelled
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointmentsPage;
