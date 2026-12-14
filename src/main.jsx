import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';
import {getTodayIso} from './dateUtils.js';
import './styles.css';

const TABS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [rooms, setRooms] = useState([]);
  const [roomsDate, setRoomsDate] = useState(getTodayIso);
  const [bookingPrefill, setBookingPrefill] = useState({roomId: '1', date: getTodayIso()});

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => setRooms([]));
  }, []);

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId: String(roomId), date});
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="top-nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`nav-link ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'book' ? (
          <BookingForm
            rooms={rooms}
            initialRoomId={bookingPrefill.roomId}
            initialDate={bookingPrefill.date}
          />
        ) : null}
        {activeTab === 'rooms' ? (
          <RoomsView
            rooms={rooms}
            date={roomsDate}
            onDateChange={setRoomsDate}
            onBookRoom={handleBookRoom}
          />
        ) : null}
        {activeTab === 'my-bookings' ? <MyBookingsView owner="Nam" /> : null}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
