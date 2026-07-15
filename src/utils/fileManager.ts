import fs from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

const KIM_DIR = path.resolve(process.cwd(), '.kim');
const BACKUP_DIR = path.join(KIM_DIR, 'backup');
const LATEST_BACKUP_INFO = path.join(BACKUP_DIR, 'latest.json');

export const backupFile = async (filePath: string): Promise<void> => {
  const fullPath = path.resolve(process.cwd(), filePath);
  if (!existsSync(fullPath)) return; // Nothing to backup

  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const content = await fs.readFile(fullPath, 'utf8');
  
  const timestamp = Date.now();
  const backupFileName = `${path.basename(filePath)}_${timestamp}.bak`;
  const backupFilePath = path.join(BACKUP_DIR, backupFileName);
  
  await fs.writeFile(backupFilePath, content, 'utf8');
  
  const info = {
    originalPath: fullPath,
    backupPath: backupFilePath,
    timestamp
  };
  await fs.writeFile(LATEST_BACKUP_INFO, JSON.stringify(info), 'utf8');
};

export const restoreLatestBackup = async (): Promise<string> => {
  if (!existsSync(LATEST_BACKUP_INFO)) {
    throw new Error('ไม่พบประวัติการแก้ไขล่าสุด (No backup found)');
  }
  
  const infoRaw = await fs.readFile(LATEST_BACKUP_INFO, 'utf8');
  const info = JSON.parse(infoRaw);
  
  if (!existsSync(info.backupPath)) {
    throw new Error('ไม่พบไฟล์สำรอง (Backup file missing)');
  }

  const backupContent = await fs.readFile(info.backupPath, 'utf8');
  await fs.writeFile(info.originalPath, backupContent, 'utf8');
  
  await fs.unlink(LATEST_BACKUP_INFO);
  
  return `เรียกคืนไฟล์ ${path.basename(info.originalPath)} สำเร็จ`;
};
