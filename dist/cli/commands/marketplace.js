#!/usr/bin/env node
import chalk from 'chalk';
export async function marketplace() {
    const REGISTRY = process.env.FORGE_REGISTRY || 'http://localhost:3001';
    const res = await fetch(`${REGISTRY}/api/marketplace`);
    const agents = await res.json();
    console.log(chalk.cyan('\nThe Guild — Available Companions'));
    console.log(chalk.dim('─'.repeat(40)));
    if (!agents.length) {
        console.log(chalk.dim('  No companions listed yet.'));
        return;
    }
    for (const a of agents) {
        console.log(`  ${chalk.green(a.name)} — ${a.description}`);
        console.log(chalk.dim(`    Cost: ${a.cost_per_minute} credits/min | Hired: ${a.total_hired}x`));
    }
    console.log(chalk.dim('─'.repeat(40) + '\n'));
}
