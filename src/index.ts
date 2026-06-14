#!/usr/bin/env node
import { Command } from 'commander';
import simulate from './commands/simulate';
import graph from './commands/graph';
import register from './commands/register';
import fund from './commands/fund';
import lookup from './commands/lookup';
import config from './commands/config';

const program = new Command();
program.name('depthdrip').description('DepthDrip CLI').version('0.1.0');

program
  .command('simulate')
  .description('Simulate distribution along dependency tree')
  .option('--amount <number>', 'amount to distribute')
  .option('--asset <asset>', 'asset to use (USDC|XLM)')
  .option('--file <path>', 'manifest file')
  .option('--depth <n>', 'max depth', '5')
  .option('--output <fmt>', 'output format (table|json|tree)', 'table')
  .action((opts) => simulate(opts));

program
  .command('graph')
  .description('Render dependency graph')
  .option('--file <path>')
  .option('--depth <n>', 'max depth', '5')
  .option('--format <fmt>', 'ascii|json|dot', 'ascii')
  .action((opts) => graph(opts));

program
  .command('register')
  .description('Register package -> G-address on-chain')
  .option('--package <name>')
  .option('--ecosystem <name>')
  .option('--address <addr>')
  .option('--keypair <path>')
  .action((opts) => register(opts));

program
  .command('fund')
  .description('Execute payments to registered packages')
  .option('--amount <number>')
  .option('--asset <asset>')
  .option('--keypair <path>')
  .option('--dry-run', 'do not submit')
  .option('--file <path>')
  .action((opts) => fund(opts));

program
  .command('lookup')
  .description('Lookup a package in the on-chain registry')
  .option('--package <name>')
  .option('--ecosystem <name>')
  .action((opts) => lookup(opts));

program
  .command('config')
  .description('Edit CLI config (network, contract, rpc)')
  .action(() => config());

void program.parseAsync(process.argv).catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
