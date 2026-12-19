import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Tạo tài khoản Admin (email: admin@minishop.com / pass: 123456)
  const adminPassword = await bcrypt.hash('123456', 10);
  await prisma.user.upsert({
    where: { email: 'admin@minishop.com' },
    update: {},
    create: {
      email: 'admin@minishop.com',
      name: 'Admin MiniShop',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // 2. Tạo 6 sản phẩm mẫu nếu bảng Product đang trống
  const count = await prisma.product.count();
  if (count === 0) {
    await prisma.product.createMany({
      data: [
        {
          name: 'Bàn phím cơ Keychron K2',
          description: 'Bàn phím cơ không dây layout 75%, switch Gateron Brown, LED RGB.',
          price: 1850000,
          stock: 15,
          category: 'Phụ kiện',
          imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600',
        },
        {
          name: 'Chuột Logitech MX Master 3S',
          description: 'Chuột công thái học không dây, cuộn siêu nhanh, kết nối 3 thiết bị.',
          price: 2390000,
          stock: 10,
          category: 'Phụ kiện',
          imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600',
        },
        {
          name: 'Tai nghe Sony WH-1000XM5',
          description: 'Tai nghe chụp tai chống ồn chủ động hàng đầu, pin 30 giờ.',
          price: 7490000,
          stock: 8,
          category: 'Âm thanh',
          imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600',
        },
        {
          name: 'Màn hình LG UltraWide 29 inch',
          description: 'Tấm nền IPS, độ phân giải WFHD, hỗ trợ chia đôi màn hình code cực sướng.',
          price: 5200000,
          stock: 5,
          category: 'Màn hình',
          imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600',
        },
        {
          name: 'Loa Bluetooth Marshall Emberton II',
          description: 'Âm thanh 360 độ mạnh mẽ, thiết kế cổ điển, chống nước IP67.',
          price: 3990000,
          stock: 12,
          category: 'Âm thanh',
          imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600',
        },
        {
          name: 'Đèn màn hình Xiaomi Mi Light Bar',
          description: 'Chống lóa mắt khi làm việc ban đêm, điều chỉnh độ sáng không dây.',
          price: 890000,
          stock: 20,
          category: 'Phụ kiện',
          imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600',
        },
      ],
    });
  }

  console.log('Seed dữ liệu thành công! (Admin: admin@minishop.com / 123456)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });