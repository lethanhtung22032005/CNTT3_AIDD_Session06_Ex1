import {useEffect, useState} from 'react';
import DateInput from './DateInput.jsx';

export default function RoomsView({rooms, date, onDateChange, onBookRoom}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/bookings?date=${encodeURIComponent(date)}&status=booked`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải lịch phòng');
        return res.json();
      })
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch(() => {
        if (active) setError('Không thể tải dữ liệu phòng họp');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  const slotsByRoom = (roomId) =>
    bookings
      .filter((b) => b.roomId === roomId)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>
      <div className="toolbar">
        <DateInput
          prefix="Ngày:"
          value={date}
          onChange={onDateChange}
          onInvalid={setDateError}
          hasError={Boolean(dateError)}
          className="date-pill"
          ariaLabel="Ngày xem phòng họp"
        />
        {dateError ? <p className="form-message is-error" role="alert">{dateError}</p> : null}
      </div>

      {error ? <p className="form-message is-error">{error}</p> : null}

      <div className="cards-grid">
        {rooms.map((room) => {
          const roomBookings = slotsByRoom(room.id);
          return (
            <article key={room.id} className="card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {loading ? (
                    <p className="card-meta">Đang tải lịch...</p>
                  ) : roomBookings.length === 0 ? (
                    <p className="slot-text">Còn trống cả ngày</p>
                  ) : (
                    roomBookings.map((b) => (
                      <p key={b.id} className="slot-text">
                        {b.startTime}–{b.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, date)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
