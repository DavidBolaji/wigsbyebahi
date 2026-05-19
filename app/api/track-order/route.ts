import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(request: NextRequest) {
  const email   = request.nextUrl.searchParams.get('email')?.trim().toLowerCase() ?? '';
  const orderId = request.nextUrl.searchParams.get('orderId')?.trim().toUpperCase() ?? '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
  }
  if (!orderId || orderId.length < 6) {
    return NextResponse.json({ error: 'A valid Order ID is required.' }, { status: 400 });
  }

  // Match email (case-insensitive) and the Order ID prefix (first 8 chars)
  const orders = await prisma.order.findMany({
    where: { customerEmail: { equals: email } },
    orderBy: { createdAt: 'desc' },
    include: { orderItems: true },
  });

  // Filter by Order ID prefix client-side (avoids DB-level case issues)
  const matched = orders.filter((o) =>
    o.id.replace(/-/g, '').toUpperCase().startsWith(orderId.replace(/-/g, ''))
  );

  if (matched.length === 0) {
    return NextResponse.json({ error: 'No order found for that email and Order ID combination.' }, { status: 404 });
  }

  return NextResponse.json({
    orders: matched.map((o) => ({
      id: o.id,
      status: o.status,
      paymentStatus: o.paymentStatus,
      total: o.total.toString(),
      createdAt: o.createdAt.toISOString(),
      txRef: o.txRef,
      shippingAddress: o.shippingAddress,
      shippingCity: o.shippingCity,
      shippingState: o.shippingState,
      items: o.orderItems.map((item) => ({
        productName: item.productName,
        imageUrl: item.imageUrl,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
      })),
    })),
  });
}
