#!/usr/bin/env node
import { createServer } from 'http';
import { parse } from 'url';
import { db } from './db.js';
import { randomUUID } from 'crypto';
const PORT = process.env.PORT || 3001;
const server = createServer((req, res) => {
    const { pathname, query } = parse(req.url || '', true);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
        const data = body ? JSON.parse(body) : {};
        try {
            if (pathname === '/api/node/register' && req.method === 'POST') {
                const { name, model, vram_gb, owner_id } = data;
                const id = randomUUID();
                db.prepare(`INSERT INTO nodes (id, owner_id, name, model, vram_gb, status, last_seen) VALUES (?,?,?,?,?,?,strftime('%s','now'))`)
                    .run(id, owner_id || randomUUID(), name, model, vram_gb, 'online');
                db.prepare(`INSERT OR IGNORE INTO wallets (id, user_id) VALUES (?,?)`)
                    .run(randomUUID(), owner_id || 'system');
                res.end(JSON.stringify({ id, status: 'registered' }));
            }
            else if (pathname === '/api/node/heartbeat' && req.method === 'POST') {
                const { id } = data;
                db.prepare(`UPDATE nodes SET last_seen = strftime('%s','now'), status = 'online' WHERE id = ?`).run(id);
                res.end(JSON.stringify({ ok: true }));
            }
            else if (pathname === '/api/task/create' && req.method === 'POST') {
                const { input, requester_id, agent_id } = data;
                const id = randomUUID();
                db.prepare(`INSERT INTO tasks (id, input, requester_id, agent_id, status) VALUES (?,?,?,?,?)`)
                    .run(id, input, requester_id || 'anon', agent_id || null, 'pending');
                res.end(JSON.stringify({ id, status: 'pending' }));
            }
            else if (pathname?.startsWith('/api/task/status/') && req.method === 'GET') {
                const id = pathname.split('/').pop();
                const task = db.prepare(`SELECT * FROM tasks WHERE id = ?`).get(id);
                res.end(JSON.stringify(task || { error: 'not found' }));
            }
            else if (pathname === '/api/wallet/balance' && req.method === 'GET') {
                const user_id = query.user_id || 'anon';
                let wallet = db.prepare(`SELECT * FROM wallets WHERE user_id = ?`).get(user_id);
                if (!wallet) {
                    db.prepare(`INSERT INTO wallets (id, user_id) VALUES (?,?)`).run(randomUUID(), user_id);
                    wallet = db.prepare(`SELECT * FROM wallets WHERE user_id = ?`).get(user_id);
                }
                res.end(JSON.stringify(wallet));
            }
            else if (pathname === '/api/marketplace' && req.method === 'GET') {
                const agents = db.prepare(`SELECT * FROM agents WHERE is_listed = 1`).all();
                res.end(JSON.stringify(agents));
            }
            else if (pathname === '/api/leaderboard' && req.method === 'GET') {
                const nodes = db.prepare(`SELECT name, credits_earned, vram_gb FROM nodes ORDER BY credits_earned DESC LIMIT 10`).all();
                res.end(JSON.stringify({ nodes }));
            }
            else {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'not found' }));
            }
        }
        catch (e) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: e.message }));
        }
    });
});
server.listen(PORT, () => console.log(`Forge registry running on :${PORT}`));
