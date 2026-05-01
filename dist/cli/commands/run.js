#!/usr/bin/env node
import chalk from 'chalk';
import ora from 'ora';
import { randomUUID } from 'crypto';
export async function run(task, opts) {
    const REGISTRY = process.env.FORGE_REGISTRY || 'http://localhost:3001';
    const spinner = ora('Submitting task to network...').start();
    const res = await fetch(`${REGISTRY}/api/task/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: task, requester_id: randomUUID(), agent_id: opts.agent })
    });
    const data = await res.json();
    spinner.text = `Task ${data.id.slice(0, 8)} pending...`;
    const poll = setInterval(async () => {
        const r = await fetch(`${REGISTRY}/api/task/status/${data.id}`);
        const task = await r.json();
        if (task.status === 'complete') {
            clearInterval(poll);
            spinner.succeed('Task complete');
            console.log(chalk.green('\n--- Output ---\n'));
            console.log(task.output);
            console.log(chalk.dim('\n-------------'));
            const walletRes = await fetch(`${REGISTRY}/api/wallet/balance?user_id=${task.requester_id}`);
            const wallet = await walletRes.json();
            console.log(chalk.cyan(`\nCredits remaining: ${wallet.balance || 0}`));
        }
        else if (task.status === 'failed') {
            clearInterval(poll);
            spinner.fail('Task failed');
            console.error(task.output);
        }
    }, 2000);
}
