import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(
  _request: NextRequest,
  { params }: { params: { productId: string } }
) {
  const product = await prisma.product.findUnique({
    where: { id: params.productId },
    include: { category: true },
  });
  if (!product) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  return NextResponse.json({ ...product, price: product.price.toString() });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  const body = await request.json();
  const { name, description, price, imageUrl, stock, category, isFeatured } = body;

  let categoryId: string | undefined;
  if (category) {
    let cat = await prisma.category.findUnique({ where: { name: category } });
    if (!cat) cat = await prisma.category.create({ data: { name: category } });
    categoryId = cat.id;
  }

  const product = await prisma.product.update({
    where: { id: params.productId },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price: Number(price) }),
      ...(imageUrl !== undefined && { imageUrl }),
      ...(stock !== undefined && { stock: Number(stock) }),
      ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
      ...(categoryId && { categoryId }),
    },
    include: { category: true },
  });

  return NextResponse.json({ ...product, price: product.price.toString() });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { productId: string } }
) {
  await prisma.orderItem.deleteMany({ where: { productId: params.productId } });
  await prisma.product.delete({ where: { id: params.productId } });
  return NextResponse.json({ success: true });
}
