import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
  const limit = Math.min(50, Number(searchParams.get('limit') ?? '10'));
  const offset = (page - 1) * limit;
  const q = searchParams.get('q')?.trim() ?? '';
  const from = searchParams.get('from') ?? '';
  const to = searchParams.get('to') ?? '';

  const where: Record<string, unknown> = {};
  if (q) where.customerPhone = { contains: q, mode: 'insensitive' };
  if (from || to) {
    const createdAt: Record<string, Date> = {};
    if (from) createdAt.gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setDate(toDate.getDate() + 1);
      createdAt.lte = toDate;
    }
    where.createdAt = createdAt;
  }

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { orderItems: true },
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((o) => ({ ...o, total: o.total.toString() })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { transactionId, txRef, customer, items, total, paidCurrency, paidAmount } = body;

  if (!transactionId || !txRef || !customer?.email || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Invalid order payload.' }, { status: 400 });
  }

  const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!flwSecret) {
    return NextResponse.json({ error: 'Payment gateway not configured.' }, { status: 500 });
  }

  // Idempotency: check if order already exists for this transaction
  const existing = await prisma.order.findUnique({ where: { transactionId } });
  if (existing) {
    return NextResponse.json({ orderId: existing.id, duplicate: true });
  }

  // Verify payment with Flutterwave
  let verifiedAmount: number;
  let verifiedCurrency: string;
  try {
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
      {
        headers: {
          Authorization: `Bearer ${flwSecret}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const verifyData = await verifyRes.json();

    if (verifyData.status !== 'success' || verifyData.data?.status !== 'successful') {
      return NextResponse.json({ error: 'Payment verification failed.' }, { status: 402 });
    }
    verifiedAmount = Number(verifyData.data.amount);
    verifiedCurrency = String(verifyData.data.currency ?? 'NGN').toUpperCase();
  } catch {
    return NextResponse.json({ error: 'Could not verify payment.' }, { status: 502 });
  }

  // Verify the currency and amount match what was charged (1% tolerance for rounding)
  const expectedCurrency = (paidCurrency ?? 'NGN').toUpperCase();
  const expectedAmount = Number(paidAmount ?? total);
  if (verifiedCurrency !== expectedCurrency || verifiedAmount < expectedAmount * 0.99) {
    return NextResponse.json({ error: 'Payment amount or currency mismatch.' }, { status: 402 });
  }

  const order = await prisma.order.create({
    data: {
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      shippingAddress: customer.address ?? '',
      shippingCity: customer.city ?? '',
      shippingState: customer.state ?? '',
      transactionId,
      txRef,
      paymentStatus: 'PAID',
      status: 'PROCESSING',
      total: Number(total),
      orderItems: {
        create: items.map((item: any) => ({
          productId: item.productId,
          productName: item.name,
          imageUrl: item.imageUrl,
          quantity: Number(item.quantity),
          unitPrice: Number(item.price),
        })),
      },
    },
    include: { orderItems: true },
  });

  // Decrement stock for each item
  await Promise.allSettled(
    items.map((item: any) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: Number(item.quantity) } },
      })
    )
  );

  return NextResponse.json({ orderId: order.id });
}
