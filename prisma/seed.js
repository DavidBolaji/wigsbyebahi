// @ts-check
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const IMG = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

async function main() {
  console.log('🌱 Seeding Wigs by Ebahi database…\n');

  // Clear existing data (safe for dev/test — preserves orders)
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  console.log('🗑️  Cleared existing products & categories');

  // ── Categories ──────────────────────────────────────────────────────────
  const [laceFront, bob, curly, straight] = await Promise.all([
    prisma.category.create({ data: { name: 'Lace Front Wigs' } }),
    prisma.category.create({ data: { name: 'Bob Wigs' } }),
    prisma.category.create({ data: { name: 'Curly Wigs' } }),
    prisma.category.create({ data: { name: 'Straight Wigs' } }),
  ]);
  console.log('✅ 4 categories created');

  // ── Products ─────────────────────────────────────────────────────────────
  const products = [
    // ── LACE FRONT WIGS ──────────────────────────────────────────────────
    {
      name: 'Bone Straight Lace Front Wig',
      description:
        'Ultra-silky bone straight lace front wig in jet black, made from 100% virgin human hair. Pre-plucked with baby hairs, natural hairline. Available in 18"–30".',
      price: 85000,
      imageUrl: IMG('photo-1522337360788-8b13dee7a37e'),
      stock: 15,
      isFeatured: true,
      categoryId: laceFront.id,
    },
    {
      name: 'Body Wave HD Lace Front Wig',
      description:
        'Gorgeous body wave pattern with an invisible HD lace frontal. Full volume, bouncy waves that hold their shape. 13×4 lace, bleached knots, 22 inches.',
      price: 112000,
      imageUrl: IMG('photo-1560066984-138dadb4c035'),
      stock: 12,
      isFeatured: true,
      categoryId: laceFront.id,
    },
    {
      name: '613 Full Blonde Lace Front Wig',
      description:
        'Striking platinum 613 blonde lace front wig, 100% human hair. Straight texture, pre-coloured, ready to install straight from the pack. 22 inches.',
      price: 148000,
      imageUrl: IMG('photo-1464863979621-258859e62245'),
      stock: 8,
      isFeatured: true,
      categoryId: laceFront.id,
    },
    {
      name: 'Deep Wave Lace Front Wig',
      description:
        'Rich deep wave pattern lace front with defined, consistent waves from root to tip. Natural black, can be bleached or coloured. 20 inches, 150% density.',
      price: 95000,
      imageUrl: IMG('photo-1541535650810-10d26f5c2ab3'),
      stock: 10,
      isFeatured: false,
      categoryId: laceFront.id,
    },
    {
      name: 'Ombre Honey Brown Lace Front Wig',
      description:
        'Stunning ombre transition from dark natural roots to warm honey brown ends. Body wave texture, 13×4 lace, natural-looking hairline. 24 inches.',
      price: 118000,
      imageUrl: IMG('photo-1519699047748-de8e457a634e'),
      stock: 7,
      isFeatured: false,
      categoryId: laceFront.id,
    },
    {
      name: 'Burgundy Wine Lace Front Wig',
      description:
        'Bold burgundy red wine pre-coloured straight lace front wig. Full 180% density, 22 inches. Human hair, fade-resistant colour.',
      price: 105000,
      imageUrl: IMG('photo-1488426862026-3ee34a7d66df'),
      stock: 9,
      isFeatured: false,
      categoryId: laceFront.id,
    },

    // ── BOB WIGS ─────────────────────────────────────────────────────────
    {
      name: 'Classic Sleek Bob Wig',
      description:
        'Timeless sleek black blunt-cut bob, chin length. 100% human hair, full lace, easy to flat-iron or wear with natural bounce.',
      price: 58000,
      imageUrl: IMG('photo-1494790108377-be9c29b29330'),
      stock: 14,
      isFeatured: true,
      categoryId: bob.id,
    },
    {
      name: 'Beach Wave Bob Wig',
      description:
        'Relaxed beach-wave bob with a natural, effortless look. Medium density, pre-plucked hairline, sits just below the jaw. 12 inches.',
      price: 64000,
      imageUrl: IMG('photo-1508214751196-bcfd4ca60f91'),
      stock: 11,
      isFeatured: false,
      categoryId: bob.id,
    },
    {
      name: 'Layered A-Line Bob Wig',
      description:
        'Chic layered bob with movement and bounce. Slight A-line cut — longer at the front, tapered at the back. Natural black, 100% human hair.',
      price: 67000,
      imageUrl: IMG('photo-1573497019940-1c28c88b4f3e'),
      stock: 10,
      isFeatured: false,
      categoryId: bob.id,
    },
    {
      name: 'Honey Blonde Short Bob Wig',
      description:
        'Trendy honey blonde short bob wig, straight silky texture. Pre-coloured, ready to wear. Full lace, 10 inches, salon-fresh finish.',
      price: 78000,
      imageUrl: IMG('photo-1554151228-14d9def656e4'),
      stock: 8,
      isFeatured: false,
      categoryId: bob.id,
    },

    // ── CURLY WIGS ────────────────────────────────────────────────────────
    {
      name: 'Kinky Curly Natural Wig',
      description:
        'Gorgeous kinky curly wig with a natural 4C-inspired texture. Full, voluminous, and authentic. Human hair blend, 16 inches, natural black.',
      price: 72000,
      imageUrl: IMG('photo-1594938298603-c8148c4b4028'),
      stock: 13,
      isFeatured: true,
      categoryId: curly.id,
    },
    {
      name: 'Afro Kinky Puff Wig',
      description:
        'Big beautiful afro kinky puff wig. Full, natural-looking style that frames the face boldly. Perfect for a protective look, medium density.',
      price: 68000,
      imageUrl: IMG('photo-1531746020798-e6953c6e8e04'),
      stock: 10,
      isFeatured: false,
      categoryId: curly.id,
    },
    {
      name: 'Water Wave Curly Lace Wig',
      description:
        'Flowy water wave pattern wig with defined, loose curls. Lace front, natural black, 20 inches. Soft to touch and holds moisture well.',
      price: 82000,
      imageUrl: IMG('photo-1544005313-94ddf0286df2'),
      stock: 9,
      isFeatured: false,
      categoryId: curly.id,
    },
    {
      name: 'Faux Dreadlocks Loc Wig',
      description:
        'Authentic-looking faux loc dreadlocks wig. Long, thick, natural-colour locs for a bold, protective style statement. Lightweight and comfortable.',
      price: 92000,
      imageUrl: IMG('photo-1487412947147-5cebf100ffc2'),
      stock: 7,
      isFeatured: false,
      categoryId: curly.id,
    },
    {
      name: 'Deep Wave Bouncy Curly Wig',
      description:
        'Defined deep wave curly wig with consistent wave pattern from root to tip. 100% human hair, natural black, 22 inches. Full and bouncy.',
      price: 87000,
      imageUrl: IMG('photo-1558618666-fcd25c85cd64'),
      stock: 11,
      isFeatured: false,
      categoryId: curly.id,
    },

    // ── STRAIGHT WIGS ─────────────────────────────────────────────────────
    {
      name: 'Bone Straight 30-Inch Wig',
      description:
        'Luxurious extra-long 30 inch bone straight wig. Super sleek, ultra-smooth finish. 100% raw human hair, jet black, full 200% density.',
      price: 135000,
      imageUrl: IMG('photo-1506794778202-cad84cf45f1d'),
      stock: 8,
      isFeatured: true,
      categoryId: straight.id,
    },
    {
      name: 'Silky Straight Dark Brown Wig',
      description:
        'Silky smooth straight wig in warm dark brown shade. 22 inches, 150% density. Easy to maintain, natural-looking roots.',
      price: 72000,
      imageUrl: IMG('photo-1555252333-9f8e92e65df9'),
      stock: 12,
      isFeatured: false,
      categoryId: straight.id,
    },
    {
      name: 'Glueless Straight Natural Wig',
      description:
        'Beginner-friendly glueless straight wig with adjustable straps and combs. No glue needed, natural black, 20 inches, 130% density.',
      price: 65000,
      imageUrl: IMG('photo-1573496359142-b8d87734a5a2'),
      stock: 15,
      isFeatured: false,
      categoryId: straight.id,
    },
    {
      name: 'Piano Highlight Straight Wig',
      description:
        'Trendy piano colour straight wig — natural black and chestnut brown chunky highlights throughout. Full lace, 24 inches, silky straight.',
      price: 98000,
      imageUrl: IMG('photo-1596755389378-c31d21fd1273'),
      stock: 9,
      isFeatured: false,
      categoryId: straight.id,
    },
  ];

  await prisma.product.createMany({ data: products });
  console.log(`✅ ${products.length} products created`);
  console.log('\n🎉 Database seeded successfully!');
  console.log(`   • ${products.filter((p) => p.isFeatured).length} featured products`);
  console.log(`   • Price range: ₦${Math.min(...products.map((p) => p.price)).toLocaleString()} – ₦${Math.max(...products.map((p) => p.price)).toLocaleString()}`);
}

main()
  .catch((e) => {
    console.error('\n❌ Seed failed:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
