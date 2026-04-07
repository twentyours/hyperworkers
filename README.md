# Sparkling — Premium Unisex Sweatshirt E-Commerce

남녀 공용 프리미엄 맨투맨 쇼핑몰 **Sparkling**의 풀스택 프로젝트입니다.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite) + TypeScript + Tailwind CSS |
| Backend | Node.js (Express) + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (Access + Refresh Token) |
| State | Zustand |
| Animation | Framer Motion |
| DevOps | Docker + Nginx |

## Quick Start

### 1. Docker Compose (전체 스택)

```bash
docker-compose up -d
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- PostgreSQL: localhost:5432

### 2. Local Development

**Backend:**
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sparkling.kr | admin1234 |
| User | user@sparkling.kr | user1234 |

## Pages

- `/` — 홈 (Hero 슬라이더 + 추천 상품)
- `/shop` — 전체 상품
- `/shop/:id` — 상품 상세 (랜딩 스타일)
- `/faq` — 자주 묻는 질문
- `/login` — 로그인
- `/register` — 회원가입
- `/cart` — 장바구니
- `/checkout` — 주문/결제
- `/admin` — 관리자 대시보드
- `/admin/products` — 상품 관리
- `/admin/orders` — 주문 관리
- `/admin/faq` — FAQ 관리

## API Endpoints

See `backend/src/routes/` for full API documentation.

## AWS Deployment

- Frontend → S3 + CloudFront (or Docker on App Runner)
- Backend → AWS App Runner (Docker)
- Database → AWS RDS (PostgreSQL)
