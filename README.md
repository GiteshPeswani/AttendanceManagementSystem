# Attendance Management System (ATMS)

Full-stack attendance management system built with **Spring Boot 3 (Java 21)**, **MySQL**, **Apache Kafka**, **Twilio** (SMS/WhatsApp notifications), and **React (Vite)**.

## Environment Configuration

All sensitive credentials (Twilio and MySQL) are loaded from environment variables. **Never commit real credentials or `.env` files to Git.**

Copy [`.env.example`](.env.example) as a reference for the required variables:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DB_URL` | No | `jdbc:mysql://localhost:3306/atms2` | MySQL JDBC connection URL |
| `DB_USERNAME` | Yes | *(none)* | MySQL database username |
| `DB_PASSWORD` | Yes | *(none)* | MySQL database password |
| `TWILIO_ACCOUNT_SID` | Yes (for notifications) | *(none)* | Twilio Account SID from Twilio Console |
| `TWILIO_AUTH_TOKEN` | Yes (for notifications) | *(none)* | Rotated Twilio Auth Token from Twilio Console |
| `TWILIO_PHONE_NUMBER` | Yes (for notifications) | *(none)* | Twilio sender phone number in E.164 format (e.g. `+1XXXXXXXXXX`) |
| `KAFKA_BOOTSTRAP_SERVERS` | No | `localhost:9092` | Kafka broker address |
| `SERVER_PORT` | No | `8801` | Backend HTTP server port |
| `JPA_DDL_AUTO` | No | `update` | Hibernate `ddl-auto` setting |
| `JPA_SHOW_SQL` | No | `false` | Log SQL queries (`true`/`false`) |

> **Security Note:** If any Twilio variable is missing or left as a placeholder, the backend logs a startup warning and throws an `IllegalStateException` naming the missing variable(s) when attempting to send a notification.

### Setting Environment Variables Locally

**PowerShell (Windows):**
```powershell
$env:DB_USERNAME="your_db_username"
$env:DB_PASSWORD="your_db_password"
$env:TWILIO_ACCOUNT_SID="your_twilio_account_sid"
$env:TWILIO_AUTH_TOKEN="your_twilio_auth_token"
$env:TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"
```

**macOS / Linux (Bash/Zsh):**
```bash
export DB_USERNAME="your_db_username"
export DB_PASSWORD="your_db_password"
export TWILIO_ACCOUNT_SID="your_twilio_account_sid"
export TWILIO_AUTH_TOKEN="your_twilio_auth_token"
export TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"
```

**IntelliJ IDEA:**
Go to **Run → Edit Configurations → Environment variables** and add the variables listed above (do not hardcode them in `application.yaml`).

## Running the Project

### Backend (Spring Boot)
```powershell
cd backend
.\gradlew.bat bootRun
```

### Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```

## Security Best Practices

- Keep `.env` files untracked (already ignored via `.gitignore`).
- Rotate your Twilio Auth Token immediately if it is ever exposed.
- Use least-privilege database credentials in production instead of root/admin accounts.
- Avoid enabling `JPA_SHOW_SQL=true` in production environments.
