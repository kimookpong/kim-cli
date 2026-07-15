import fs from 'fs';
import path from 'path';

const SKILLS_DIR = path.resolve(process.cwd(), '.kim', 'skills');
const TEAM_SKILLS_DIR = path.resolve(process.cwd(), '.kim-team', 'skills');

export const getCustomPlugins = (): string[] => {
  const plugins: Set<string> = new Set();
  
  const loadFromDir = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    try {
      const files = fs.readdirSync(dir);
      files
        .filter(f => f.endsWith('.md') || f.endsWith('.txt'))
        .forEach(f => plugins.add(f.replace(/\.(md|txt)$/, '')));
    } catch {}
  };

  loadFromDir(TEAM_SKILLS_DIR); // Team overrides or adds to plugins
  loadFromDir(SKILLS_DIR);      // Local user plugins (higher precedence in loading set, but they overwrite each other in set anyway)

  return Array.from(plugins);
};

export const getPluginPrompt = (pluginName: string): string | null => {
  const extensions = ['.md', '.txt'];
  const dirs = [SKILLS_DIR, TEAM_SKILLS_DIR]; // Prefer local over team

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const ext of extensions) {
      const p = path.join(dir, `${pluginName}${ext}`);
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf8');
      }
    }
  }
  return null;
};
