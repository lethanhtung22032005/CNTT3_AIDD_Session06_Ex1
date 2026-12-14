import {useEffect, useState} from 'react';
import DateInput from './DateInput.jsx';

export default function BookingForm({rooms, initialRoomId, initialDate, onBooked}) {
  const [form, setForm] = useState({
    roomId: initialRoomId || '1',
    owner: 'Nam',
    title: '',
    date: initialDate || '2026-12-14',
    startTime: '09:00',
    endTime: '10:00',
  });
  const [message, setMessage] = useState(null);
  const [dateError, setDateError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      roomId: initialRoomId ? String(initialRoomId) : prev.roomId,
      date: initialDate || prev.date,
    }));
    setDateError('');
  }, [initialRoomId, initialDate]);

  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((r) => String(r.id) === String(form.roomId))) {
      setForm((prev) => ({...prev, roomId: String(rooms[0].id)}));
    }
  }, [rooms, form.roomId]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (dateError) {
      setMessage({type: 'error', text: dateError});
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setMessage({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
        if (onBooked) onBooked();
      } else {
        setMessage({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setMessage({type: 'error', text: 'Lỗi kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <form className="booking-card" onSubmit={submit}>
        <label className="form-field">
          <span>Phòng</span>
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} (Sức chứa: {room.capacity} người)
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Nội dung</span>
          <input {...field('title')} placeholder="Ví dụ: Họp nhóm tuần" required />
        </label>
        <div className="form-field">
          <span>Ngày</span>
          <DateInput
            value={form.date}
            onChange={(date) => setForm({...form, date})}
            onInvalid={(err) => {
              setDateError(err);
              if (err) setMessage({type: 'error', text: err});
              else setMessage((prev) => (prev?.type === 'error' ? null : prev));
            }}
            hasError={Boolean(dateError)}
            ariaLabel="Ngày đặt phòng"
          />
        </div>
        <div className="form-row">
          <label className="form-field">
            <span>Từ</span>
            <input type="time" {...field('startTime')} required />
          </label>
          <label className="form-field">
            <span>Đến</span>
            <input type="time" {...field('endTime')} required />
          </label>
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>
        {message ? (
          <p className={`form-message ${message.type === 'error' ? 'is-error' : 'is-success'}`} role="status">
            {message.text}
          </p>
        ) : null}
      </form>
    </section>
  );
}
