#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { supply } from './commands/supply.js';
import { run } from './commands/run.js';
import { wallet } from './commands/wallet.js';
import { marketplace } from './commands/marketplace.js';

const program = new Command();

program.name('forge').description('Decentralized AI agent network').version('0.1.0');

program.command('supply').description('Start earning credits with your GPU').option('--model <model>').action(supply);
program.command('run <task>').description('Run a task on the network').option('--agent <id>').action(run);
program.command('wallet').description('Show credit balance').action(wallet);
program.command('marketplace').description('Browse available agents').action(marketplace);

program.parse();
