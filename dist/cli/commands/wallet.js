#!/usr/bin/env node
import chalk from 'chalk';
export async function wallet() {
    const REGISTRY = process.env.FORGE_REGISTRY || 'http://localhost:3001';
    const res = await fetch(`${REGISTRY}/api/wallet/balance?user_id=anon`);
    const wallet = await res.json();
    console.log(chalk.cyan('\nForge Wallet'));
    console.log(chalk.dim('─'.repeat(30)));
    console.log(`  Balance:       ${chalk.green(wallet.balance || 0)} credits`);
    console.log(`  Total Earned:  ${wallet.total_earned || 0}`);
    console.log(`  Total Spent:   ${wallet.total_spent || 0}`);
    console.log(chalk.dim('─'.repeat(30) + '\n'));
}
