import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(
  _request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  const category = await prisma.category.findUnique({ where: { id: params.categoryId } });
  if (!category) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  return NextResponse.json(category);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  const { name } = await request.json();
  if (!name?.trim()) return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  const category = await prisma.category.update({
    where: { id: params.categoryId },
    data: { name: name.trim() },
  });
  return NextResponse.json(category);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  const count = await prisma.product.count({ where: { categoryId: params.categoryId } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Cannot delete: ${count} product(s) are using this category.` },
      { status: 409 }
    );
  }
  await prisma.category.delete({ where: { id: params.categoryId } });
  return NextResponse.json({ success: true });
}
