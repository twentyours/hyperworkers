# Sparkling E-Commerce Security Audit Report

본 문서는 Sparkling 풀스택 쇼핑몰 코드베이스에 대한 전반적인 보안 검토 및 시큐어 코딩(Secure Coding) 검증 결과를 담고 있습니다.

## 1. 입력값 검증 및 SQL Injection 방어 (Data Validation & Injection Strategy)

**결과: 안전함 (Safe)**

- **Prisma ORM 기반 철저한 방어**: 전통적인 RDBMS 환경에서 가장 취약한 SQL Injection 공격은, 사용자의 입력값이 Query 구문에 그대로 결합될 때 발생합니다. 현재 백엔드 로직은 전 구간에 걸쳐 `Prisma Client`를 통해 데이터베이스와 통신하고 있으며, `queryRaw`나 `executeRaw` 등 Raw Query 메서드를 전혀 사용하지 않고 있습니다. 프레임워크 자체의 Prepared Statements 기술로 인해 입력값이 코드로 해석될 여지가 없어 SQL Injection으로부터 원천적으로 보호됩니다.
- **Zod 런타임 타입 검증 (Type Checking)**: 사용자의 외부 입력(Request Body)은 모두 서버 라우트 최상단에서 `Zod` 스키마 밸리데이션(`productSchema`, `createOrderSchema` 등)을 거칩니다. 비정상적인 데이터 타입이나 악의적인 길이의 문자열 우회를 사전 차단하고 있습니다.

## 2. 인증 및 권한 처리의 단일 진실 공급원 (Server-Side Enforced Authorization)

**결과: 강력함 (Strong)**

- **서버 주도 검증 (Backend Authority)**: 프론트엔드의 `AuthGuard`나 상태(State)를 조작하여 강제로 관리자 페이지 컴포넌트를 띄운다 하더라도, 핵심 로직은 철저하게 **서버**에서 보호됩니다. 
    - `backend/src/middleware/auth.ts`의 `adminMiddleware`는 클라이언트가 전달한 JWT 서명을 해독하고 `role === "ADMIN"` 인지를 데이터 수준에서 거부(404 Not Found)합니다. 프론트엔드 탈취만으로는 권한 상승(Privilege Escalation)이 불가능합니다.
- **토큰 탈취 대비 (JWT Strategy)**: 로컬 스토리지에 저장되는 Access Token뿐만 아니라, 향후 토큰 만료를 제어할 수 있도록 `Access + Refresh` JWT 구조가 `utils/jwt.ts`에 이미 설계되어 있어 세션 하이재킹 피해를 최소화할 수 있는 인프라를 갖추고 있습니다.

## 3. 비밀 정보(Secrets) 및 환경변수 격리 (Credentials Management)

**결과: 우수함 (Excellent)**

- **환경 변수 분리 관리**:
    - `JWT_SECRET`, `JWT_REFRESH_SECRET`, `DATABASE_URL` 같은 치명적인 정보는 코드베이스에 전혀 하드코딩되어 있지 않습니다. 이들은 백엔드 `.env` 파일 안에서만 오직 서버 가동 시점에 로드됩니다.
    - 특히 금번 작업된 NICEPAY 결제 모듈의 경우 `NICEPAY_SECRET_KEY`를 서버단 환경 변수에 격리했습니다. 프론트엔드에서 전달받는 `tid` 값을 프론트엔드가 NICEPAY 측으로 승인 요청하는 것이 아니라, **안전한 백엔드 서버(Callback)가 직접 NICEPAY 서버단으로 `Base64(ClientKey:SecretKey)`를 서명하여 통신(Server-to-Server)**하므로 시크릿 키가 브라우저를 통해 유출될 가능성을 완전히 배제했습니다.
- **클라이언트 퍼블릭 키 처리**: 프론트엔드 환경 변수(`.env`)에는 오로지 `VITE_NICEPAY_CLIENT_ID` 만 저장되어 있으며, 이는 노출되어도 인증을 진행할 수 없는 결제창 식별 용도이기 때문에 구조적으로 안전합니다.

---

> [!IMPORTANT]  
> 향후 프로덕션(운영) 서버 배포 시에는 반드시 깃허브(Github) 저장소에 `.env` 파일이 포함되지 않도록 주의해야 하며(이미 `.gitignore`에 처리되어 있음), AWS나 App Runner 배포 시 자체 **환경 변수 주입(Environment Variable Injection)** 설정을 통해 키를 셋업해 주시면 현재의 보안성을 유지할 수 있습니다.
