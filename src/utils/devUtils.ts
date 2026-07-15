import fs from 'fs';
import path from 'path';
import { executeCommand } from './exec.js';

export const getNpmScripts = (): Record<string, string> => {
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      return pkg.scripts || {};
    }
  } catch (error) {
    // Return empty if fails to parse or find
  }
  return {};
};

export const getDoctorInfo = async (): Promise<string> => {
  const nodeVersion = await executeCommand('node -v');
  const npmVersion = await executeCommand('npm -v');
  const gitVersion = await executeCommand('git --version');
  
  const envPath = path.resolve(process.cwd(), '.env');
  let hasApiKey = false;
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    if (envContent.includes('NINEROUTER_API_KEY=')) {
      hasApiKey = true;
    }
  }

  return `
ผลการตรวจสอบระบบ (Doctor):
- Node.js: ${nodeVersion.startsWith('[Error]') ? 'Not installed' : nodeVersion}
- NPM: ${npmVersion.startsWith('[Error]') ? 'Not installed' : npmVersion}
- Git: ${gitVersion.startsWith('[Error]') ? 'Not installed' : gitVersion.split('\n')[0]}
- API Key (9router): ${hasApiKey ? 'ตั้งค่าแล้ว ✅' : 'ยังไม่ได้ตั้งค่า ❌'}
`.trim();
};

export const getGitDiffStaged = async (): Promise<string> => {
  const output = await executeCommand('git diff --staged');
  if (output.startsWith('[Error]')) {
    return ''; // either not a git repo or no staged changes error
  }
  return output;
};
