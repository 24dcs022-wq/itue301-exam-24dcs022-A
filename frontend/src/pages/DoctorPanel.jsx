import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const formatDateDDMMYYYY = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function DoctorPanel() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDoctor = role === 'doctor';

  useEffect(() => {
    if (!isDoctor) return;

    let active = true;
    const fetchDoctorDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const [doctorsRes, apptsRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/appointments'),
        ]);
        if (!active) return;
        setDoctors(doctorsRes.data.doctors || []);
        setAppointments(apptsRes.data.appointments || []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError(err.response?.data?.message || 'Unable to load doctor dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDoctorDashboard();
    return () => {
      active = false;
    };
  }, [isDoctor, logout, navigate]);

  if (!isDoctor) {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    try {
      const res = await api.patch(`/doctors/${doctorId}`);
      const updatedDoctor = res.data.doctor;
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === updatedDoctor._id ? updatedDoctor : doc))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to update doctor availability.');
    }
  };

  const handleAdvanceStatus = async (appointmentId, currentStatus) => {
    const nextStatus = NEXT_STATUS[currentStatus];
    if (!nextStatus) return;

    setError('');
    try {
      const res = await api.patch(`/appointments/${appointmentId}/status`, {
        status: nextStatus,
      });
      const updatedAppointment = res.data.appointment;
      setAppointments((prev) =>
        prev.map((appt) => (appt._id === updatedAppointment._id ? updatedAppointment : appt))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to update appointment status.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Operations Panel</h1>
          <p className="page-subtitle">
            Manage doctor availability and advance patient appointments through consultation stages.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card loading-state">Loading doctor workspace...</div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Doctor Availability</h2>
            <div className="cards-grid">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-card" style={{ cursor: 'default' }}>
                  <div>
                    <h3 className="doctor-name">{doc.name}</h3>
                    <p className="doctor-spec">
                      {doc.specialization} · ₹{doc.consultationFee}
                    </p>
                    <span
                      className={`availability-badge ${
                        doc.isAvailable ? 'available' : 'unavailable'
                      }`}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Clinic Appointments Queue</h2>
            {appointments.length === 0 ? (
              <p className="page-subtitle">No appointments scheduled yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Appointment No</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date &amp; Slot</th>
                      <th>Visit</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => {
                      const nextStatus = NEXT_STATUS[appt.status];
                      return (
                        <tr key={appt._id}>
                          <td>
                            <strong>{appt.appointmentNo}</strong>
                          </td>
                          <td>{appt.patientId?.name || 'Patient'}</td>
                          <td>{appt.doctorId?.name || 'Doctor'}</td>
                          <td>
                            {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{appt.visitType}</td>
                          <td>
                            <span className={`status-badge status-${appt.status}`}>
                              {appt.status}
                            </span>
                          </td>
                          <td>
                            {nextStatus ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdvanceStatus(appt._id, appt.status)}
                              >
                                Move to {nextStatus}
                              </button>
                            ) : (
                              <span className="detail-label">No further action</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
