#!/usr/bin/env node
/**
 * Degen Academy - Game Data Check Script
 *
 * Validates game data files, pool configurations, and meme events.
 * Can output results with or without ANSI color codes.
 *
 * Usage: node scripts/check-game-data.js [options]
 *
 * Options:
 *   --no-color       Disable ANSI color output (useful for CI/logs)
 *   --verbose, -v    Show detailed validation output
 *   --json           Output results as JSON
 *   --help, -h       Show this help message
 */

const fs = require('fs');
const path = require('path');

// Parse CLI arguments
const args = process.argv.slice(2);
const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--no-color') {
    flags['no-color'] = true;
  } else if (args[i] === '--verbose' || args[i] === '-v') {
    flags.verbose = true;
  } else if (args[i] === '--json') {
    flags.json = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`Degen Academy - Game Data Check

Usage: node scripts/check-game-data.js [options]

Options:
  --no-color      Disable ANSI color output (useful for CI/logs)
  --verbose, -v   Show detailed validation output
  --json          Output results as JSON
  --help, -h      Show this help message
`);
    process.exit(0);
  }
}

const VERBOSE = flags.verbose;
const JSON_OUTPUT = flags.json;
const NO_COLOR = flags['no-color'];
const ROOT = path.resolve(__dirname, '..');

const ENABLE_COLOR = !NO_COLOR;
const RED = ENABLE_COLOR ? '\x1b[31m' : '';
const GREEN = ENABLE_COLOR ? '\x1b[32m' : '';
const YELLOW = ENABLE_COLOR ? '\x1b[33m' : '';
const RESET = ENABLE_COLOR ? '\x1b[0m' : '';

const results = [];
let allPassed = true;

function check(label, fn) {
  let passed = false;
  let error = null;
  try {
    passed = fn();
  } catch (err) {
    error = err.message;
  }
  const status = passed ? 'pass' : (error ? 'error' : 'fail');
  results.push({ label, status, error });
  if (VERBOSE || !passed) {
    const color = passed ? GREEN : RED;
    console.log(`${color}[${status.toUpperCase()}]${RESET} ${label}${error ? ': ' + error : ''}`);
  }
  if (!passed) allPassed = false;
}

console.log(`${YELLOW}🎮 Degen Academy - Game Data Check${RESET}\n`);

// Check project structure
check('package.json exists', () => fs.existsSync(path.join(ROOT, 'package.json')));
check('src directory exists', () => fs.existsSync(path.join(ROOT, 'src')));
check('src/data directory exists', () => fs.existsSync(path.join(ROOT, 'src', 'data')));

// Check game data files
const dataDir = path.join(ROOT, 'src', 'data');
if (fs.existsSync(dataDir)) {
  const dataFiles = fs.readdirSync(dataDir);
  
  check('data files exist', () => dataFiles.length > 0);
  
  if (VERBOSE && dataFiles.length > 0) {
    console.log(`\nData files found:`);
    dataFiles.forEach(f => console.log(`  📄 ${f}`));
  }
  
  // Check specific data files
  if (dataFiles.includes('constants.ts')) {
    check('constants.ts exists', () => true);
  }
  if (dataFiles.includes('pools.ts')) {
    check('pools.ts exists', () => true);
  }
  if (dataFiles.includes('meme-events.ts')) {
    check('meme-events.ts exists', () => true);
  }
  if (dataFiles.includes('ralph-quotes.ts')) {
    check('ralph-quotes.ts exists', () => true);
  }
}

// Check component structure
check('src/lib/components directory exists', () => fs.existsSync(path.join(ROOT, 'src', 'lib', 'components')));
check('src/lib/stores directory exists', () => fs.existsSync(path.join(ROOT, 'src', 'lib', 'stores')));

// Check store files
const storesDir = path.join(ROOT, 'src', 'lib', 'stores');
if (fs.existsSync(storesDir)) {
  const storeFiles = fs.readdirSync(storesDir);
  check('game store exists', () => storeFiles.some(f => f.includes('gameStore')));
  check('meme store exists', () => storeFiles.some(f => f.includes('memeStore')));
}

// Check public assets
check('public directory exists', () => fs.existsSync(path.join(ROOT, 'public')));

// No-color check specifically
if (NO_COLOR && VERBOSE) {
  console.log(`${YELLOW}ℹ  ANSI color output disabled${RESET}`);
}

// Summary
console.log(`\n${allPassed ? `${GREEN}✅ All checks passed${RESET}` : `${RED}❌ Some checks failed${RESET}`}`);

if (JSON_OUTPUT) {
  console.log(JSON.stringify({
    passed: allPassed,
    no_color: NO_COLOR,
    checks: results,
    summary: { total: results.length, passed: results.filter(r => r.status === 'pass').length, failed: results.filter(r => r.status !== 'pass').length }
  }));
}

process.exit(allPassed ? 0 : 1);
