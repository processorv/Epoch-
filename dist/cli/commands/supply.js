#!/usr/bin/env node
import chalk from 'chalk';
import ora from 'ora';
import { spawn } from 'child_process';
import { detectHardware } from '../../node/gpu-detect.js';
import { isOllamaRunning, ensureModel } from '../../node/ollama.js';
import { randomUUID } from 'crypto';
export async function supply(opts) {
    const spinner = ora('Initializing Forge Supply...').start();
    const REGISTRY = process.env.FORGE_REGISTRY || 'http://localhost:3001';
    const hw = detectHardware();
    const model = opts.model || hw.model;
    spinner.text = 'Checking Ollama...';
    const running = await isOllamaRunning();
    if (!running) {
        spinner.fail('Ollama not running. Starting...');
        const ollama = spawn('ollama', ['serve'], { detached: true, stdio: 'ignore' });
        ollama.unref();
        await new Promise(r => setTimeout(r, 3000));
    }
    spinner.text = `Pulling model: ${model}...`;
    await ensureModel(model);
    spinner.succeed(chalk.green(`Model ${model} ready`));
    const res = await fetch(`${REGISTRY}/api/node/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `node-${randomUUID().slice(0, 8)}`, model, vram_gb: hw.vram_gb })
    });
    const data = await res.json();
    console.log(chalk.cyan('\nForge Supply Online'));
    console.log(chalk.dim(`  Node ID: ${data.id}`));
    console.log(chalk.dim(`  Model: ${model}`));
    console.log(chalk.dim(`  VRAM: ${hw.vram_gb}GB\n`));
    console.log(chalk.green('Earning credits... (Ctrl+C to stop)\n'));
    setInterval(async () => {
        await fetch(`${REGISTRY}/api/node/heartbeat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: data.id })
        });
    }, 30000);
}
