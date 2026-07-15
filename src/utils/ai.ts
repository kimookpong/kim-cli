import { google } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { streamText, generateText, tool, ModelMessage } from 'ai';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';
import { executeCommand } from './exec.js';
import { getWorkspaceContext } from './devUtils.js';
import { backupFile } from './fileManager.js';
import { logAudit } from './auditLogger.js';

const ninerouter = createOpenAI({
  baseURL: 'http://localhost:20128/v1',
  apiKey: process.env.NINEROUTER_API_KEY || 'sk-dummy',
});

export const askAI = async (
  messages: ModelMessage[],
  modelString: string,
  onChunk: (text: string) => void,
  onRequestPermission?: (toolName: string, args: any) => Promise<boolean>
) => {
  const [provider, modelName] = modelString.split(':');
  
  if (provider === 'google' && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    onChunk('[Error]: ไม่พบ GOOGLE_GENERATIVE_AI_API_KEY ใน Environment โปรดตั้งค่าในไฟล์ .env');
    return;
  }
  
  if (provider === '9router' && !process.env.NINEROUTER_API_KEY) {
    // If it's local, maybe key is not strict, but we check anyway.
    // If we want to allow empty, we can skip this check.
  }

  let aiModel: any;
  if (provider === 'google') {
    aiModel = google(modelName || 'gemini-2.5-flash');
  } else if (provider === '9router') {
    aiModel = ninerouter(modelName || 'default');
  } else {
    onChunk(`[Error]: ไม่รู้จัก Provider "${provider}" (รองรับ google, 9router)`);
    return;
  }

  const workspaceContext = await getWorkspaceContext();

  try {
    const result = streamText({
      model: aiModel,
      messages,
      system: `You are an Autonomous AI Developer Assistant named KIM CLI.
Always communicate in Thai.
You have access to the user's local workspace via TOOLS.
You MUST use these tools to answer the user's request.

CRITICAL RULES FOR TOOLS:
1. DO NOT tell the user what you are going to do (e.g. "ผมจะวิเคราะห์ให้ครับ..."). INSTEAD, IMMEDIATELY invoke the required tool (e.g. listDirectory or readFile).
2. NEVER guess the contents of files or directories. ALWAYS use tools to read them first.
3. If the user asks you to analyze a folder, you MUST call listDirectory BEFORE responding with any text.
4. You can call multiple tools in sequence to achieve the goal.
Be concise and agentic. Do the actual work first, then explain the results.

${workspaceContext}`,
      tools: {
        readFile: tool({
          description: 'Read the contents of a file in the workspace',
          parameters: z.object({
            filePath: z.string().describe('The relative path to the file to read, e.g. "src/index.tsx"'),
          }),
          execute: async (args: any) => {
            const filePath = args.filePath;
            try {
              const fullPath = path.resolve(process.cwd(), filePath);
              const content = await fs.readFile(fullPath, 'utf8');
              return `Contents of ${filePath}:\n\n${content}`;
            } catch (err: any) {
              return `Error reading file ${filePath}: ${err.message}`;
            }
          },
        } as any),
        listDirectory: tool({
          description: 'List files and directories in a given path',
          parameters: z.object({
            dirPath: z.string().describe('The relative path to the directory, use "." for current directory'),
          }),
          execute: async (args: any) => {
            const dirPath = args.dirPath;
            try {
              const fullPath = path.resolve(process.cwd(), dirPath);
              const files = await fs.readdir(fullPath);
              return `Files in ${dirPath}:\n${files.join('\n')}`;
            } catch (err: any) {
              return `Error listing directory ${dirPath}: ${err.message}`;
            }
          },
        } as any),
        writeFile: tool({
          description: 'Write content to a file in the workspace',
          parameters: z.object({
            filePath: z.string().describe('The relative path to the file to write to'),
            content: z.string().describe('The content to write to the file'),
          }),
          execute: async (args: any) => {
            if (onRequestPermission) {
              const allowed = await onRequestPermission('writeFile', args);
              if (!allowed) return `[User Denied]: ผู้ใช้ไม่อนุญาตให้เขียนไฟล์ ${args.filePath}`;
            }
            const { filePath, content } = args;
            try {
              await backupFile(filePath);
              const fullPath = path.resolve(process.cwd(), filePath);
              await fs.mkdir(path.dirname(fullPath), { recursive: true });
              await fs.writeFile(fullPath, content, 'utf8');
              logAudit('writeFile', { filePath, contentLength: content.length });
              return `Successfully wrote to ${filePath}`;
            } catch (err: any) {
              return `Error writing to file ${filePath}: ${err.message}`;
            }
          },
        } as any),
        runCommand: tool({
          description: 'Execute a terminal command in the workspace',
          parameters: z.object({
            command: z.string().describe('The terminal command to run, e.g. "npm run build" or "tsc"'),
          }),
          execute: async (args: any) => {
            if (onRequestPermission) {
              const allowed = await onRequestPermission('runCommand', args);
              if (!allowed) return `[User Denied]: ผู้ใช้ไม่อนุญาตให้รันคำสั่ง ${args.command}`;
            }
            const command = args.command;
            try {
              const output = await executeCommand(command);
              logAudit('runCommand', { command });
              return `Command output:\n${output}`;
            } catch (err: any) {
              return `Error running command "${command}": ${err.message}`;
            }
          },
        } as any),
      },
      // @ts-ignore
      maxSteps: 5,
    });

    for await (const chunk of result.fullStream) {
      if (chunk.type === 'text-delta') {
        onChunk(chunk.text);
      } else if (chunk.type === 'tool-call') {
        onChunk(`\n[System: กำลังเรียกใช้เครื่องมือ ${chunk.toolName}...]\n`);
      } else if (chunk.type === 'tool-result') {
        onChunk(`\n[System: เครื่องมือ ${chunk.toolName} ทำงานเสร็จสิ้น]\n`);
      }
    }
  } catch (error: any) {
    onChunk(`\n[Error]: การเชื่อมต่อกับ AI ล้มเหลว (${error.message})`);
  }
};

export const generateAICommitMessage = async (diff: string, modelString: string): Promise<string> => {
  const [provider, modelName] = modelString.split(':');
  
  let aiModel: any;
  if (provider === 'google') {
    aiModel = google(modelName || 'gemini-2.5-flash');
  } else if (provider === '9router') {
    aiModel = ninerouter(modelName || 'default');
  } else {
    throw new Error(`ไม่รู้จัก Provider "${provider}"`);
  }

  try {
    const result = await generateText({
      model: aiModel,
      system: `You are an expert developer. You are given a git diff. Your job is to generate a concise, conventional commit message in Thai.
Do NOT include explanations, markdown blocks, or quotes. Output ONLY the raw commit message string.
Example: feat: เพิ่มระบบล็อกอินด้วย Google`,
      prompt: diff,
    });
    return result.text.trim();
  } catch (error: any) {
    throw new Error(`การเชื่อมต่อกับ AI ล้มเหลว (${error.message})`);
  }
};
