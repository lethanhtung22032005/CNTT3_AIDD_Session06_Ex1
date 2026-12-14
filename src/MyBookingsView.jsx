import {useCallback, useEffect, useState} from 'react';
import {formatDateVi} from './dateUtils.js';

export default function MyBookingsView({owner = 'Nam', onCancelled}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/bookings?owner=${encodeURIComponent(owner)}`);
      if (!res.ok) throw new Error('Không thể tải lịch đặt');
      const data = await res.json();
      setBookings(data);
    } catch {
      setError('Không thể tải danh sách lịch của tôi');
    } finally {
      setLoading(false);
    }
  }, [owner]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!confirmTarget) return;
    const id = confirmTarget.id;
    setCancellingId(id);
    setError('');
    try {
      const res = await fetch(`/api/bookings/${id}/cancel`, {method: 'PATCH'});
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || 'Không thể hủy lịch');
      } else {
        setBookings((prev) =>
          prev.map((item) => (item.id === id ? {...item, status: 'cancelled'} : item)),
        );
        if (onCancelled) onCancelled();
      }
    } catch {
      setError('Lỗi kết nối máy chủ');
    } finally {
      setCancellingId(null);
      setConfirmTarget(null);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error ? <p className="form-message is-error">{error}</p> : null}

      {loading ? (
        <p className="card-meta">Đang tải lịch...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">Bạn chưa có lịch đặt phòng nào.</div>
      ) : (
        <div className="cards-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status !== 'cancelled';
            return (
              <article key={booking.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVi(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="status-wrap">
                    <span className={`status-badge ${isBooked ? 'is-booked' : 'is-cancelled'}`}>
                      {isBooked ? 'Đã đặt' : 'Đã hủy'}
                    </span>
                  </div>
                </div>
                {isBooked ? (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => setConfirmTarget(booking)}
                      disabled={cancellingId === booking.id}
                    >
                      Hủy lịch
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cancel-dialog-title">
          <div className="modal-card">
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-text">
              Bạn có chắc muốn hủy lịch <strong>{confirmTarget.title}</strong> ({confirmTarget.roomName},{' '}
              {formatDateVi(confirmTarget.date)} · {confirmTarget.startTime}–{confirmTarget.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmTarget(null)}
                disabled={cancellingId !== null}
              >
                Quay lại
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirmCancel}
                disabled={cancellingId !== null}
              >
                {cancellingId !== null ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
