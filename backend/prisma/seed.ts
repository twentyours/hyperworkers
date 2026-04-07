import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Sparkling database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin1234", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sparkling.kr" },
    update: {},
    create: {
      email: "admin@sparkling.kr",
      password: adminPassword,
      name: "Sparkling Admin",
      role: Role.ADMIN,
    },
  });
  console.log(`  ✓ Admin user: ${admin.email}`);

  // Create test user
  const userPassword = await bcrypt.hash("user1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@sparkling.kr" },
    update: {},
    create: {
      email: "user@sparkling.kr",
      password: userPassword,
      name: "테스트 유저",
      role: Role.USER,
    },
  });
  console.log(`  ✓ Test user: ${user.email}`);

  // Create products
  const products = [
    {
      name: "Sparkling 시그니처 오버핏 맨투맨",
      description: "Sparkling의 시그니처 아이템. 460g 헤비 코튼으로 세탁 후에도 형태를 유지하며, 넉넉한 실루엣으로 남녀 모두 편안하게 착용 가능합니다.",
      price: 59000,
      images: [
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: ["블랙", "차콜", "아이보리"],
      stock: 150,
      tag: "BEST",
      category: "oversized",
      fabricInfo: "코튼 100% | 460g 헤비 웨이트 | 세미 브러시드 안감",
      fitGuide: "오버핏 — 평소 사이즈 또는 한 사이즈 다운 추천. 남성 175cm 기준 L 착용 시 박시한 핏.",
    },
    {
      name: "소프트 기모 라운드넥 맨투맨",
      description: "부드러운 기모 안감으로 겨울에도 따뜻하게. 라운드넥 디자인으로 깔끔한 실루엣을 연출합니다.",
      price: 49000,
      images: [
        "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL"],
      colors: ["차콜", "네이비", "베이지"],
      stock: 200,
      tag: "NEW",
      category: "brushed",
      fabricInfo: "코튼 80% + 폴리에스터 20% | 기모 안감 | 320g",
      fitGuide: "레귤러핏 — 평소 사이즈 추천. 여성 165cm 기준 M 착용 시 적당한 여유.",
    },
    {
      name: "프렌치 테리 크롭 스웨트셔츠",
      description: "크롭 기장으로 하이웨이스트 하의와 완벽한 밸런스. 프렌치 테리 원단으로 가볍고 통기성이 좋습니다.",
      price: 45000,
      images: [
        "https://images.unsplash.com/photo-1572495532056-8583af1cbae0?w=800&q=80",
      ],
      sizes: ["S", "M", "L"],
      colors: ["화이트", "라벤더", "민트"],
      stock: 120,
      tag: "NEW",
      category: "crop",
      fabricInfo: "코튼 100% | 프렌치 테리 | 280g | 크롭 기장",
      fitGuide: "크롭핏 — 평소 사이즈 추천. 배꼽 라인 기장.",
    },
    {
      name: "레터링 프린트 루즈핏 맨투맨",
      description: "미니멀한 레터링 포인트. 세탁 후에도 프린트가 유지되는 고품질 실크 스크린 방식.",
      price: 52000,
      images: [
        "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&q=80",
      ],
      sizes: ["M", "L", "XL", "2XL"],
      colors: ["블랙", "그레이"],
      stock: 80,
      tag: null,
      category: "lettering",
      fabricInfo: "코튼 100% | 400g | 실크 스크린 프린트",
      fitGuide: "루즈핏 — 한 사이즈 다운 가능. 넉넉한 핏 선호 시 평소 사이즈.",
    },
    {
      name: "와플 니트 맨투맨",
      description: "유니크한 와플 조직감이 매력적인 맨투맨. 단독 착용은 물론 레이어링에도 적합합니다.",
      price: 62000,
      images: [
        "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL"],
      colors: ["아이보리", "카멜", "차콜"],
      stock: 60,
      tag: "BEST",
      category: "oversized",
      fabricInfo: "코튼 70% + 아크릴 30% | 와플 조직 | 380g",
      fitGuide: "세미 오버핏 — 평소 사이즈 추천.",
    },
    {
      name: "오가닉 코튼 데일리 맨투맨",
      description: "유기농 코튼 100%로 피부에 자극 없이 부드럽게. 매일 입어도 질리지 않는 기본 디자인.",
      price: 39000,
      images: [
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: ["화이트", "블랙", "네이비", "그레이"],
      stock: 300,
      tag: null,
      category: "daily",
      fabricInfo: "오가닉 코튼 100% | GOTS 인증 | 300g",
      fitGuide: "레귤러핏 — 평소 사이즈 추천.",
    },
    {
      name: "피그먼트 워싱 세미오버 맨투맨",
      description: "빈티지 피그먼트 워싱으로 착용할수록 매력적인 컬러감. 독특한 무드를 연출하는 프리미엄 아이템.",
      price: 55000,
      images: [
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["워싱블랙", "워싱네이비", "워싱카키"],
      stock: 90,
      tag: "NEW",
      category: "oversized",
      fabricInfo: "코튼 100% | 피그먼트 다잉 | 420g",
      fitGuide: "세미 오버핏 — 평소 사이즈 추천. 워싱 특성상 컬러 톤 차이 있을 수 있음.",
    },
    {
      name: "플리스 기모 맨투맨 — 프리미엄",
      description: "극세사 플리스 안감으로 최상의 보온성. 한겨울에도 따뜻하게, Sparkling의 프리미엄 기모 라인.",
      price: 68000,
      images: [
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: ["블랙", "다크그레이"],
      stock: 100,
      tag: "BEST",
      category: "brushed",
      fabricInfo: "면 80% + 폴리 20% | 극세사 플리스 기모 | 500g",
      fitGuide: "레귤러핏 — 기모 두께 고려하여 평소 사이즈 추천.",
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.name }, // will fail, so always creates
      update: p,
      create: p,
    });
  }
  // If upsert fails due to id mismatch, use createMany
  const existingCount = await prisma.product.count();
  if (existingCount === 0) {
    await prisma.product.createMany({ data: products });
  }
  console.log(`  ✓ ${products.length} products seeded`);

  // Create FAQ entries
  const faqs = [
    {
      question: "배송은 얼마나 걸리나요?",
      answer: "결제 완료 후 1~3 영업일 내 출고되며, 출고 후 1~2일 내 수령 가능합니다. (제주/도서산간 추가 1~2일)",
      isPublic: true,
    },
    {
      question: "교환/반품은 어떻게 하나요?",
      answer: "수령 후 7일 이내 교환/반품 신청 가능합니다. 단순 변심의 경우 왕복 배송비가 부과됩니다.",
      isPublic: true,
    },
    {
      question: "사이즈 교환이 가능한가요?",
      answer: "재고가 있는 경우 사이즈 교환이 가능합니다. 마이페이지 > 주문내역에서 교환 신청을 해주세요.",
      isPublic: true,
    },
    {
      question: "맨투맨 세탁 방법이 궁금해요.",
      answer: "찬물 또는 미지근한 물에 뒤집어서 단독세탁을 추천합니다. 건조기 사용 시 수축이 있을 수 있습니다.",
      isPublic: true,
    },
    {
      question: "회원 혜택이 있나요?",
      answer: "회원가입 시 첫 구매 15% 할인 쿠폰이 발급되며, 구매 금액에 따라 등급별 추가 할인이 적용됩니다.",
      isPublic: true,
    },
  ];

  for (const faq of faqs) {
    await prisma.fAQQuestion.create({ data: faq });
  }
  console.log(`  ✓ ${faqs.length} FAQ entries seeded`);

  console.log("\n✅ Seeding complete!");
  console.log("  Admin login: admin@sparkling.kr / admin1234");
  console.log("  User login:  user@sparkling.kr / user1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
