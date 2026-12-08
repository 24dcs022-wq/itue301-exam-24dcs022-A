import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function BookAppointmentPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const res = await api.get('/doctors');
        if (!active) return;

        const doctorList = res.data.doctors || [];
        setDoctors(doctorList);
        const firstAvailable = doctorList.find((doc) => doc.isAvailable) || doctorList[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load doctors right now.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render without storing duplicate state
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const res = await api.post('/appointments', {
        doctorId,
        date,
        timeSlot,
        visitType,
      });

      setBookedInfo(res.data.appointment);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a doctor, preferred slot, and visit mode (20% discount on video visits).
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline">
          View My Appointments
        </Link>
      </div>

      {loadingDoctors ? (
        <div className="card loading-state">Loading available doctors...</div>
      ) : (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Clinic Doctors</h2>
            {doctors.length === 0 ? (
              <p className="page-subtitle">No doctors available.</p>
            ) : (
              <div className="doctor-list">
                {doctors.map((doc) => (
                  <div
                    key={doc._id}
                    role="button"
                    tabIndex={0}
                    className={`doctor-card ${doctorId === doc._id ? 'selected' : ''}`}
                    onClick={() => setDoctorId(doc._id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setDoctorId(doc._id);
                      }
                    }}
                  >
                    <div>
                      <h3 className="doctor-name">{doc.name}</h3>
                      <p className="doctor-spec">{doc.specialization}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
                        ₹{doc.consultationFee}
                      </div>
                      <span
                        className={`availability-badge ${
                          doc.isAvailable ? 'available' : 'unavailable'
                        }`}
                      >
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Appointment Details</h2>

            {error && <div className="alert alert-error">{error}</div>}
            {bookedInfo && (
              <div className="alert alert-success">
                Appointment confirmed! Your appointment number is{' '}
                <strong>{bookedInfo.appointmentNo}</strong>.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="doctorSelect">
                  Doctor
                </label>
                <select
                  id="doctorSelect"
                  className="form-control"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="appointmentDate">
                  Date
                </label>
                <input
                  id="appointmentDate"
                  type="date"
                  className="form-control"
                  min={getTodayDateString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="timeSlot">
                  Time Slot
                </label>
                <select
                  id="timeSlot"
                  className="form-control"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <span className="form-label">Visit Type</span>
                <div className="radio-group">
                  <label
                    className={`radio-option ${visitType === 'in-person' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="visitType"
                      value="in-person"
                      checked={visitType === 'in-person'}
                      onChange={(e) => setVisitType(e.target.value)}
                    />
                    In-person
                  </label>

                  <label className={`radio-option ${visitType === 'video' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="visitType"
                      value="video"
                      checked={visitType === 'video'}
                      onChange={(e) => setVisitType(e.target.value)}
                    />
                    Video (80% fee)
                  </label>
                </div>
              </div>

              <div className="fee-summary">
                <div>
                  <div className="detail-label">Payable Consultation Fee</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {visitType === 'video' ? '20% video consultation discount applied' : 'Standard clinic fee'}
                  </div>
                </div>
                <div className="fee-amount">₹{payableFee}</div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Booking Appointment...' : 'Confirm Booking'}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
