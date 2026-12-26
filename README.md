# Attendance Management System (ATMS)

A full-stack **QR-based Attendance Management System** built with **Spring Boot 3**, **React (Vite)**, **MySQL**, **Apache Kafka**, and **Twilio**. Teachers can manage subjects, create live attendance sessions with QR codes, and automatically notify parents via SMS/WhatsApp when a student marks attendance.

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.14-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-Async%20Events-231F20?logo=apachekafka&logoColor=white)
![Twilio](https://img.shields.io/badge/Twilio-SMS%20%2F%20WhatsApp-F22F46?logo=twilio&logoColor=white)

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Security Notes](#security-notes)
- [Troubleshooting](#troubleshooting)

---

## Features

- **Role-Based Authentication & Authorization**
  - Separate workflows for **Teachers** (`ROLE_TEACHER`) and **Students** (`ROLE_STUDENT`) powered by Spring Security and BCrypt password hashing.
  - Session-based login with CORS configured for local frontend development.
- **Teacher Workflow**
  - Add and view subjects.
  - Create attendance sessions with unique QR codes (`react-qr-code`).
  - View created sessions from the Teacher Dashboard.
- **Student Workflow**
  - Scan session QR codes directly from the browser (`html5-qrcode` / `qr-scanner`) or mark attendance by session ID.
  - Track personal attendance records on the Student Dashboard.
- **Asynchronous Parent Notifications**
  - Attendance events are published to **Apache Kafka** (`Notifications` topic).
  - A background consumer triggers **Twilio** SMS or WhatsApp notifications (auto-switches to WhatsApp when using the Twilio Sandbox number).
  - Built-in startup and runtime validation for missing Twilio environment variables.

---

## Architecture

```mermaid
flowchart LR
    Frontend["React + Vite Frontend<br/>(Port 5173)"] -->|REST API + Cookies| Backend["Spring Boot Backend<br/>(Port 8801)"]
    Backend -->|JPA / Hibernate| MySQL["MySQL Database<br/>(atms2)"]
    Backend -->|Publish Event| Kafka["Apache Kafka<br/>(Topic: Notifications)"]
    Kafka -->|Consume Event| Consumer["AttendanceConsumerService"]
    Consumer -->|SMS / WhatsApp| Twilio["Twilio API"]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 21, Spring Boot 3.5.14, Spring Security, Spring Data JPA, Spring Kafka, Lombok, Gradle |
| **Database** | MySQL (`mysql-connector-j`) |
| **Messaging** | Apache Kafka (producer & consumer using `StringSerializer` / `StringDeserializer`) |
| **Notifications** | Twilio Java SDK (`12.1.1`) |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Axios, React Router 6, `react-hot-toast`, `react-icons` |
| **QR Handling** | `react-qr-code`, `html5-qrcode`, `qr-scanner` |

---

## Project Structure

```text
AttendanceManagementSystem/
├── backend/
│   ├── src/main/java/com/atms/atms/
│   │   ├── Config/           # Spring Security & CORS configuration
│   │   ├── Controller/       # REST controllers (Auth, Subject, Session, Attendance)
│   │   ├── DTO/              # Data Transfer Objects
│   │   ├── ENUM/             # Department, Role, Status enums
│   │   ├── Entities/         # JPA entities (User, SubjectDetails, AttendanceSession, Attendance)
│   │   ├── Repository/       # Spring Data JPA repositories
│   │   └── Service/          # Business logic, Kafka producer/consumer, Twilio notification service
│   ├── src/main/resources/
│   │   └── application.yaml  # Environment-variable-based configuration
│   └── build.gradle
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios instance configuration
│   │   ├── components/       # Navbar, Sidebar, Loader, DashboardCard, ProtectedRoute
│   │   ├── pages/            # Landing, Login, Register, Dashboards, QR Create/Scan pages
│   │   └── services/         # API client functions
│   └── package.json
├── .env.example              # Placeholder template for environment variables
├── .gitignore
└── README.md
```

---

## Prerequisites

Make sure the following are installed and running locally:

- **Java 21** (JDK)
- **Node.js 18+** & **npm**
- **MySQL 8+** (with a database named `atms2`, or set a custom `DB_URL`)
- **Apache Kafka** running on `localhost:9092` (for async notification events)
- **Twilio Account** with an active Account SID, Auth Token, and sender phone number (SMS or WhatsApp Sandbox)

---

## Environment Configuration

All sensitive credentials are loaded from environment variables. **Never hardcode credentials in `application.yaml` or commit `.env` files.**

See [`.env.example`](.env.example) for the complete template.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DB_URL` | No | `jdbc:mysql://localhost:3306/atms2` | MySQL JDBC connection URL |
| `DB_USERNAME` | **Yes** | *(none)* | MySQL username |
| `DB_PASSWORD` | **Yes** | *(none)* | MySQL password |
| `TWILIO_ACCOUNT_SID` | **Yes** *(for notifications)* | *(none)* | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | **Yes** *(for notifications)* | *(none)* | Twilio Auth Token (use your active rotated token) |
| `TWILIO_PHONE_NUMBER` | **Yes** *(for notifications)* | *(none)* | Sender number in E.164 format (e.g. `+1XXXXXXXXXX`) |
| `KAFKA_BOOTSTRAP_SERVERS` | No | `localhost:9092` | Kafka broker address |
| `SERVER_PORT` | No | `8801` | Backend HTTP port |
| `JPA_DDL_AUTO` | No | `update` | Hibernate schema strategy |
| `JPA_SHOW_SQL` | No | `false` | Print generated SQL queries (`true` / `false`) |

### Setting Environment Variables Locally

<details>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
$env:DB_USERNAME="your_db_username"
$env:DB_PASSWORD="your_db_password"
$env:TWILIO_ACCOUNT_SID="your_twilio_account_sid"
$env:TWILIO_AUTH_TOKEN="your_twilio_auth_token"
$env:TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"
```
</details>

<details>
<summary><b>macOS / Linux (Bash or Zsh)</b></summary>

```bash
export DB_USERNAME="your_db_username"
export DB_PASSWORD="your_db_password"
export TWILIO_ACCOUNT_SID="your_twilio_account_sid"
export TWILIO_AUTH_TOKEN="your_twilio_auth_token"
export TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"
```
</details>

<details>
<summary><b>IntelliJ IDEA</b></summary>

1. Open **Run → Edit Configurations...**
2. Select the Spring Boot run configuration (`AtmsApplication`).
3. Add the variables above under **Environment variables** (semicolon-separated `KEY=VALUE` pairs or using the table editor).
4. Apply and run.
</details>

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/GiteshPeswani/AttendanceManagementSystem.git
cd AttendanceManagementSystem
```

### 2. Configure MySQL
```sql
CREATE DATABASE IF NOT EXISTS atms2;
```

### 3. Run the Backend (Spring Boot)
```powershell
cd backend
.\gradlew.bat bootRun
```
*(On macOS/Linux, use `./gradlew bootRun`.)*

The backend starts at **`http://localhost:8801`**.

### 4. Run the Frontend (React + Vite)
Open a new terminal:
```powershell
cd frontend
npm install
npm run dev
```
The frontend starts at **`http://localhost:5173`**.

### 5. Build for Verification
```powershell
# Backend build
cd backend
.\gradlew.bat clean build -x test

# Frontend production build
cd frontend
npm run build
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new student or teacher |
| `POST` | `/login` | Public | Form login (`emailId`, `password`) |
| `GET` | `/auth/me` | Authenticated | Get currently logged-in user details |
| `POST` | `/logout` | Authenticated | Log out and end session |

### Subjects (Teacher)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/teacher/addSubject` | `TEACHER` | Create a new subject |
| `GET` | `/teacher/subjects` | `TEACHER` | List teacher's subjects |

### Attendance Sessions
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/createSession` | Authenticated | Create a new attendance session |
| `GET` | `/teacher/sessions` | `TEACHER` | List teacher's sessions |

### Attendance
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/markAttendance/{sessionId}` | Authenticated | Mark attendance for a session |
| `GET` | `/student/attendance` | `STUDENT` | View student's attendance history |

---

## Security Notes

- **No secrets in Git:** `.env`, `.env.*` (except `.env.example`), `application-local.*`, and private key/keystore files are excluded via `.gitignore`.
- **Fail-safe Twilio validation:** If any Twilio variable is missing or left as a placeholder, the backend logs a startup warning and throws an `IllegalStateException` listing the missing variable name(s) when `sendMessage()` is invoked — without printing secret values.
- **Credential rotation:** Always rotate API tokens and database passwords immediately if accidentally exposed, and enable **GitHub Secret Scanning & Push Protection** in repository settings.
- **Production hardening:** Use a dedicated least-privilege MySQL account, keep `JPA_SHOW_SQL=false`, restrict CORS origins to your deployed domain, and review CSRF/cookie settings before going live.

---

## Troubleshooting

- **Backend starts with `Missing required Twilio environment variable(s)` warning:** Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER` in your terminal or IDE run configuration and restart the app.
- **MySQL connection refused / Access denied:** Confirm MySQL is running, the `atms2` database exists, and `DB_USERNAME` / `DB_PASSWORD` match your local MySQL credentials.
- **CORS error from frontend:** Ensure the frontend runs on `http://localhost:5173`, `http://localhost:3000`, or `http://localhost:4200`, which are allowed in `SecurityConfig.java`.
- **Twilio error when sending messages:** Verify your rotated Auth Token is valid and that recipient numbers are verified (for Twilio trial accounts) or joined to the WhatsApp Sandbox (when using `+14155238886`).
