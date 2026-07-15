Software Requirements Specification (SRS)
KIM CLI (Thai-first AI Developer CLI)

Version: 1.1
Document Status: Released
มาตรฐานอ้างอิง: IEEE 29148 Software Requirement Specification

1. บทนำ (Introduction)
1.1 วัตถุประสงค์

KIM CLI คือเครื่องมือ Command Line Interface (CLI) สำหรับนักพัฒนาซอฟต์แวร์ที่ออกแบบโดยมีแนวคิด Thai-first Developer Experience รองรับภาษาไทยเป็นภาษาหลัก ทั้งการใช้งาน การสื่อสาร การอธิบายข้อผิดพลาด และการทำงานร่วมกับ AI

ระบบถูกออกแบบให้เป็น Developer Platform ที่รวมสองบทบาทไว้ในเครื่องมือเดียว ได้แก่

Dev Utility
เครื่องมือช่วยงานนักพัฒนาประจำวัน
AI Coding Agent
AI Agent ที่สามารถอ่าน วิเคราะห์ แก้ไขโค้ด และสั่งงานด้วยภาษาไทยได้
1.2 ขอบเขตของระบบ

KIM CLI จะทำงานผ่าน Terminal โดยเมื่อผู้ใช้พิมพ์

kimcli

ระบบจะเข้าสู่ Interactive Terminal ของ KIM CLI

ตัวอย่าง

┌──────────────────────────────┐
│      KIM CLI v1.0            │
│ Thai-first AI Developer CLI  │
└──────────────────────────────┘

kim >

ภายในสามารถ

สนทนากับ AI
ใช้ Slash Command
อ่านไฟล์
แก้ไขไฟล์
Execute Command
Git Helper
Scaffold Project
Run Task
Plugin
1.3 กลุ่มผู้ใช้
กลุ่ม	รายละเอียด
นักศึกษา	เรียนรู้การเขียนโปรแกรมด้วยภาษาไทย
Junior Developer	ใช้ AI ช่วยเขียนโค้ด
Senior Developer	ใช้เป็น Productivity Tool
DevOps	ใช้งาน Task Automation
Team / Enterprise	ใช้เป็นมาตรฐานเครื่องมือขององค์กร
2. ภาพรวมของระบบ
2.1 แนวคิดหลัก

KIM CLI เน้น

"คิดเป็นภาษาไทย แต่ทำงานระดับโลก"

โดยแบ่งออกเป็น

             KIM CLI

        ┌──────────────┐
        │  Terminal    │
        └──────┬───────┘

       ┌───────┴─────────┐

 Dev Utility       AI Coding Agent

2.2 Architecture
               User

                │

         KIM Interactive Shell

                │

     ┌──────────┼──────────┐

 Slash Cmd   AI Agent   Plugin

                │

        Workspace Manager

                │

 File System / Git / OS / LLM
3. Functional Requirements
FR-01 Interactive Terminal
รายละเอียด

เมื่อรัน

kimcli

ระบบต้องเข้าสู่ Interactive Mode

Prompt

kim >
Acceptance Criteria
รองรับ Arrow History
รองรับ Ctrl+C
รองรับ Ctrl+D
รองรับ Tab
รองรับ Color Theme
FR-02 Thai-first UX

ระบบทั้งหมดต้องรองรับภาษาไทยเป็นหลัก

ตัวอย่าง

แทนที่จะเป็น

File not found

KIM CLI

ไม่พบไฟล์

ตรวจสอบว่าไฟล์มีอยู่หรือไม่

คำสั่งที่แนะนำ

/open

ระบบ Help

/help

ผลลัพธ์

คำสั่งทั้งหมด

/help
/open
/read
/write
/git
...
FR-03 Slash Command

รองรับคำสั่งขึ้นต้นด้วย /

ตัวอย่าง

/help
/config
/model
/history
/plugin
/doctor
/update
/clear
/exit
FR-04 AI Chat Mode

หากข้อความไม่ได้ขึ้นต้นด้วย /

ระบบจะส่งข้อความไปยัง AI

ตัวอย่าง

อธิบายโค้ดนี้
สร้าง REST API
แก้ Bug ให้หน่อย
FR-05 Workspace Context

AI ต้องสามารถ

อ่านโฟลเดอร์
วิเคราะห์ Project
เข้าใจโครงสร้าง
รู้ Git Branch
รู้ไฟล์ที่แก้ล่าสุด
FR-06 File Operation

รองรับ

/read
/write
/edit
/diff
/undo
/search
FR-07 AI Agent Mode

Agent สามารถ

อ่านไฟล์
วางแผน
แก้ไข
รันคำสั่ง
ตรวจผล
ทำซ้ำ

Workflow

Goal

↓

Plan

↓

Read

↓

Edit

↓

Run

↓

Observe

↓

Repeat
FR-08 Permission Control

ก่อน Execute

rm

git push

npm publish

docker compose down

ระบบต้องถามการอนุญาต โดยมีตัวเลือกดังนี้:
- อนุญาต (Yes)
- ไม่อนุญาต (No)
- อนุญาตและจำไว้ (Always Allow) - ระบบจะจดจำสิทธิ์โดยสร้างไฟล์ `.kim/.trusted` เพื่อไม่ให้ถามซ้ำในโปรเจกต์นี้อีก
FR-09 Git Helper

ตัวอย่าง

/git status
/git commit
/git branch
/git log

AI สามารถสร้าง Commit Message ภาษาไทยหรือ Conventional Commit ได้

FR-10 Scaffold

ตัวอย่าง

/new react
/new express
/new laravel
/new flutter
FR-11 Task Runner
/run test
/run lint
/run build
/run dev
FR-12 Plugin System

รองรับ

plugins/

plugin.json


Plugin สามารถเพิ่ม

Slash Command
Hook
Prompt
Template
FR-13 Model Management

รองรับหลาย AI Provider

OpenAI
Anthropic
Google Gemini
Ollama
OpenRouter
LM Studio
Azure OpenAI

สามารถเปลี่ยนได้ด้วย

/model
FR-14 Configuration
~/.kim/

config.yaml

theme.yaml

plugins/

history.db
FR-15 Session History

รองรับ

/history

ค้นหาบทสนทนาเดิม

FR-16 Update
/update

ตรวจสอบเวอร์ชันใหม่

FR-17 Doctor
/doctor

ตรวจสอบ

PATH
Node
Git
Docker
API Key
FR-18 Theme

รองรับ

Dark
Light
Dracula
Nord
Catppuccin
FR-19 Localization

รองรับหลายภาษา

ไทย
English
Malay

ค่าเริ่มต้นคือ

ภาษาไทย

FR-20 AI Skill System

Skill

Explain Code

Refactor

Generate Test

Generate Commit

Review PR

SQL Helper

Docker Helper

Git Helper

Debug

Architecture Review
FR-21 Project Memory

AI สามารถจดจำ

Coding Style
Framework
Convention
Folder Structure
Frequently Used Commands

ผ่านไฟล์ เช่น kim.md หรือ .kim/project.yaml

FR-22 AI Command Suggestions

ระบบแนะนำคำสั่งอัตโนมัติจากบริบท เช่น

คุณเพิ่งแก้ไข package.json

คำสั่งที่แนะนำ

/run install
/run test
FR-23 Session Management

รองรับการจัดการ Session

/session new
/session list
/session load
/session delete

เพื่อสลับบริบทการทำงานระหว่างหลายโปรเจกต์

FR-24 Agent Approval Modes

รองรับระดับการอนุญาตในการทำงานของ AI

โหมด	รายละเอียด
Read Only	อ่านไฟล์อย่างเดียว
Ask Before Edit	ถามก่อนแก้ไขทุกครั้ง
Auto Edit	แก้ไขไฟล์อัตโนมัติ
Full Agent	อ่าน แก้ไข และรันคำสั่งได้ (มีการยืนยันสำหรับคำสั่งอันตราย)
4. Non-functional Requirements
Performance
Startup < 2 วินาที
AI Response Streaming
Memory ต่ำกว่า 300 MB
รองรับ Project ขนาดใหญ่กว่า 100,000 ไฟล์ด้วยการทำ Index แบบ Incremental
Security
API Key เข้ารหัส
Permission ก่อน Execute
Sandbox Mode
จำกัดการเข้าถึงไฟล์ให้อยู่ภายใน Workspace ตามค่าเริ่มต้น
บันทึก Audit Log สำหรับการแก้ไขไฟล์และการรันคำสั่ง
Reliability
Auto Recovery
Crash Recovery
Auto Save Session
Portability

รองรับ

Windows
macOS
Linux
5. System Commands
Command	Description
/help	แสดงความช่วยเหลือ
/config	ตั้งค่า
/model	เปลี่ยน AI
/plugin	จัดการ Plugin
/history	ประวัติ
/clear	ล้างหน้าจอ
/doctor	ตรวจสอบระบบ
/update	อัปเดต
/exit	ออกจากโปรแกรม
/git	Git Helper
/run	Task Runner
/new	Scaffold
/read	อ่านไฟล์
/write	เขียนไฟล์
/edit	แก้ไขไฟล์
/diff	เปรียบเทียบการแก้ไข
/undo	ย้อนกลับการแก้ไข
/search	ค้นหาไฟล์หรือข้อความ
/session	จัดการ Session
/audit	เรียกดูประวัติการทำงานของ AI (Audit Logs)
/login	จำลองการเข้าสู่ระบบแบบ SSO (Enterprise)
/remote	จำลองการประมวลผลผ่าน Cloud Agent (Enterprise)
/memory	จัดการหน่วยความจำโปรเจกต์ (เช่น /memory init)
/mode	สลับโหมดการทำงาน (Ask, Auto, Readonly)
/plugin	จัดการ Plugin (เช่น /plugin create)
/explain	อธิบายการทำงานของโค้ด
/refactor	ปรับปรุงโค้ด
/test	สร้าง Unit Test
6. User Flow
kimcli

↓

Interactive Shell

↓

ผู้ใช้พิมพ์ข้อความ

↓

เป็น Slash Command ?

├── ใช่ → Execute Command
│
└── ไม่ใช่
      │
      ▼
 AI วิเคราะห์คำสั่งภาษาไทย
      │
      ▼
 อ่าน Workspace
      │
      ▼
 วางแผน
      │
      ▼
 ขอสิทธิ์ (ถ้าจำเป็น)
      │
      ▼
 แก้ไขไฟล์ / รันคำสั่ง
      │
      ▼
 สรุปผล พร้อม Diff และคำอธิบายภาษาไทย
7. Roadmap
Phase	Feature
Phase 1	Interactive CLI, Thai UI, Slash Commands
Phase 2	Dev Utility (Git, Scaffold, Task Runner)
Phase 3	AI Chat และ Workspace Context
Phase 4	AI Coding Agent พร้อมการแก้ไขไฟล์
Phase 5	Plugin Marketplace และ Team Workspace
Phase 6	Enterprise Edition (SSO, Policy, Audit, Remote Agent)
8. เทคโนโลยีที่แนะนำ
Layer	Technology
Runtime	Bun หรือ Node.js
Language	TypeScript
CLI Framework	Cliffy หรือ Commander.js พร้อม Ink สำหรับ TUI
AI SDK	Vercel AI SDK หรือ LangChain
Prompt Engine	Handlebars / Mustache
Configuration	YAML
Database	SQLite (ประวัติและดัชนี)
Vector Search	SQLite-VSS หรือ LanceDB (สำหรับบริบทโค้ด)
Plugin API	JavaScript / TypeScript
Package Distribution	npm