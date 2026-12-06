import http from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { rooms, seats, canWalk } from './shared/world.js';

export async function createApp({ development = false, allowedOrigins = [], capacity = 30 } = {}) {
  const vite = development ? await (await import('vite')).createServer({ server: { middlewareMode: true, hmr: {port: Number(process.env.PORT || 3000) + 21000} } }) : null;
  const server = http.createServer((req, res) => {
    if (req.url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ status: 'ok', connections: peers.size })); }
    else if (vite) vite.middlewares(req, res);
    else { res.writeHead(404); res.end('Not found'); }
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048 });
  const peers = new Map();
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/ws' || (allowedOrigins.length && !allowedOrigins.includes(req.headers.origin)) || peers.size >= 180) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); socket.destroy(); return;
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
  });
  const send = (s, data) => { if (s.readyState === WebSocket.OPEN && s.bufferedAmount < 65536) s.send(JSON.stringify(data)); };
  const broadcast = (room, data) => { for (const [s, p] of peers) if (p.room === room) send(s, data); };
  const state = room => broadcast(room, { type: 'state', room, players: [...peers.values()].filter(p => p.room === room).map(({ id, name, room, x, z, seat, color }) => ({ id, name, room, x, z, seat, color })) });
  wss.on('connection', s => {
    const p = { id: randomUUID(), name: '방문자', room: null, x: 0, z: 5, seat: null, color: '#c77f60', lastMove: Date.now(), lastChat: 0, budget: 80, refill: Date.now(), alive: true };
    peers.set(s, p); send(s, { type: 'welcome', id: p.id });
    s.on('pong', () => { p.alive = true; }); s.on('error', () => {});
    s.on('message', raw => {
      const now = Date.now(); p.budget = Math.min(80, p.budget + (now - p.refill) * .04); p.refill = now;
      if (--p.budget < 0) { s.close(1008, 'Rate limit'); return; }
      const error = text => send(s, { type: 'error', text });
      try {
        const m = JSON.parse(raw); if (!m || typeof m !== 'object') return;
        if (m.type === 'join') {
          if (typeof m.room !== 'string' || !Object.hasOwn(rooms,m.room)) return;
          if ([...peers.values()].filter(q => q !== p && q.room === m.room).length >= capacity) return error('이 공간은 가득 찼어요. 잠시 후 다시 시도해 주세요.');
          const old = p.room; p.room = m.room; p.name = typeof m.name === 'string' ? m.name.replace(/[\u0000-\u001f]/g, '').trim().slice(0,16) || '방문자' : '방문자';
          if (/^#[\da-f]{6}$/i.test(m.color)) p.color = m.color;
          p.x = 0; p.z = 5; p.seat = null; p.lastMove = now;
          send(s, { type: 'joined', room: p.room }); if (old) state(old); state(p.room); return;
        }
        if (!p.room) return;
        if (m.type === 'move' && !p.seat && Number.isFinite(m.x) && Number.isFinite(m.z)) {
          const allowance = Math.min(.6, (now - p.lastMove) / 1000 * 4.5 + .025);
          if (Math.hypot(m.x - p.x, m.z - p.z) <= allowance && canWalk(p.room, m.x, m.z)) { p.x = m.x; p.z = m.z; p.lastMove = now; }
        }
        if (m.type === 'seat') {
          if (p.seat) { p.seat = null; send(s, { type: 'seat', seat: null }); state(p.room); return; }
          if (typeof m.seat !== 'string' || !Object.hasOwn(seats[p.room]||{},m.seat)) return;
          const seat = seats[p.room][m.seat];
          if (Math.hypot(p.x - seat.x, p.z - seat.z) > 2.5) return error('조금 더 가까이 다가가 주세요.');
          if ([...peers.values()].some(q => q.room === p.room && q.seat === m.seat)) return error('이미 다른 분이 사용 중이에요.');
          p.seat = m.seat; send(s, { type: 'seat', seat: p.seat }); state(p.room);
        }
        if (m.type === 'chat' && now - p.lastChat >= 800 && typeof m.text === 'string') {
          const text = m.text.trim().slice(0,240); if (!text) return; p.lastChat = now;
          broadcast(p.room, { type: 'chat', id: randomUUID(), playerId: p.id, room: p.room, name: p.name, text, at: now });
        }
      } catch { send(s, { type: 'error', text: '메시지 형식을 확인해 주세요.' }); }
    });
    s.on('close', () => { peers.delete(s); if (p.room) state(p.room); });
  });
  const tick = setInterval(() => { for (const room of new Set([...peers.values()].map(p => p.room).filter(Boolean))) state(room); }, 100);
  const heartbeat = setInterval(() => { for (const [s,p] of peers) { if (!p.alive) s.terminate(); else { p.alive = false; s.ping(); } } }, 30000);
  async function close() { clearInterval(tick); clearInterval(heartbeat); for (const s of peers.keys()) s.terminate(); await new Promise(r => wss.close(r)); await new Promise(r => server.close(r)); await vite?.close(); }
  return { server, close };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const development = process.env.NODE_ENV !== 'production';
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!development && !allowedOrigins.length) throw new Error('ALLOWED_ORIGINS is required in production');
  const app = await createApp({ development, allowedOrigins });
  app.server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('온유 server ready'));
  for (const signal of ['SIGTERM','SIGINT']) process.on(signal, () => app.close().then(() => process.exit(0)));
}
