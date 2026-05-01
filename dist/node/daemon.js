#!/usr/bin/env node
import { randomUUID } from 'crypto';
import { detectHardware } from './gpu-detect.js';
import { isOllamaRunning, ensureModel } from './ollama.js';
const REGISTRY = process.env.FORGE_REGISTRY || 'http://localhost:3001';
let nodeId = null;
let heartbeatInterval;
async function registerNode() {
    const hw = detectHardware();
    console.log(`Hardware: ${hw.vram_gb}GB VRAM, Model: ${hw.model}`);
    const running = await isOllamaRunning();
    if (!running) {
        console.error('Ollama not running. Start it with: ollama serve');
        process.exit(1);
    }
    await ensureModel(hw.model);
    const res = await fetch(`${REGISTRY}/api/node/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `node-${randomUUID().slice(0, 8)}`, ...hw })
    });
    const data = await res.json();
    nodeId = data.id;
    console.log(`Node registered: ${nodeId}`);
    startHeartbeat();
}
function startHeartbeat() {
    heartbeatInterval = setInterval(async () => {
        if (!nodeId)
            return;
        await fetch(`${REGISTRY}/api/node/heartbeat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: nodeId })
        });
    }, 30000);
}
registerNode().catch(console.error);
