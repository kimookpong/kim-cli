import fs from 'fs';
import path from 'path';

const AUDIT_FILE = path.resolve(process.cwd(), '.kim', 'audit.log');

export const logAudit = (action: string, details: any) => {
  const timestamp = new Date().toISOString();
  const dir = path.dirname(AUDIT_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
  const logEntry = `[${timestamp}] ${action} | ${JSON.stringify(details)}\n`;
  fs.appendFileSync(AUDIT_FILE, logEntry, 'utf8');
};

export const readAuditLog = (lines: number = 10): string => {
  if (!fs.existsSync(AUDIT_FILE)) return 'ไม่มีประวัติ Audit Log';
  
  const content = fs.readFileSync(AUDIT_FILE, 'utf8');
  const allLines = content.trim().split('\n');
  const tail = allLines.slice(-lines);
  
  return tail.join('\n');
};
