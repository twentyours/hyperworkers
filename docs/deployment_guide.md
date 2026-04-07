# Sparkling E-Commerce 배포 가이드 (Deployment Strategy)

Sparkling 쇼핑몰은 최신 모던 웹 아키텍처에 맞게 철저히 **마이크로서비스 형태로 분리(Decoupled)** 되어 설계되었습니다. 따라서 각 파트를 분리하여 개별 외부 플랫폼에 최적화된 형태로 배포할 수 있습니다. 

현재 작업하신 프로젝트 폴더 내 파일 분리 구조 및 외부 플랫폼 배포 전략은 다음과 같습니다.

---

## 1. 프론트엔드 (Frontend) 플랫폼 배포

**배포 대상 폴더**: `/frontend` 전체 디렉토리
**정적 빌드물**: `/frontend/dist` (빌드 후 생성됨)

### 추천 배포 플랫폼
- **Vercel** 또는 **Netlify**: Github 연동을 통해 커밋 발생 시 자동 배포 (CI/CD 기본 지원)
- **AWS S3 + CloudFront**: 프로덕션 레벨의 글로벌 캐싱 및 무제한 오토스케일링. (현재 `/frontend/Dockerfile`과 `nginx.conf` 파일이 있어 Docker 컨테이너 렌더링도 원할시 가능)

### 배포 시 설정 (환경 변수)
플랫폼 설정의 **Environment Variables**에 아래 값을 넣어주세요:
- `VITE_API_URL`: 배포될 진짜 백엔드 서버 주소 (예: `https://api.sparkling.kr/api`)
- `VITE_NICEPAY_CLIENT_ID`: (운영계 반영 시) 나이스페이 운영계 Client Key

### 배포 실행 명렁어
모든 플랫폼의 `Build Command` 항목에는 `npm run build`를 설정하고, `Publish Directory`는 `dist` 로 설정하면 완료됩니다.

---

## 2. 백엔드 (Backend) 플랫폼 배포

**배포 대상 폴더**: `/backend` 전체 디렉토리
**핵심 배포 수단**: 폴더 내 미리 작성된 `Dockerfile`

### 추천 배포 플랫폼
- **AWS App Runner** 또는 **Render** / **Railway**: Github 레포지토리를 연결해 주거나 Docker 컨테이너 레지스트리를 연결하면 즉석에서 무중단 자동 서버를 띄워주는 완전 관리형 CaaS(Container as a Service).

### 배포 시 설정 (환경 변수 `.env`)
백엔드 플랫폼 설정에는 강력한 보안키가 요구됩니다:
- `DATABASE_URL`: 밑에서 만들 원격 데이터베이스 연결 주소
- `JWT_SECRET`: 유출되면 안 되는 무작위 서명 문자열 세팅
- `JWT_REFRESH_SECRET`: 리프레시 토큰용 무작위 서명 문자열
- `FRONTEND_URL`: CORS(보안) 허용을 위해 배포된 프론트엔드 도메인 (예: `https://sparkling.kr`)
- `NICEPAY_CLIENT_ID`, `NICEPAY_SECRET_KEY`: 운영계 PG 결제 보안 키들

---

## 3. 데이터베이스 (Database) 플랫폼 구축

데이터베이스는 파일을 통째로 올리는 것이 아니라 서비스 제공자에서 **클러스터를 생성하고 URL만 받아와 백엔드에 연결**하는 것입니다.

### 추천 배포 플랫폼
- **AWS RDS (PostgreSQL)**: 대규모 트래픽 및 백업 관리에 가장 안정적이며 현업 필수 스토리지.
- **Supabase (PostgreSQL)**: 완전 관리형 무료 티어 제공, 스타트업에서 빠르게 RDS를 대체하는 트렌드 플랫폼.

### 연결 및 구성 절차
1. 외부 플랫폼에서 PostgreSQL 인스턴스를 하나 엽니다.
2. 접속용 URI(`postgresql://...`) 문구 하나를 제공해줍니다.
3. 이 URI를 **백엔드 구성의 `DATABASE_URL` 환경 변수**로 저장합니다. 
4. 이후 로컬 또는 백엔드의 배포 스크립트에서 **`npx prisma db push`** 를 단 한 번만 실행해주면, 로컬에서 구축했던 쇼핑몰 테이블 및 관계(User, Order, Product 등)가 프로덕션에 원격 매핑됩니다.

---

## 4. 스토리지 (Storage - 이미지 및 정적 에셋)

프론트엔드 번들에 포함되는 로고 이외에, 룩북, 상품 이미지 피드, 유저 업로드 파일들은 전부 별도의 오브젝트(객체) 스토리지에 분리되어야 합니다.

### 추천 배포 플랫폼
- **AWS S3 (Simple Storage Service)**

### 적용 방식
1. AWS S3 버킷을 하나 생성하고 퍼블릭 조회가 가능하도록 권한을 열어둡니다. (예: `sparkling-assets`)
2. 쇼핑몰 관리자 대시보드(Admin)에서 상품을 등록할 때 이미지 주소를 입력하는 폼이 존재합니다. S3에 이미지를 업로드 한 뒤 발급받은 URL(예: `https://sparkling-assets.s3.amazon.com/item1.jpg`)을 데이터베이스에 문자열 텍스트 형태로 저장하게 됩니다.
3. 이렇게 하면 프론트엔드는 데이터베이스의 URL만 읽어서 초고속으로 사진을 출력할 수 있습니다.

---

## 요약 프로세스 (The Launch Sequence)

가장 이상적이고 순조로운 배포(Launch) 순서는 다음과 같습니다:

1. **AWS RDS (DB)** 인스턴스를 먼저 오픈해서 주소 획득 -> `DATABASE_URL` 확보
2. **AWS App Runner** 에 `/backend` 코드를 기반으로 서버 배포 (이때 DB 주소를 먹임) -> Backend 도메인 확보
3. **AWS S3** 스토리지 버킷 오픈 -> 배포 후 이미지는 이곳에 올릴 예정
4. **Vercel** 에 `/frontend` 코드 기반으로 프론트 배포 (이때 확보된 Backend 도메인을 API URL로 먹임) -> Frontend 도메인 확보 (실제 사용자 접속용 도메인 매핑)
5. **NICEPAY(나이스페이)** PG사에 `FRONTEND_URL` 도메인 사용을 승인받고 운영계 도메인 심사요청 완료.
