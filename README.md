<div align="center">
  
# 🤖 KIM CLI
**Thai-first AI Developer CLI**

[![npm version](https://img.shields.io/npm/v/@kimookpong/kimcli.svg?style=flat-square)](https://www.npmjs.com/package/@kimookpong/kimcli)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=flat-square)](https://opensource.org/licenses/ISC)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg?style=flat-square)](https://www.typescriptlang.org/)

KIM CLI คือเครื่องมือ Command Line Interface สำหรับนักพัฒนาซอฟต์แวร์ <br/>
ที่ออกแบบโดยมีแนวคิด **Thai-first Developer Experience** <br/>
รองรับภาษาไทยเป็นภาษาหลัก ทั้งการใช้งาน การสื่อสาร การอธิบายข้อผิดพลาด และการทำงานร่วมกับ AI

[คุณสมบัติ](#-features) • [การติดตั้ง](#-installation) • [การใช้งาน](#-usage) • [การตั้งค่า](#-configuration)

</div>

---

## ✨ Features

- 🇹🇭 **Thai-first UX** - โต้ตอบ อธิบายโค้ด และแจ้งเตือนข้อผิดพลาดเป็นภาษาไทยทั้งหมด
- 💬 **Interactive AI Chat** - พูดคุย สั่งงาน และให้ AI ช่วยเขียน/แก้โค้ดได้จาก Terminal โดยตรง
- ⚡ **Slash Commands** - รันคำสั่งได้อย่างรวดเร็ว (เช่น `/help`, `/git`, `/new`, `/run`)
- 📂 **Workspace Context** - AI สามารถอ่านทำความเข้าใจโครงสร้างไฟล์ และบริบทของโปรเจกต์คุณได้
- 🛡️ **Permission Control** - มีระบบสอบถามก่อนการรันคำสั่งที่สำคัญหรือมีการลบไฟล์ (Safety-first)
- 🔌 **Custom Plugins & Memory** - จดจำรูปแบบโปรเจกต์ด้วย `.kim/project.yaml` และสร้างคำสั่งส่วนตัวผ่านโฟลเดอร์ `.kim/skills/` ได้
- 🏢 **Enterprise Ready** - มีระบบ Audit Logs ตรวจสอบการทำงานของ AI ย้อนหลัง และการแชร์ Plugin ในระดับทีม
- 🎨 **Beautiful UI** - หน้าจอ UI ที่สวยงาม อ่านง่าย สบายตา พัฒนาด้วย `ink` และ React

## ⌨️ Commands
KIM CLI มาพร้อมคำสั่งลัด (Slash Commands) มากมาย:
- **Core**: `/help`, `/config`, `/model`, `/update`, `/doctor`, `/clear`, `/exit`
- **File System**: `/read`, `/write`, `/edit`, `/search`, `/diff`, `/undo`
- **Dev Utility**: `/git`, `/new`, `/run`
- **AI Agent & Memory**: `/mode`, `/memory init`, `/plugin create <name>`
- **AI Shortcuts**: `/explain`, `/refactor`, `/test`
- **Enterprise**: `/audit`, `/login`, `/remote`

## 🚀 Installation

คุณสามารถติดตั้ง KIM CLI ลงในเครื่องแบบ Global ผ่าน npm ได้ทันที:

```bash
npm install -g @kimookpong/kimcli
```

*(หรือหากไม่ต้องการติดตั้งถาวร สามารถเรียกใช้ผ่าน `npx @kimookpong/kimcli` ได้เช่นกัน)*

## 💻 Usage

เพียงแค่พิมพ์คำสั่งด้านล่างใน Terminal ของคุณ (ที่ Directory ของโปรเจกต์):

```bash
kimcli
```

ระบบจะพาคุณเข้าสู่ **Interactive Shell** ทันที:
1. หากเข้าใช้งานครั้งแรก ระบบจะขอสิทธิ์เข้าถึงไฟล์ และให้คุณตั้งค่า API Key
2. เมื่อตั้งค่าเสร็จสิ้น คุณสามารถพิมพ์ข้อความภาษาไทยเพื่อสั่งงาน AI ได้เลย
3. พิมพ์ `/help` เพื่อดูคำสั่งลัด (Slash Commands) ที่รองรับทั้งหมด

## 🛠️ Configuration

KIM CLI ใช้การตั้งค่าผ่านไฟล์ `.env` ภายในโปรเจกต์ของคุณ โดยคุณต้องมี API Key สำหรับเชื่อมต่อกับโมเดล AI (ระบบเริ่มต้นจะใช้การตั้งค่าของ 9router)

หากไม่มีไฟล์ `.env` ระบบจะช่วยสร้างและถาม API Key อัตโนมัติในครั้งแรกที่รัน

**ตัวอย่างไฟล์ `.env`:**
```env
NINEROUTER_API_KEY=your_api_key_here
```

## 🗺️ Roadmap

- [x] Interactive CLI & Thai UI
- [x] Dev Utility (Git Helper, Scaffold, Task Runner)
- [x] AI Coding Agent (Auto-editing files)
- [x] Plugin Marketplace (Custom Plugins)
- [x] Enterprise Edition (Audit, SSO, Team Workspace)

## 📄 License

MIT © [kimookpong](https://github.com/kimookpong)
