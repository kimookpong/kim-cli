# 📋 KIM CLI Development Plan

เอกสารฉบับนี้ใช้สำหรับติดตามแผนงานและสถานะการพัฒนาของ KIM CLI (อ้างอิงจาก Roadmap ใน `SRS.md`)

---

## 🚀 Phase 1: Core Foundation (Current)
*เป้าหมาย: วางโครงสร้างพื้นฐานของ CLI และระบบ UI ภาษาไทย*

- [x] สร้างโครงโปรเจกต์ (TypeScript, Node.js, Ink)
- [x] ระบบ Interactive Terminal (UI แบบ TUI)
- [x] รองรับการพิมพ์ภาษาไทยและการแสดงผล (Thai-first UX)
- [x] ระบบตั้งค่าเริ่มต้น (Setup, API Key, Permission)
- [x] ระบบ Slash Command พื้นฐาน (`/help`, `/exit`, `/clear`)
- [x] การ Publish ขึ้น NPM (`@kimookpong/kimcli`)

---

## 🛠️ Phase 2: Dev Utility
*เป้าหมาย: เพิ่มเครื่องมือสำหรับช่วยเหลือนักพัฒนาในการทำงานทั่วไป*

- [x] **Git Helper**
  - [x] คำสั่ง `/git status`, `/git log`
  - [x] ให้ AI ช่วยเขียน Commit Message ภาษาไทย
- [x] **Scaffold Project**
  - [x] คำสั่ง `/new` เพื่อสร้างโปรเจกต์พื้นฐาน (React, Express, Laravel ฯลฯ)
- [x] **Task Runner**
  - [x] คำสั่ง `/run` เพื่อเรียกใช้ Script ใน `package.json` หรือคำสั่งในระบบ
- [x] **System Tools**
  - [x] คำสั่ง `/doctor` ตรวจสอบความพร้อมของระบบ
  - [x] คำสั่ง `/update` เพื่อตรวจสอบเวอร์ชันใหม่

---

## 🧠 Phase 3: AI Chat & Workspace Context
*เป้าหมาย: ให้ AI เริ่มทำงานกับไฟล์และทำความเข้าใจโปรเจกต์ได้*

- [x] เชื่อมต่อ LLM Providers (OpenAI, Google Gemini, OpenRouter)
- [x] คำสั่ง `/model` เพื่อสลับเปลี่ยน AI Model
- [x] AI Chat Mode (พิมพ์โต้ตอบแบบปกติ)
- [x] **Workspace Context**
  - [x] ให้ AI อ่านโครงสร้าง Directory
  - [x] ให้ AI วิเคราะห์ Git Branch ปัจจุบัน
  - [x] คำสั่งอ่านไฟล์เบื้องต้น (`/read`, `/search`)

---

## 🤖 Phase 4: AI Coding Agent
*เป้าหมาย: เปลี่ยน AI ให้เป็น Agent ที่สามารถแก้ไขโค้ดได้เอง*

- [x] **Agent Workflow** (Plan -> Read -> Edit -> Run -> Observe)
- [x] ระบบแก้ไขไฟล์ (`/write`, `/edit`, `/undo`, `/diff`)
- [x] ระบบ Permission Control (แจ้งเตือนก่อนบันทึกทับหรือรันคำสั่งลบ)
- [x] ระบบจัดการ Session (บันทึกประวัติ `/history`, `/session`)
- [x] Agent Approval Modes (Read Only, Ask Before Edit, Auto Edit, Full Agent)

---

## 🔌 Phase 5: Plugin & Memory
*เป้าหมาย: ระบบส่วนขยายและการจดจำรูปแบบการทำงานของโปรเจกต์*

- [x] **Project Memory**
  - [x] จดจำ Coding Style, Framework
  - [x] สร้างและอ่านไฟล์ `.kim/project.yaml`
- [x] **Plugin System**
  - [x] รองรับการเพิ่ม Slash Command หรือ AI Skills แบบ Custom ผ่าน Plugin
  - [x] Plugin Marketplace (ถูกแทนที่ด้วย Custom Skills ท้องถิ่นผ่าน `.kim/skills/`)
- [x] AI Skills (Explain Code, Refactor, Generate Test, Review PR)

---

## 🏢 Phase 6: Enterprise Edition
*เป้าหมาย: ฟีเจอร์ระดับองค์กร*

- [x] SSO & Policy Management
- [x] Audit Logs (บันทึกการทำงานของ AI ทั้งหมด)
- [x] Team Workspace (แชร์ Prompts และ Plugins ในทีม)
- [x] Remote Agent Execution

---

## ✨ Post-Release Polish
*เป้าหมาย: ปรับปรุงประสิทธิภาพ, UI, และความเสถียรของ AI Agent*

- [x] **UI & Theme Redesign**
  - [x] นำกรอบ Terminal ออกเพื่อความสะอาดตา
  - [x] โลโก้แบบใหม่แยกสี (Gold, Red, Gradient) และโทนสีเขียว
- [x] **Performance & AI Behavior**
  - [x] ปรับปรุง System Prompt ให้บังคับ AI เรียกใช้ Tools ทันที ลดปัญหา Hallucination
  - [x] จัดการปัญหา I/O Blocking โดยปรับ `saveSession` ให้เขียนไฟล์เมื่อจบการประมวลผล
- [x] **Permission Management**
  - [x] เพิ่มตัวเลือก `อนุญาตและจำไว้` (Always Allow) เพื่อจำสิทธิ์การรันสำหรับโปรเจกต์ (`.kim/.trusted`)

---

*📝 แก้ไขล่าสุด: July 2026*
