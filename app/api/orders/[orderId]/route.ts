import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(
  _request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { orderItems: true },
  });
  if (!order) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  return NextResponse.json({ ...order, total: order.total.toString() });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const { status } = await request.json();
  const validStatuses = ['PROCESSING', 'SHIPPED', 'DELIVERED'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }
  const order = await prisma.order.update({
    where: { id: params.orderId },
    data: { status },
  });
  return NextResponse.json({ ...order, total: order.total.toString() });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { orderItems: true },
  });
  if (!order) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

  // If delivered, restore stock
  if (order.status === 'DELIVERED') {
    await Promise.allSettled(
      order.orderItems.map((item) =>
        prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        })
      )
    );
  }

  await prisma.orderItem.deleteMany({ where: { orderId: params.orderId } });
  await prisma.order.delete({ where: { id: params.orderId } });
  return NextResponse.json({ success: true });
}
