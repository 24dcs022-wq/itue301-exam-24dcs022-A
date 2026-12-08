const STATUS_CLASS_MAP = {
  booked: 'status-booked',
  'checked-in': 'status-checked-in',
  'in-consultation': 'status-in-consultation',
  completed: 'status-completed',
  cancelled: 'status-cancelled',
};

const formatDateDDMMYYYY = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'N/A';
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusClass = STATUS_CLASS_MAP[status] || 'status-cancelled';

  return (
    <article className="card appointment-card">
      <div className="appointment-header">
        <div>
          <div className="appointment-no">{appointmentNo}</div>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className={`status-badge ${statusClass}`}>{status}</span>
        </div>
      </div>

      <div className="appointment-details">
        <div>
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {visitType}
          </span>
        </div>
        <div>
          <span className="detail-label">Consultation Fee</span>
          <span className="detail-value">₹{fee}</span>
        </div>
      </div>

      <div className="appointment-footer">
        <span className="detail-label">
          {status === 'booked' ? 'Eligible for cancellation' : 'No actions available'}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
