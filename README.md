# Online Banking Application (Local-Only OTP)

Full-stack starter for an online banking simulation:
- Backend: Node.js + Express + MongoDB
- Frontend: React (Vite)
- Statement templates: JSP

## Features
- User registration/login
- Local OTP verification for login and high-value transfers (no SMS/email providers)
- Savings/current account creation
- Atomic transfer flow using MongoDB transactions
- Paginated transaction ledger
- Fraud flags with configurable rules
- Admin account freeze/unfreeze
- JSP monthly statement page template

## Project Structure
- `backend/` - API and business logic
- `frontend/` - React client
- `jsp/` - JSP statement templates

## Quick Start

### 1) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

## Local OTP Behavior
- OTP is generated and saved in MongoDB (`otp_tokens` collection)
- In development, OTP is returned in API response and logged to server console
- No external OTP platform is used

## Core API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/verify-otp`
- `POST /api/accounts/open`
- `GET /api/accounts/me`
- `POST /api/transfers/initiate`
- `POST /api/transfers/confirm`
- `GET /api/transactions`
- `GET /api/admin/flags`
- `POST /api/admin/accounts/:accountId/freeze`
- `POST /api/admin/accounts/:accountId/unfreeze`

