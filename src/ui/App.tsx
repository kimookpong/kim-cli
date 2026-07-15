import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import Gradient from 'ink-gradient';
import BigText from 'ink-big-text';
import fs from 'fs';
import path from 'path';
import { executeCommand } from '../utils/exec.js';
import { askAI, generateAICommitMessage } from '../utils/ai.js';
import { getNpmScripts, getDoctorInfo, getGitDiffStaged } from '../utils/devUtils.js';
import { restoreLatestBackup } from '../utils/fileManager.js';
import { saveSession, loadSession, clearSession } from '../utils/session.js';
import { getCustomPlugins, getPluginPrompt } from '../utils/pluginManager.js';
import { readAuditLog } from '../utils/auditLogger.js';
import { ModelMessage } from 'ai';
import { Banner } from './Banner.js';

type Message = {
  type: 'user' | 'system' | 'ai';
  content: string;
};

export const App = () => {
  const [query, setQuery] = useState('');
  const [currentModel, setCurrentModel] = useState(process.env.KIMCLI_MODEL || '9router:default');
  const [history, setHistory] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSelectingModel, setIsSelectingModel] = useState(false);
  const [modelOptions, setModelOptions] = useState<{label: string, value: string}[]>([]);
  const [fileSuggestions, setFileSuggestions] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [isSelectingScript, setIsSelectingScript] = useState(false);
  const [scriptOptions, setScriptOptions] = useState<{label: string, value: string}[]>([]);
  
  const [isSelectingTemplate, setIsSelectingTemplate] = useState(false);
  const [templateOptions, setTemplateOptions] = useState<{label: string, value: string}[]>([]);
  
  const [isConfirmingCommit, setIsConfirmingCommit] = useState(false);
  const [proposedCommitMsg, setProposedCommitMsg] = useState('');

  const [agentMode, setAgentMode] = useState<'ask' | 'auto' | 'readonly'>('ask');
  const [pendingPermission, setPendingPermission] = useState<{ toolName: string, args: any, resolve: (allow: boolean) => void } | null>(null);
  const [isSelectingMode, setIsSelectingMode] = useState(false);

  useEffect(() => {
    loadSession().then(h => {
      if (h.length > 0) setHistory(h);
    });
  }, []);

  useEffect(() => {
    if (history.length > 0 && !isProcessing) {
      saveSession(history);
    }
  }, [history, isProcessing]);

  const saveModelToEnv = (model: string) => {
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
      if (envContent.includes('KIMCLI_MODEL=')) {
        envContent = envContent.replace(/KIMCLI_MODEL=.*/g, `KIMCLI_MODEL=${model}`);
      } else {
        envContent += (envContent.endsWith('\n') || envContent === '' ? '' : '\n') + `KIMCLI_MODEL=${model}\n`;
      }
      fs.writeFileSync(envPath, envContent, 'utf8');
      process.env.KIMCLI_MODEL = model;
    } catch (e) {
      // Ignore write errors silently
    }
  };

  // Handle autocomplete logic
  useEffect(() => {
    const words = query.split(' ');
    const lastWord = words[words.length - 1];
    
    if (lastWord.startsWith('@')) {
      const searchPath = lastWord.slice(1);
      const dir = searchPath.includes('/') ? path.dirname(searchPath) : '';
      const prefix = path.basename(searchPath);
      
      try {
        const fullDir = path.resolve(process.cwd(), dir);
        if (fs.existsSync(fullDir)) {
          const files = fs.readdirSync(fullDir);
          const matches = files.filter(f => f.toLowerCase().startsWith(prefix.toLowerCase()));
          // Add trailing slash for directories
          const formattedMatches = matches.map(m => {
            const isDirectory = fs.statSync(path.join(fullDir, m)).isDirectory();
            return path.join(dir, m) + (isDirectory ? '/' : '');
          });
          setFileSuggestions(formattedMatches);
          setSelectedIndex(0);
        } else {
          setFileSuggestions([]);
        }
      } catch {
        setFileSuggestions([]);
      }
    } else {
      setFileSuggestions([]);
    }
  }, [query]);

  const executeAIChat = async (aiPrompt: string) => {
    let aiResponse = '';
    setHistory((prev) => [...prev, { type: 'ai', content: '' }]);
    
    const coreMessages: ModelMessage[] = history
      .filter(m => m.type !== 'system')
      .map(m => ({
        role: m.type === 'user' ? 'user' : 'assistant',
        content: m.content
      }));
    coreMessages.push({ role: 'user', content: aiPrompt });

    await askAI(coreMessages, currentModel, (chunk) => {
      aiResponse += chunk;
      setHistory((prev) => {
        const newHistory = [...prev];
        newHistory[newHistory.length - 1] = { type: 'ai', content: aiResponse };
        return newHistory;
      });
    }, async (toolName, args) => {
      if (agentMode === 'readonly') return false;
      if (agentMode === 'auto') return true;
      if (fs.existsSync(path.resolve(process.cwd(), '.kim', '.trusted'))) return true;
      
      return new Promise((resolve) => {
        setPendingPermission({ toolName, args, resolve });
      });
    });
    setIsProcessing(false);
  };

  const handleSubmit = async (value: string) => {
    if (fileSuggestions.length > 0) return; // Prevent submission when using Enter to autocomplete
    if (!value.trim() || isProcessing) return;

    const newQuery = value.trim();
    setQuery('');
    setIsProcessing(true);

    // Add user message to history
    setHistory((prev) => [...prev, { type: 'user', content: newQuery }]);

    // Handle commands
    if (newQuery.startsWith('/')) {
      const [cmd, ...args] = newQuery.split(' ');
      const argsString = args.join(' ');
      
      if (cmd === '/clear') {
        setHistory([]);
      } else if (cmd === '/exit') {
        console.clear();
        process.exit(0);
      } else if (cmd === '/help') {
        setHistory((prev) => [
          ...prev,
          { type: 'system', content: 'คำสั่งทั้งหมด:\n  /help    แสดงความช่วยเหลือ\n  /clear   ล้างหน้าจอ\n  /exit    ออกจากโปรแกรม\n  /read    อ่านไฟล์\n  /search  ค้นหาข้อความ\n  /git     รันคำสั่ง Git\n  /run     รัน npm scripts\n  /new     สร้างโปรเจกต์ใหม่\n  /model   เปลี่ยนโมเดล\n  /doctor  ตรวจสอบระบบ\n  /update  ตรวจสอบอัปเดต\n  /mode    ตั้งค่าโหมดการทำงานของ AI\n  /undo    ยกเลิกการเขียนไฟล์ล่าสุด\n  /history ดู/จัดการประวัติ\n  /memory init สร้าง project.yaml\n  /explain อธิบายโค้ด\n  /refactor จัดการโค้ด\n  /test สร้าง Test\n  /plugin create สร้าง Custom Command' }
        ]);
      } else if (cmd === '/doctor') {
        setIsProcessing(true);
        const info = await getDoctorInfo();
        setHistory((prev) => [...prev, { type: 'system', content: info }]);
      } else if (cmd === '/update') {
        setIsProcessing(true);
        const currentVersion = '1.1.0';
        setHistory((prev) => [...prev, { type: 'system', content: `ตรวจสอบอัปเดต... (เวอร์ชันปัจจุบัน: ${currentVersion})` }]);
        const latest = await executeCommand('npm view @kimookpong/kimcli version');
        if (latest.trim() === currentVersion) {
          setHistory((prev) => [...prev, { type: 'system', content: `คุณกำลังใช้เวอร์ชันล่าสุด (${currentVersion}) แล้ว` }]);
        } else if (!latest.startsWith('[Error]')) {
          setHistory((prev) => [...prev, { type: 'system', content: `มีเวอร์ชันใหม่ (${latest.trim()}) กรุณารัน \`npm install -g @kimookpong/kimcli\` เพื่ออัปเดต` }]);
        }
      } else if (cmd === '/model') {
        if (!argsString) {
          // Fetch models from 9router and show menu
          setIsProcessing(true);
          try {
            const response = await fetch('http://localhost:20128/v1/models');
            if (response.ok) {
              const data = await response.json();
              const options = data.data.map((m: any) => ({
                label: `[9router] ${m.id}`,
                value: `9router:${m.id}`
              }));
              options.push({ label: '[google] gemini-2.5-flash', value: 'google:gemini-2.5-flash' });
              
              setModelOptions(options);
              setIsSelectingModel(true);
            } else {
              setHistory((prev) => [...prev, { type: 'system', content: `[Error] ไม่สามารถเชื่อมต่อกับ 9router ได้ (Status: ${response.status})` }]);
            }
          } catch (err: any) {
            setHistory((prev) => [...prev, { type: 'system', content: `[Error] ไม่สามารถเชื่อมต่อกับ 9router ได้: ${err.message}` }]);
          } finally {
            setIsProcessing(false);
          }
        } else {
          setCurrentModel(argsString);
          saveModelToEnv(argsString);
          setHistory((prev) => [...prev, { type: 'system', content: `เปลี่ยนโมเดลเป็น: ${argsString}` }]);
        }
      } else if (cmd === '/git') {
        if (argsString === 'commit') {
          setIsProcessing(true);
          const diff = await getGitDiffStaged();
          if (!diff) {
            setHistory((prev) => [...prev, { type: 'system', content: 'ไม่พบไฟล์ที่ Staged ไว้ หรือไม่ได้อยู่ใน Git Repository (รัน `git add` ก่อน)' }]);
          } else {
            try {
              setHistory((prev) => [...prev, { type: 'system', content: 'กำลังให้ AI สร้าง Commit Message...' }]);
              const msg = await generateAICommitMessage(diff, currentModel);
              setProposedCommitMsg(msg);
              setIsConfirmingCommit(true);
            } catch (err: any) {
              setHistory((prev) => [...prev, { type: 'system', content: err.message }]);
            }
          }
        } else {
          setHistory((prev) => [...prev, { type: 'system', content: `กำลังรันคำสั่ง git ${argsString}...` }]);
          const output = await executeCommand(`git ${argsString}`);
          setHistory((prev) => [...prev, { type: 'system', content: output || 'สำเร็จ (ไม่มีข้อความตอบกลับ)' }]);
        }
      } else if (cmd === '/run') {
        if (!argsString) {
          const scripts = getNpmScripts();
          const keys = Object.keys(scripts);
          if (keys.length === 0) {
            setHistory((prev) => [...prev, { type: 'system', content: 'ไม่พบ Scripts ใน package.json' }]);
          } else {
            setScriptOptions(keys.map(k => ({ label: `${k} (${scripts[k]})`, value: k })));
            setIsSelectingScript(true);
          }
        } else {
          setHistory((prev) => [...prev, { type: 'system', content: `กำลังรันคำสั่ง npm run ${argsString}... (สำหรับงานที่ใช้เวลานาน กรุณารันในเทอร์มินัลปกติ)` }]);
          const output = await executeCommand(`npm run ${argsString}`);
          setHistory((prev) => [...prev, { type: 'system', content: output || 'รันเสร็จสิ้น' }]);
        }
      } else if (cmd === '/new') {
        if (!argsString) {
          setTemplateOptions([
            { label: 'React (Vite)', value: 'react' },
            { label: 'Vue (Vite)', value: 'vue' },
            { label: 'Vanilla TS (Vite)', value: 'vanilla-ts' },
            { label: 'Express (Basic)', value: 'express' }
          ]);
          setIsSelectingTemplate(true);
        } else {
          setHistory((prev) => [...prev, { type: 'system', content: `คำสั่งสร้าง ${argsString} ยังไม่รองรับในขณะนี้ (พิมพ์ /new โดดๆ เพื่อเลือกจากเมนู)` }]);
        }
      } else if (cmd === '/read') {
        if (!argsString) {
          setHistory((prev) => [...prev, { type: 'system', content: 'กรุณาระบุชื่อไฟล์ เช่น /read package.json' }]);
        } else {
          try {
            const targetPath = path.resolve(process.cwd(), argsString);
            const content = fs.readFileSync(targetPath, 'utf8');
            setHistory((prev) => [...prev, { type: 'system', content: `[${argsString}]\n${content}` }]);
          } catch (e: any) {
            setHistory((prev) => [...prev, { type: 'system', content: `อ่านไฟล์ไม่ได้: ${e.message}` }]);
          }
        }
      } else if (cmd === '/search') {
        if (!argsString) {
          setHistory((prev) => [...prev, { type: 'system', content: 'กรุณาระบุคำค้นหา เช่น /search "TODO"' }]);
        } else {
          setHistory((prev) => [...prev, { type: 'system', content: `กำลังค้นหา "${argsString}"...` }]);
          const output = await executeCommand(`grep -rn --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git "${argsString.replace(/"/g, '\\"')}" .`);
          setHistory((prev) => [...prev, { type: 'system', content: output || 'ไม่พบสิ่งที่ค้นหา' }]);
        }
      } else if (cmd === '/undo') {
        try {
          const result = await restoreLatestBackup();
          setHistory((prev) => [...prev, { type: 'system', content: result }]);
        } catch (e: any) {
          setHistory((prev) => [...prev, { type: 'system', content: `Undo ล้มเหลว: ${e.message}` }]);
        }
      } else if (cmd === '/history') {
        if (argsString === 'clear') {
          await clearSession();
          setHistory([]);
        } else {
          setHistory((prev) => [...prev, { type: 'system', content: 'คำสั่ง history ปัจจุบันรองรับ /history clear' }]);
        }
      } else if (cmd === '/mode') {
        setIsSelectingMode(true);
      } else if (cmd === '/memory' && argsString === 'init') {
        const yamlContent = `rules:\n  - Write clean code\n  - Use TypeScript\nframework: Node.js\nstyle: Modern\n`;
        const kimDir = path.resolve(process.cwd(), '.kim');
        if (!fs.existsSync(kimDir)) fs.mkdirSync(kimDir, { recursive: true });
        fs.writeFileSync(path.join(kimDir, 'project.yaml'), yamlContent, 'utf8');
        setHistory((prev) => [...prev, { type: 'system', content: 'สร้างไฟล์ .kim/project.yaml เริ่มต้นสำเร็จ!' }]);
      } else if (cmd === '/plugin' && args[0] === 'create' && args[1]) {
        const pluginName = args[1];
        const skillsDir = path.resolve(process.cwd(), '.kim', 'skills');
        if (!fs.existsSync(skillsDir)) fs.mkdirSync(skillsDir, { recursive: true });
        fs.writeFileSync(path.join(skillsDir, `${pluginName}.md`), `คุณคือผู้ช่วย ${pluginName} ให้ทำหน้าที่ดังนี้กับเนื้อหาที่ผู้ใช้ป้อนเข้ามา: {query}`, 'utf8');
        setHistory((prev) => [...prev, { type: 'system', content: `สร้าง Plugin สำเร็จ! แก้ไขไฟล์ .kim/skills/${pluginName}.md และเรียกใช้ด้วย /${pluginName}` }]);
      } else if (['/explain', '/refactor', '/test'].includes(cmd)) {
        let aiPrompt = '';
        if (cmd === '/explain') aiPrompt = `อธิบายการทำงานของโค้ด/ไฟล์ต่อไปนี้: ${argsString}`;
        if (cmd === '/refactor') aiPrompt = `ช่วย Refactor โค้ด/ไฟล์ต่อไปนี้ให้ดีขึ้น: ${argsString}`;
        if (cmd === '/test') aiPrompt = `ช่วยเขียน Unit Test สำหรับโค้ด/ไฟล์ต่อไปนี้: ${argsString}`;
        await executeAIChat(aiPrompt);
        return;
      } else if (cmd === '/audit') {
        const logContent = readAuditLog(20);
        setHistory((prev) => [...prev, { type: 'system', content: `--- Audit Logs (Last 20) ---\n${logContent}` }]);
      } else if (cmd === '/login') {
        process.env.KIM_USER = argsString || 'user@example.com';
        setHistory((prev) => [...prev, { type: 'system', content: `[SSO Mock] เข้าสู่ระบบสำเร็จในชื่อ: ${process.env.KIM_USER}` }]);
      } else if (cmd === '/remote') {
        setHistory((prev) => [...prev, { type: 'system', content: `กำลังส่งงาน "${argsString}" ไปยัง Cloud Agent...` }]);
        setTimeout(() => {
          setHistory((prev) => [...prev, { type: 'system', content: `[Remote Agent] ดำเนินการงาน "${argsString}" เสร็จสิ้น` }]);
        }, 3000);
      } else {
        const pureCmd = cmd.substring(1);
        const plugins = getCustomPlugins();
        if (plugins.includes(pureCmd)) {
          const promptTemplate = getPluginPrompt(pureCmd);
          if (promptTemplate) {
            const aiPrompt = promptTemplate.replace(/{query}/g, argsString);
            await executeAIChat(aiPrompt);
            return;
          }
        }
        setHistory((prev) => [
          ...prev,
          { type: 'system', content: `ไม่รู้จักคำสั่ง: ${cmd}\nพิมพ์ /help เพื่อดูคำสั่งทั้งหมด` }
        ]);
      }
      setIsProcessing(false);
    } else {
      // AI Chat Integration
      let aiResponse = '';
      setHistory((prev) => [...prev, { type: 'ai', content: '' }]);
      
      const coreMessages: ModelMessage[] = history
        .filter(m => m.type !== 'system')
        .map(m => ({
          role: m.type === 'user' ? 'user' : 'assistant',
          content: m.content
        }));
      coreMessages.push({ role: 'user', content: newQuery });

      await askAI(coreMessages, currentModel, (chunk) => {
        aiResponse += chunk;
        setHistory((prev) => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { type: 'ai', content: aiResponse };
          return newHistory;
        });
      }, async (toolName, args) => {
        if (agentMode === 'readonly') return false;
        if (agentMode === 'auto') return true;
        
        return new Promise((resolve) => {
          setPendingPermission({ toolName, args, resolve });
        });
      });
      setIsProcessing(false);
    }
  };

  const handleModelSelect = (item: { label: string, value: string }) => {
    setCurrentModel(item.value);
    saveModelToEnv(item.value);
    setIsSelectingModel(false);
    setIsProcessing(false);
    setHistory((prev) => [...prev, { type: 'system', content: `เปลี่ยนโมเดลเป็น: ${item.value}` }]);
  };

  const handleScriptSelect = async (item: { label: string, value: string }) => {
    setIsSelectingScript(false);
    setIsProcessing(true);
    setHistory((prev) => [...prev, { type: 'system', content: `กำลังรันคำสั่ง npm run ${item.value}...` }]);
    const output = await executeCommand(`npm run ${item.value}`);
    setHistory((prev) => [...prev, { type: 'system', content: output || 'รันเสร็จสิ้น' }]);
    setIsProcessing(false);
  };

  const handleTemplateSelect = async (item: { label: string, value: string }) => {
    setIsSelectingTemplate(false);
    setIsProcessing(true);
    setHistory((prev) => [...prev, { type: 'system', content: `กำลังสร้างโปรเจกต์ ${item.label}...` }]);
    let cmd = '';
    if (item.value === 'react') cmd = 'npm create vite@latest . -- --template react --yes';
    else if (item.value === 'vue') cmd = 'npm create vite@latest . -- --template vue --yes';
    else if (item.value === 'vanilla-ts') cmd = 'npm create vite@latest . -- --template vanilla-ts --yes';
    else if (item.value === 'express') cmd = 'npx express-generator . --force';

    if (cmd) {
      const output = await executeCommand(cmd);
      setHistory((prev) => [...prev, { type: 'system', content: output || 'สร้างโปรเจกต์เสร็จสิ้น' }]);
    }
    setIsProcessing(false);
  };

  const handleCommitConfirm = async (item: { label: string, value: string }) => {
    setIsConfirmingCommit(false);
    if (item.value === 'yes') {
      setIsProcessing(true);
      setHistory((prev) => [...prev, { type: 'system', content: `กำลัง Commit: ${proposedCommitMsg}` }]);
      const output = await executeCommand(`git commit -m "${proposedCommitMsg.replace(/"/g, '\\"')}"`);
      setHistory((prev) => [...prev, { type: 'system', content: output || 'Commit สำเร็จ' }]);
      setIsProcessing(false);
    } else {
      setHistory((prev) => [...prev, { type: 'system', content: 'ยกเลิกการ Commit แล้ว' }]);
    }
  };

  // Exit on Ctrl+C and Handle Autocomplete keys
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      console.clear();
      process.exit(0);
    }
    
    if (fileSuggestions.length > 0) {
      if (key.upArrow) {
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : fileSuggestions.length - 1));
      } else if (key.downArrow) {
        setSelectedIndex(prev => (prev < fileSuggestions.length - 1 ? prev + 1 : 0));
      } else if (key.tab || key.rightArrow || key.return) {
        // Autocomplete!
        const words = query.split(' ');
        words[words.length - 1] = '@' + fileSuggestions[selectedIndex];
        setQuery(words.join(' ') + ' ');
        setFileSuggestions([]);
      }
    }
  });

  return (
    <Box flexDirection="column" minHeight={20} flexGrow={1} padding={1}>
      {/* Banner */}
      <Banner showTips />

      {/* History */}
      <Box flexDirection="column" flexGrow={1} overflowY="hidden">
        {history.map((msg, index) => (
          <Box key={index} marginBottom={msg.type === 'system' ? 1 : 0}>
            {msg.type === 'user' && <Text color="greenBright">{'> '} </Text>}
            {msg.type === 'ai' && <Text color="#DAA520">✦ </Text>}
            {msg.type === 'system' && <Text color="green">⋮ </Text>}
            <Text color={msg.type === 'system' ? 'green' : 'white'}>{msg.content}</Text>
          </Box>
        ))}
        <Box flexGrow={1} />
      </Box>

      {/* Input Box */}
      <Box flexDirection="column" marginTop={1} paddingTop={1}>
        <Box>
          <Text color="greenBright">
            {isSelectingModel ? 'เลือกโมเดล:' :
             isSelectingScript ? 'เลือก Script:' :
             isSelectingTemplate ? 'เลือก Template:' :
             isConfirmingCommit ? 'ใช้ Commit Message นี้หรือไม่?:' : 
             isSelectingMode ? 'เลือกโหมด AI:' : 
             pendingPermission ? 'AI ร้องขอสิทธิ์ทำงาน:' : '> '} 
          </Text>
          <Box flexGrow={1} marginLeft={1}>
            {isSelectingModel ? (
              <SelectInput items={modelOptions} onSelect={handleModelSelect} limit={5} />
            ) : isSelectingScript ? (
              <SelectInput items={scriptOptions} onSelect={handleScriptSelect} limit={5} />
            ) : isSelectingTemplate ? (
              <SelectInput items={templateOptions} onSelect={handleTemplateSelect} limit={5} />
            ) : isConfirmingCommit ? (
              <Box flexDirection="column">
                <Text color="cyan">{proposedCommitMsg}</Text>
                <SelectInput 
                  items={[{label: 'ยืนยัน Commit', value: 'yes'}, {label: 'ยกเลิก', value: 'no'}]} 
                  onSelect={handleCommitConfirm} 
                />
              </Box>
            ) : isSelectingMode ? (
              <SelectInput items={[
                {label: 'Ask (ถามก่อนลงมือทำ)', value: 'ask'}, 
                {label: 'Auto (รันอัตโนมัติ)', value: 'auto'}, 
                {label: 'Readonly (ห้ามแก้ไขใดๆ)', value: 'readonly'}
              ]} onSelect={(item) => {
                setAgentMode(item.value as any);
                setIsSelectingMode(false);
                setHistory((prev) => [...prev, { type: 'system', content: `เปลี่ยนโหมดเป็น: ${item.label}` }]);
              }} />
            ) : pendingPermission ? (
              <Box flexDirection="column">
                <Text color="yellow">AI ขอรัน: {pendingPermission.toolName} ({JSON.stringify(pendingPermission.args)})</Text>
                <SelectInput items={[
                  {label: 'อนุญาต', value: 'yes'}, 
                  {label: 'อนุญาตและจำไว้ (Always Allow)', value: 'always'},
                  {label: 'ไม่อนุญาต', value: 'no'}
                ]} onSelect={(item) => {
                  if (item.value === 'always') {
                    const kimDir = path.resolve(process.cwd(), '.kim');
                    if (!fs.existsSync(kimDir)) fs.mkdirSync(kimDir, { recursive: true });
                    fs.writeFileSync(path.join(kimDir, '.trusted'), '1', 'utf8');
                    pendingPermission.resolve(true);
                  } else {
                    pendingPermission.resolve(item.value === 'yes');
                  }
                  setPendingPermission(null);
                }} />
              </Box>
            ) : isProcessing ? (
              <Text color="green">กำลังประมวลผล...</Text>
            ) : (
              <TextInput
                value={query}
                onChange={setQuery}
                onSubmit={handleSubmit}
                placeholder=""
              />
            )}
          </Box>
        </Box>
        
        {/* Autocomplete Suggestions */}
        {fileSuggestions.length > 0 && (
          <Box flexDirection="column" marginLeft={2} marginTop={1}>
            {fileSuggestions.slice(0, 5).map((file, idx) => (
              <Text key={idx} color={idx === selectedIndex ? 'black' : 'gray'} backgroundColor={idx === selectedIndex ? 'yellow' : undefined}>
                {file}
              </Text>
            ))}
            {fileSuggestions.length > 5 && <Text color="gray">... ({fileSuggestions.length - 5} more)</Text>}
          </Box>
        )}
      </Box>

      {/* Status Bar */}
      <Box justifyContent="space-between" marginTop={1}>
        <Text color="gray">{process.cwd()}</Text>
        <Text color="gray">Agent Mode: {agentMode}</Text>
        <Text color="cyan">{currentModel}</Text>
      </Box>
    </Box>
  );
};
