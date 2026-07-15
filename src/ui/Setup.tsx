import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import Gradient from 'ink-gradient';
import BigText from 'ink-big-text';
import fs from 'fs';
import path from 'path';
import { Banner } from './Banner.js';

type SetupProps = {
  onComplete: () => void;
};

export const Setup: React.FC<SetupProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');

  // Handle Ctrl+C manually since we use SelectInput which might intercept inputs
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      process.exit(0);
    }
  });

  const handlePermissionSelect = (item: { label: string, value: string }) => {
    if (item.value === 'yes') {
      setStep(2); // Proceed to API key check
    } else {
      console.clear();
      console.log('KIM CLI จำเป็นต้องใช้สิทธิ์เข้าถึงโฟลเดอร์เพื่อทำงาน ลาก่อนครับ!');
      process.exit(0);
    }
  };

  useEffect(() => {
    if (step === 0) {
      setStep(1); // Auto move to permission step
    } else if (step === 2) {
      // Check for NINEROUTER_API_KEY
      const envPath = path.resolve(process.cwd(), '.env');
      if (process.env.NINEROUTER_API_KEY) {
        onComplete();
      } else if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        if (envContent.includes('NINEROUTER_API_KEY=')) {
          onComplete(); // Already has it in .env, just not loaded in this session if not using dotenv/config properly, but index.tsx loads it.
        }
      }
    }
  }, [step]);

  const handleApiKeySubmit = (val: string) => {
    // Local server might not need a strict API Key. We can allow empty or 'sk-dummy'
    const finalVal = val.trim() || 'sk-dummy';
    
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      const envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
      const newEnvContent = envContent + (envContent.endsWith('\n') || envContent === '' ? '' : '\n') + `NINEROUTER_API_KEY=${finalVal}\n`;
      
      fs.writeFileSync(envPath, newEnvContent, 'utf8');
      
      // Update process.env so it's available immediately
      process.env.NINEROUTER_API_KEY = finalVal;
      
      onComplete();
    } catch (err: any) {
      setErrorMsg(`เกิดข้อผิดพลาดในการบันทึกไฟล์ .env: ${err.message}`);
    }
  };

  return (
    <Box flexDirection="column" padding={0} minHeight={20} flexGrow={1}>
      {/* Banner */}
      <Banner subtitle="ระบบกำลังเริ่มต้นใช้งานครั้งแรก..." />

      {step === 1 && (
        <Box flexDirection="column" flexGrow={1}>
          <Text color="gray">KIM CLI ขอสิทธิ์เข้าถึงโฟลเดอร์ปัจจุบัน ({process.cwd()})</Text>
          <Text color="gray">เพื่อใช้ในการอ่านและเขียนไฟล์สำหรับ AI Coding Agent</Text>
          <Box marginTop={1}>
            <Text color="gray">{'> '} </Text>
            <SelectInput 
              items={[
                { label: 'ใช่ (อนุญาต)', value: 'yes' },
                { label: 'ไม่ (ออกโปรแกรม)', value: 'no' }
              ]} 
              onSelect={handlePermissionSelect} 
            />
          </Box>
        </Box>
      )}

      {step === 2 && (
        <Box flexDirection="column" flexGrow={1}>
          <Text color="gray">ตั้งค่าการเชื่อมต่อ AI (9router)</Text>
          <Text color="gray">ระบบจะตั้งค่า 9router เป็นค่าเริ่มต้น (http://localhost:20128/v1)</Text>
          <Text color="gray">หาก 9router ของคุณไม่ต้องใช้ API Key สามารถเว้นว่างแล้วกด Enter ได้เลย</Text>
          
          <Box marginTop={1}>
            <Text color="gray">{'> '} กรอก NINEROUTER_API_KEY ของคุณ: </Text>
            <TextInput 
              value={apiKeyInput}
              onChange={setApiKeyInput}
              onSubmit={handleApiKeySubmit}
              mask="*"
            />
          </Box>

          {errorMsg && (
            <Box marginTop={1}>
              <Text color="red">⋮ {errorMsg}</Text>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};
