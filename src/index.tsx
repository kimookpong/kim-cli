#!/usr/bin/env node
import 'dotenv/config';
import React, { useState } from 'react';
import { render } from 'ink';
import { Command } from 'commander';
import { App } from './ui/App.js';
import { Setup } from './ui/Setup.js';
import chalk from 'chalk';

const Wrapper = () => {
  const [setupComplete, setSetupComplete] = useState(false);

  if (!setupComplete) {
    return <Setup onComplete={() => setSetupComplete(true)} />;
  }

  return <App />;
};

const program = new Command();

program
  .name('kimcli')
  .description('Thai-first AI Developer CLI')
  .version('1.0.0');

// Handle CLI args vs Interactive Mode
program.parse(process.argv);

if (program.args.length === 0) {
  // Clear the terminal completely to simulate a new terminal session
  process.stdout.write('\x1b[2J\x1b[3J\x1b[H');
  
  // Render the Ink App
  render(<Wrapper />);
} else {
  // We can handle one-off commands here in the future
  console.log(chalk.red('กรุณารัน kimcli โดยไม่มีอาร์กิวเมนต์เพื่อเข้าสู่ Interactive Mode'));
}
