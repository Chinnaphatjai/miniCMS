# miniCMS — ระบบจัดการการแข่งขันเขียนโปรแกรม (Competitive Programming System)

[![.NET 8.0](https://img.shields.io/badge/.NET-8.0-blueviolet.svg)](https://dotnet.microsoft.com/download)
[![React 18](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![SignalR](https://img.shields.io/badge/SignalR-Real--time-orange.svg)](https://learn.microsoft.com/aspnet/core/signalr/)
[![Docker](https://img.shields.io/badge/Docker-Sandbox-blue.svg)](https://www.docker.com/)

**miniCMS v2.0** คือระบบจัดการการแข่งขันเขียนโปรแกรม (Competitive Programming Contest Management System) ที่ออกแบบมาเพื่อความทันสมัย สวยงาม และใช้งานง่าย รองรับการประเมินผลโค้ดอัตโนมัติ (Auto-Judging) ใน Sandbox ที่ปลอดภัย และแสดงผลคะแนนการแข่งขัน (Scoreboard) แบบ Real-time

---

## 🚀 ลิงก์ด่วนสำหรับการใช้งาน (Quick Links)

* **📖 [คู่มือการเริ่มต้นใช้งาน (Getting Started Guide)](./GETTING_STARTED.md)** — แนะนำขั้นตอนการติดตั้งครั้งแรก, การรันระบบในโหมด Developer (Local) และการรันด้วย Docker
* **🔌 [เอกสารส่วนเชื่อมต่อโปรแกรม (API Documentation)](./docs/api.md)** — รายละเอียดของ REST API endpoints ทั้งหมดสำหรับระบบลงทะเบียน, เข้าสู่ระบบ และการจัดการข้อมูลผู้ใช้งาน

---

## ✨ คุณสมบัติเด่นของระบบ (Key Features)

* 🏆 **รองรับโหมดการแข่งขันหลากหลาย**:
  * **ICPC Mode**: เน้นจำนวนข้อที่ผ่านและเวลาทำโทษ (Penalty Minutes)
  * **IOI Mode**: คิดคะแนนรวมจากทุกข้อ โดยเลือกส่งครั้งที่ได้คะแนนสูงสุดของแต่ละข้อ
  * **School Mode**: คล้าย IOI แต่ใช้เวลาส่งล่าสุดเป็นตัวตัดสินกรณีคะแนนเท่ากัน
* 🐳 **ระบบตรวจโค้ดอัตโนมัติ (Docker Sandbox)**:
  * แยกกระบวนการ Compile และ Run โค้ดแต่ละโปรแกรมใน Container อิสระ
  * จำกัด CPU, Memory และ Network เพื่อป้องกันระบบล่มและความปลอดภัย (Security Sandbox)
  * รองรับ In-Memory Queue สำหรับกรณีรันแบบ Local Development โดยไม่ต้องพึ่งพา Docker หรือ Redis
* ⚡ **การรายงานผลแบบ Real-time**:
  * ใช้ **SignalR (WebSockets)** ในการอัปเดตผลตรวจโค้ด (Verdicts) และตารางคะแนนทันทีโดยไม่ต้องกด Refresh
  * สัญลักษณ์แสดงสถานะการเชื่อมต่อ 🟢 **Live** และ ⚫ **Offline**
* 🎨 **การออกแบบที่สวยงามและพรีเมียม**:
  * ส่วนติดต่อผู้ใช้สไตล์ Modern Glassmorphism ผสมผสาน Dark Mode ที่สบายตา
  * หน้าจัดการของ Admin / Teacher ที่ครบครันสำหรับการเพิ่มโจทย์, ตั้งค่าเคสทดสอบ (Testcases) และตรวจสอบผลงาน
  * หน้าส่งงานพร้อม Code Editor ในตัวสำหรับนักเรียน (Student)

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

### Backend (ฝั่งเซิร์ฟเวอร์)
* **Framework**: ASP.NET Core 8.0 (C#)
* **Database Access**: Entity Framework Core 8.0
* **Real-time Communication**: SignalR WebSockets
* **Caching & Queue**: Redis (โหมด Production)
* **Database**: SQLite (Development) / PostgreSQL (Production)

### Frontend (ฝั่งผู้ใช้งาน)
* **Framework**: React 18 + Vite
* **Language**: TypeScript
* **State Management**: React Context API
* **Icons & UI**: Lucide React & Vanilla CSS (สไตล์ Glassmorphism)

### Judge Sandbox (ระบบตรวจโค้ด)
* **Languages Supported**: C++, C, Python, Java, C#
* **Sandbox Environment**: Docker & Linux Container isolation

---

## 📂 โครงสร้างโฟลเดอร์หลัก (Project Structure)

```
miniCMS/
├── backend/            # ส่วนควบคุมหลักและ API เซิร์ฟเวอร์ (ASP.NET Core)
├── frontend/           # ส่วนติดต่อผู้ใช้งาน (React + Vite + TypeScript)
├── docker/             # ไฟล์ Dockerfile สำหรับแต่ละ Service
├── docs/               # เอกสารประกอบระบบ (คู่มือ, APIs)
├── scripts/            # สคริปต์ช่วยเตรียมระบบและฐานข้อมูล
├── docker-compose.yml  # การตั้งค่ารันระบบทั้งหมดด้วย Docker Compose
└── GETTING_STARTED.md  # คู่มือเริ่มต้นการติดตั้งและใช้งาน (ฉบับสมบูรณ์)
```

---

## ⚡ ขั้นตอนรันระบบอย่างย่อ (Quick Start)

กรุณาศึกษาขั้นตอนอย่างละเอียดได้ที่ **[คู่มือการเริ่มต้นใช้งาน (GETTING_STARTED.md)](./GETTING_STARTED.md)**

### รันในโหมดพัฒนา (Local Development)
1. **เตรียม Environment**: คัดลอก `.env.example` ไปเป็น `.env`
2. **รัน Backend**:
   ```bash
   cd backend/MiniCMS.API
   dotnet run
   ```
3. **รัน Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. เข้าใช้งานผ่านเบราว์เซอร์ที่ **http://localhost:5173** (ข้อมูลล็อกอินเริ่มต้นอยู่ในไฟล์คู่มือ)

---

*พัฒนาขึ้นภายใต้ระบบจัดการ miniCMS v2.0 — มอบประสบการณ์ Competitive Programming ที่เสถียร สวยงาม และปลอดภัย*
