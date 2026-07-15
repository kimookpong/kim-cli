import fs from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

const KIM_DIR = path.resolve(process.cwd(), '.kim');
const SESSION_FILE = path.join(KIM_DIR, 'session.json');

export const saveSession = async (history: any[]): Promise<void> => {
  await fs.mkdir(KIM_DIR, { recursive: true });
  await fs.writeFile(SESSION_FILE, JSON.stringify(history, null, 2), 'utf8');
};

export const loadSession = async (): Promise<any[]> => {
  if (existsSync(SESSION_FILE)) {
    try {
      const content = await fs.readFile(SESSION_FILE, 'utf8');
      return JSON.parse(content) || [];
    } catch {
      return [];
    }
  }
  return [];
};

export const clearSession = async (): Promise<void> => {
  if (existsSync(SESSION_FILE)) {
    await fs.unlink(SESSION_FILE);
  }
};
