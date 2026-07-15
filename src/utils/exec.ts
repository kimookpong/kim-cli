import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const executeCommand = async (command: string): Promise<string> => {
  try {
    const { stdout, stderr } = await execAsync(command);
    if (stderr && stderr.trim().length > 0) {
      // In some cases, command writes to stderr but doesn't fail (like git)
      return `${stdout.trim()}\n${stderr.trim()}`;
    }
    return stdout.trim();
  } catch (error: any) {
    // If command fails (e.g. exit code > 0)
    return `[Error]: ${error.message}\n${error.stderr ? error.stderr : ''}`.trim();
  }
};
