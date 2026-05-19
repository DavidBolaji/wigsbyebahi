import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') ?? '8')));
  const offset = (page - 1) * limit;
  const q = searchParams.get('q')?.trim() ?? '';
  const category = searchParams.get('category')?.trim() ?? '';
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const isNew = searchParams.get('new') === '1';

  const andFilters: any[] = [];

  if (category) andFilters.push({ category: { name: category } });

  if (minPrice && !Number.isNaN(Number(minPrice))) {
    andFilters.push({ price: { gte: Number(minPrice) } });
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    andFilters.push({ price: { lte: Number(maxPrice) } });
  }

  if (q) {
    andFilters.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ],
    });
  }

  if (isNew) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 3);
    andFilters.push({ createdAt: { gte: cutoff } });
  }

  const where = andFilters.length ? { AND: andFilters } : {};

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((p) => ({ ...p, price: p.price.toString() })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, description, price, imageUrl, stock, category, isFeatured } = body;

  if (!name || !description || !price || !imageUrl || !category) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  let categoryRecord = await prisma.category.findUnique({ where: { name: category } });
  if (!categoryRecord) {
    categoryRecord = await prisma.category.create({ data: { name: category } });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price: Number(price),
      imageUrl,
      stock: Number(stock ?? 10),
      isFeatured: Boolean(isFeatured),
      categoryId: categoryRecord.id,
    },
    include: { category: true },
  });

  return NextResponse.json({ ...product, price: product.price.toString() }, { status: 201 });
}
