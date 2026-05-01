import { runOllama } from './ollama.js';
import { db } from '../registry/db.js';
import { randomUUID } from 'crypto';
export async function executeTask(taskId, model) {
    const task = db.prepare(`SELECT * FROM tasks WHERE id = ?`).get(taskId);
    if (!task)
        throw new Error('Task not found');
    db.prepare(`UPDATE tasks SET status = 'running', started_at = strftime('%s','now') WHERE id = ?`).run(taskId);
    try {
        const output = await runOllama(model, task.input);
        db.prepare(`UPDATE tasks SET status = 'complete', output = ?, completed_at = strftime('%s','now') WHERE id = ?`)
            .run(output, taskId);
        const minutes = Math.ceil(output.length / 500);
        const credits = minutes;
        db.prepare(`UPDATE nodes SET credits_earned = credits_earned + ? WHERE id = ?`).run(credits, task.node_id);
        db.prepare(`UPDATE wallets SET balance = balance + ?, total_earned = total_earned + ?, updated_at = strftime('%s','now') WHERE user_id = (SELECT owner_id FROM nodes WHERE id = ?)`).run(credits, credits, task.node_id);
        db.prepare(`INSERT INTO transactions (id, to_wallet_id, amount, type, description, task_id) VALUES (?, (SELECT id FROM wallets WHERE user_id = (SELECT owner_id FROM nodes WHERE id = ?)), ?, 'earned', 'task completion', ?)`)
            .run(randomUUID(), task.node_id, credits, taskId);
        return output;
    }
    catch (e) {
        db.prepare(`UPDATE tasks SET status = 'failed', output = ? WHERE id = ?`).run(e.message, taskId);
        throw e;
    }
}
