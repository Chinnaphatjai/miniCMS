# miniCMS — คู่มือการเริ่มต้นใช้งาน (Getting Started Guide)

> **miniCMS v2.0** — ระบบจัดการการแข่งขันเขียนโปรแกรม (Competitive Programming Contest Management System)  
> รองรับรูปแบบการแข่งขัน ICPC, IOI และ School พร้อมระบบตรวจโค้ดอัตโนมัติ (Auto-Judge) และ Scoreboard แบบ Real-time

---

## สารบัญ (Table of Contents)

1. [ข้อกำหนดเบื้องต้น (Prerequisites)](#prerequisites)
2. [โครงสร้างโปรเจกต์ (Project Structure)](#project-structure)
3. [การเริ่มต้นใช้งานในครั้งแรก (First-Time Setup)](#first-time-setup)
4. [การเริ่มต้นระบบสำหรับนักพัฒนา (Developer Startup)](#developer-startup)
5. [การเริ่มต้นด้วย Docker (Docker Startup)](#docker-startup)
6. [ข้อมูลล็อกอินเริ่มต้น (Default Credentials)](#default-credentials)
7. [บทบาทผู้ใช้งาน (User Roles)](#user-roles)
8. [ขั้นตอนการจัดการแข่งขัน (Contest Workflow)](#contest-workflow)
9. [ระบบตรวจโค้ดอัตโนมัติ (Judge System)](#judge-system)
10. [Scoreboard แบบ Real-time](#scoreboard)
11. [URLs & Ports ที่ใช้งาน](#urls-and-ports)
12. [คำถามที่พบบ่อย (FAQ)](#faq)

---

## Prerequisites

### สำหรับโหมดนักพัฒนา (Local Development Mode)

| ซอฟต์แวร์ | เวอร์ชันขั้นต่ำ | ดาวน์โหลด |
|---|---|---|
| **.NET SDK** | 8.0+ | https://dotnet.microsoft.com/download |
| **Node.js** | 18.0+ | https://nodejs.org/ |
| **npm** | 9.0+ | มาพร้อมกับ Node.js |

> **หมายเหตุ**: ในโหมดพัฒนา ระบบใช้ **SQLite** เป็นฐานข้อมูล ไม่จำเป็นต้องติดตั้ง PostgreSQL หรือ Redis แยกต่างหาก
> ระบบ Judge Queue จะสลับไปใช้ In-Memory Queue อัตโนมัติหาก Redis ไม่พร้อมใช้งาน

### สำหรับโหมด Docker Production

| ซอฟต์แวร์ | เวอร์ชันขั้นต่ำ |
|---|---|
| **Docker Desktop** | 24.0+ |
| **Docker Compose** | 2.20+ |

---

## Project Structure

```
miniCMS/
├── backend/                        # ASP.NET Core 8.0 Backend
│   ├── MiniCMS.API/               # API Controllers, Hubs, Middleware
│   │   ├── Controllers/           # REST API endpoints
│   │   ├── Hubs/                  # SignalR Hub (Real-time verdicts)
│   │   ├── Services/              # JudgeHubContext
│   │   └── Program.cs             # Application entry point
│   ├── MiniCMS.Application/       # Business logic interfaces & DTOs
│   ├── MiniCMS.Domain/            # Domain entities & enums
│   └── MiniCMS.Infrastructure/   # Data access, services, judge engine
│       ├── Data/                  # EF Core DbContext & Migrations
│       ├── Judge/                 # Docker Judge Runner & Worker
│       ├── Repositories/          # Database repositories
│       └── Services/              # Application services
│
├── frontend/                      # React 18 + Vite + TypeScript
│   ├── src/
│   │   ├── components/            # Reusable UI components
│   │   ├── hooks/                 # React hooks (useSignalR, useAuth)
│   │   ├── layouts/               # AppLayout, AuthLayout
│   │   ├── pages/                 # All page components
│   │   ├── services/              # API client services
│   │   └── store/                 # Auth context / state management
│   └── index.html
│
├── docker/                        # Dockerfiles
│   ├── backend.Dockerfile
│   ├── frontend.Dockerfile
│   └── judge-sandbox.Dockerfile
│
├── docs/                          # เอกสารระบบ
├── scripts/                       # SQL Init scripts
├── docker-compose.yml
└── .env.example                   # ตัวอย่างตัวแปรสภาพแวดล้อม
```

---

## First-Time Setup

### ขั้นตอนที่ 1 — Clone & เตรียม Environment Variables

```powershell
# 1. Clone โปรเจกต์
git clone <your-repo-url>
cd miniCMS

# 2. คัดลอกไฟล์ตัวอย่างตัวแปรสภาพแวดล้อม
Copy-Item .env.example .env
```

แก้ไขไฟล์ `.env` ตามต้องการ (สำหรับ Development ไม่จำเป็นต้องแก้ไขใดๆ ก็สามารถรันได้ทันที)

### ขั้นตอนที่ 2 — ติดตั้ง Dependencies ฝั่ง Frontend

```powershell
cd frontend
npm install
cd ..
```

### ขั้นตอนที่ 3 — กู้คืนและ Build ฝั่ง Backend

```powershell
cd backend
dotnet restore
dotnet build
cd ..
```

> ✅ ระบบพร้อมสำหรับการใช้งาน — ฐานข้อมูลและบัญชี SuperAdmin จะถูกสร้างอัตโนมัติเมื่อรันครั้งแรก

---

## Developer Startup

เปิด Terminal **2 หน้าต่าง** แยกกัน:

### Terminal 1 — เปิด Backend API

```powershell
cd miniCMS\backend\MiniCMS.API
dotnet run
```

รอจนกว่าจะเห็นข้อความ:
```
Now listening on: http://localhost:5000
Application started.
```

### Terminal 2 — เปิด Frontend Dev Server

```powershell
cd miniCMS\frontend
npm run dev
```

รอจนกว่าจะเห็นข้อความ:
```
  VITE v5.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

จากนั้นเปิดเบราว์เซอร์ไปที่ **http://localhost:5173**

---

## Docker Startup

สำหรับการรันระบบแบบ Production ที่สมบูรณ์ (รวม PostgreSQL + Redis):

```powershell
# 1. แก้ไข .env ให้ถูกต้องก่อน (โดยเฉพาะ HOST_UPLOADS_PATH)
notepad .env

# 2. Build และเปิดใช้งานทุก services
docker compose up --build -d

# 3. ตรวจสอบสถานะ
docker compose ps

# 4. ดู logs ของ backend
docker compose logs -f backend
```

**Services ที่จะรัน:**

| Service | Container | Port |
|---|---|---|
| PostgreSQL | `minicms_db` | `5432` |
| Redis | `minicms_redis` | `6379` |
| Backend API | `minicms_api` | `5000` |
| Frontend | `minicms_client` | `3000` |

---

## Default Credentials

ระบบจะสร้างบัญชี SuperAdmin อัตโนมัติในการรันครั้งแรก:

| ข้อมูล | ค่าเริ่มต้น |
|---|---|
| **Username** | `superadmin` |
| **Password** | `Admin@123456` |
| **Email** | `superadmin@minicms.local` |
| **Role** | SuperAdmin |

> ⚠️ **คำเตือน**: โปรดเปลี่ยนรหัสผ่านหลังจากล็อกอินครั้งแรกในระบบ Production

---

## User Roles

| Role | ชื่อ | สิทธิ์การใช้งาน |
|---|---|---|
| **SuperAdmin** | ผู้ดูแลระบบสูงสุด | เข้าถึงทุกฟีเจอร์ รวมถึงจัดการผู้ใช้ทั้งหมด |
| **Admin** | ผู้ดูแลระบบ | สร้าง/แก้ไข Contest, Problem, Testcase, ดู Submission ทั้งหมด |
| **Teacher** | อาจารย์ / ผู้จัดการแข่งขัน | สร้าง/แก้ไข Contest และ Problem ในสิทธิ์ที่ได้รับ |
| **Student** | นักเรียน / ผู้เข้าแข่งขัน | เข้าร่วมแข่งขัน ส่งโค้ด ดู Scoreboard |

---

## Contest Workflow

### สำหรับ Admin / Teacher

```
1. สร้าง Contest
   └── ตั้งชื่อ, โหมด (ICPC/IOI/School), สถานะ, เวลาเริ่ม/สิ้นสุด

2. เพิ่มโจทย์ (Problems)
   └── กำหนด Time Limit, Memory Limit, Max Score
   └── อัปโหลด Statement (HTML หรือ PDF)

3. อัปโหลด Testcases
   └── ไฟล์ Input (.in) และ Expected Output (.out)
   └── กำหนด Points per Testcase

4. เปลี่ยนสถานะ Contest เป็น "Running"
   └── ผู้เข้าแข่งขันจะเห็นและสามารถส่งโค้ดได้

5. ติดตาม Scoreboard แบบ Real-time
   └── ระบบจะอัปเดตคะแนนหลังจากตรวจโค้ดเสร็จ
```

### สำหรับ Student

```
1. เข้าสู่ระบบด้วยบัญชีที่ได้รับมอบหมาย

2. เลือก Contest ที่ต้องการเข้าร่วม

3. เลือกโจทย์และเขียนโค้ดในช่อง Code Editor

4. เลือกภาษา และกด Submit Code

5. รอผลตรวจโค้ด (อัปเดตแบบ Real-time ผ่าน SignalR)

6. ดู Scoreboard เพื่อติดตามอันดับ
```

### สถานะ Contest

| สถานะ | ความหมาย |
|---|---|
| **Draft** | ยังไม่เผยแพร่ เห็นเฉพาะ Admin |
| **Active** | ตั้งเวลาไว้แล้ว รอเริ่มแข่ง |
| **Running** | กำลังแข่งขันอยู่ |
| **Paused** | หยุดชั่วคราว |
| **Finished** | สิ้นสุดการแข่งขัน |
| **Archived** | เก็บบันทึกไว้ |

---

## Judge System

### โหมดการทำงาน

#### โหมด Local Development (ไม่มี Docker)

ระบบจะรัน Judge ด้วย **ระบบ In-Memory Queue** บนเครื่อง Local โดยตรง:
- Queue การตรวจโค้ดใช้ **ConcurrentQueue** แบบ Thread-Safe
- รองรับการตรวจโค้ดด้วย Process ในเครื่อง
- ไม่ต้องการ Redis หรือ Docker

#### โหมด Production (มี Docker)

ระบบจะรัน Judge ใน **Docker Container แยก** สำหรับแต่ละ Submission:
- Queue ใช้ **Redis** (StackExchange.Redis)
- แต่ละ Submission จะถูก Compile และ Run ใน Container แยก
- มีการจำกัด CPU, Memory, Network อย่างเข้มงวด

### ภาษาที่รองรับ

| ภาษา | Compiler / Runtime | Docker Image |
|---|---|---|
| **C++** | GCC 12 | `gcc:12-bookworm` |
| **C** | GCC 12 | `gcc:12-bookworm` |
| **Python** | Python 3.12 | `python:3.12-slim` |
| **Java** | OpenJDK 21 | `openjdk:21-slim` |
| **C#** | .NET 8 SDK | `mcr.microsoft.com/dotnet/sdk:8.0` |

> ⚠️ ระบบเพิ่ม Buffer เวลาให้อัตโนมัติสำหรับ Docker Container Startup Overhead (+5 วินาที)

### Verdict ที่เป็นไปได้

| Verdict | ความหมาย |
|---|---|
| **Accepted (AC)** | โค้ดถูกต้องทุก Testcase |
| **Wrong Answer (WA)** | Output ไม่ตรงกับ Expected |
| **Time Limit Exceeded (TLE)** | รันเกินเวลาที่กำหนด |
| **Memory Limit Exceeded (MLE)** | ใช้ Memory เกินที่กำหนด |
| **Runtime Error (RTE)** | โปรแกรม Crash ระหว่างรัน |
| **Compilation Error (CE)** | โค้ด Compile ไม่ผ่าน |
| **Pending** | รอการตรวจ |

---

## Scoreboard

### โหมด ICPC

- จัดอันดับจาก **จำนวนโจทย์ที่ AC** (มากกว่า = อันดับดีกว่า)
- Tie-break ด้วย **Penalty Minutes** (น้อยกว่า = อันดับดีกว่า)
- คำนวณ Penalty: **เวลาที่ AC + (จำนวนครั้งที่ WA × 20 นาที)**

### โหมด IOI

- จัดอันดับจาก **คะแนนรวมสูงสุด** ของทุกโจทย์
- แต่ละโจทย์นับ **คะแนนที่สูงที่สุด** ที่เคยได้
- ไม่มี Time Penalty

### โหมด School

- จัดอันดับจาก **คะแนนรวม** (เหมือน IOI)
- Tie-break ด้วย **เวลาที่ทำคะแนนได้**

### การ Freeze Scoreboard

- ตั้งค่า **Freeze Time** ในหน้าจัดการ Contest
- หลัง Freeze: ผู้เข้าแข่งขันจะเห็น Scoreboard ณ เวลา Freeze
- Admin/Teacher เห็น Scoreboard จริงแบบ Real-time ตลอด

### Real-time Updates

- ใช้ **SignalR WebSocket** ส่งผล Verdict ให้ทุก Tab ที่เปิดอยู่โดยอัตโนมัติ
- ไม่ต้องกด Refresh หน้าจอ
- สัญลักษณ์ 🟢 **Live** / ⚫ **Offline** แสดงสถานะการเชื่อมต่อ

---

## URLs and Ports

| Service | URL | หมายเหตุ |
|---|---|---|
| **Frontend (Dev)** | http://localhost:5173 | Vite Dev Server |
| **Frontend (Docker)** | http://localhost:3000 | Nginx Static |
| **Backend API** | http://localhost:5000 | ASP.NET Core |
| **Swagger UI** | http://localhost:5000/swagger | API Documentation |
| **Health Check** | http://localhost:5000/health | สถานะ API |
| **SignalR Hub** | http://localhost:5000/hubs/judge | WebSocket |

---

## FAQ

**Q: ล็อกอินไม่ได้ / "No response from server"**  
A: Backend API ยังไม่ได้รัน — เปิด Terminal และรัน `dotnet run` ใน `backend/MiniCMS.API/`

**Q: โค้ดส่งแล้วค้างที่ "Pending" นานมาก**  
A: Judge Worker กำลังทำงานอยู่ หากใช้ Docker Mode ตรวจสอบว่า Docker Desktop รันอยู่และ Image โหลดสำเร็จแล้ว ในโหมด Local ระบบจะ Fallback ไปใช้ In-Memory Queue อัตโนมัติ

**Q: เพิ่มผู้ใช้งานใหม่ได้อย่างไร**  
A: ไปที่ `/admin/users` (ต้องมีสิทธิ์ SuperAdmin หรือ Admin) → กด "Create User" → กำหนด Role

**Q: อยากเปลี่ยน Default Password ของ superadmin**  
A: ไปที่ `/profile` → กด "Change Password"

**Q: Scoreboard ไม่อัปเดต Real-time**  
A: ตรวจสอบว่า Backend รันอยู่และไอคอน Wifi บนหน้าจอแสดงสี **เขียว (Live)** หากเป็น Offline ลองรีเฟรชหน้า

**Q: ต้องการใช้ PostgreSQL แทน SQLite**  
A: แก้ไข `appsettings.Development.json` → เปลี่ยน `DefaultConnection` จาก `Data Source=minicms_dev.db` เป็น Connection String ของ PostgreSQL

**Q: รัน Docker แล้ว Backend หยุดทำงาน**  
A: ตรวจสอบว่าตั้งค่า `HOST_UPLOADS_PATH` ใน `.env` ให้ถูกต้อง (ต้องเป็น Path แบบ Absolute บน Host Machine)

---

*miniCMS v2.0 — Built with ASP.NET Core 8, React 18, TypeScript, SignalR, EF Core, SQLite/PostgreSQL*
