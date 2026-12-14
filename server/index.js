import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    const owner = url.searchParams.get('owner');
    const status = url.searchParams.get('status');
    const conditions = [];
    const params = [];
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (status) {
      conditions.push('b.status = ?');
      params.push(status);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date, b.start_time AS startTime, b.end_time AS endTime, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${where}
         ORDER BY b.date DESC, b.start_time ASC, b.id DESC`,
      )
      .all(...params);
    return send(response, 200, rows);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title?.trim() || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    const info = db
      .prepare("INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')")
      .run(roomId, owner, title.trim(), date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(info.lastInsertRowid)});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const booking = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(id);
    if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    if (booking.status === 'cancelled') {
      return send(response, 200, {ok: true, status: 'cancelled'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return send(response, 200, {ok: true, status: 'cancelled'});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
