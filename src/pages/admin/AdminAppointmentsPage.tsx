import React, { useEffect, useState, useMemo } from 'react';
import {
  Calendar,
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Eye,
  FileText,
  Phone,
  Mail,
  User,
  AlertCircle,
  X,
  Check,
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
    const res = await fetchAppointments();
    setAppointments(res.data);
    setLoading(false);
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
    <div style={{ maxWidth: '1200px' }}>
      {/* Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', color: 'var(--navy-900)' }}>Appointment Enquiries</h1>
        <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
          Review, confirm, complete, or manage patient clinical consultation requests.
        </p>
      </div>

      {/* Filters and Search Bar */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          marginBottom: '1.75rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Status Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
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
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${isActive ? 'var(--primary-600)' : 'var(--navy-200)'}`,
                  backgroundColor: isActive ? 'var(--primary-600)' : '#ffffff',
                  color: isActive ? '#ffffff' : 'var(--navy-700)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <span>{status}</span>
                <span
                  style={{
                    backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'var(--navy-100)',
                    padding: '0.1rem 0.4rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem',
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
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
            placeholder="Search patient, phone, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '2.4rem', paddingBlock: '0.5rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* Appointments List / Table */}
      {loading ? (
        <LoadingSpinner message="Loading appointment requests..." />
      ) : filteredAppointments.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <Calendar size={48} color="var(--navy-300)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No enquiries found</h3>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.9rem' }}>
            No appointment records match the selected status filter or search parameters.
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--navy-50)', borderBottom: '1px solid var(--navy-200)', color: 'var(--navy-700)' }}>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>Patient</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Schedule</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Reason</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((app) => (
                  <tr
                    key={app.id}
                    style={{
                      borderBottom: '1px solid var(--navy-100)',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{app.patient_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.2rem' }}>
                        {app.phone} • {app.email}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem' }}>
                      <div style={{ color: 'var(--navy-900)', fontWeight: 600 }}>{app.preferred_date}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--navy-600)', marginTop: '0.2rem' }}>
                        {app.preferred_time}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem', maxWidth: '220px' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--navy-800)' }}>
                        {app.reason || 'General Consultation'}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem' }}>
                      <span className={`badge badge-${app.status}`}>{app.status}</span>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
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
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#dc2626' }}
                          title="Delete Request"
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
          onClick={() => setSelectedAppointment(null)}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <span className={`badge badge-${selectedAppointment.status}`} style={{ marginBottom: '0.35rem' }}>
                  {selectedAppointment.status}
                </span>
                <h2 style={{ fontSize: '1.35rem', color: 'var(--navy-900)' }}>
                  {selectedAppointment.patient_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Patient Contacts */}
            <div
              style={{
                backgroundColor: 'var(--navy-50)',
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={16} color="var(--primary-600)" />
                <a href={`tel:${selectedAppointment.phone}`} style={{ fontWeight: 600 }}>
                  {selectedAppointment.phone}
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} color="var(--primary-600)" />
                <a href={`mailto:${selectedAppointment.email}`}>
                  {selectedAppointment.email}
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} color="var(--primary-600)" />
                <span>
                  Requested: <strong>{selectedAppointment.preferred_date}</strong> at <strong>{selectedAppointment.preferred_time}</strong>
                </span>
              </div>
            </div>

            {/* Reason & Message */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', marginBottom: '0.25rem' }}>
                REASON FOR ENQUIRY:
              </div>
              <p style={{ fontSize: '0.95rem', color: 'var(--navy-800)', marginBottom: '1rem' }}>
                {selectedAppointment.reason || 'General Health Consultation'}
              </p>

              {selectedAppointment.message && (
                <>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', marginBottom: '0.25rem' }}>
                    PATIENT MESSAGE:
                  </div>
                  <p style={{ fontSize: '0.95rem', color: 'var(--navy-700)', backgroundColor: '#ffffff', padding: '0.75rem', border: '1px solid var(--navy-200)', borderRadius: 'var(--radius-md)' }}>
                    {selectedAppointment.message}
                  </p>
                </>
              )}
            </div>

            {/* Doctor / Admin Internal Notes */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="admin_note" className="form-label" style={{ fontSize: '0.85rem' }}>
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
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-600)', marginBottom: '0.5rem' }}>
                Update Appointment Status:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'confirmed')}
                  className="btn btn-primary btn-sm"
                  style={{ justifyContent: 'center' }}
                >
                  <Check size={16} />
                  Mark Confirmed
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'completed')}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'center', color: 'var(--emerald-600)' }}
                >
                  <CheckCircle size={16} />
                  Mark Completed
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'pending')}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'center', color: 'var(--status-pending)' }}
                >
                  <Clock size={16} />
                  Reset to Pending
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(selectedAppointment.id, 'cancelled')}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'center', color: '#dc2626' }}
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

