import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { requireAuth } from "@/lib/session";
import { APP_URL } from "@/lib/env";
import { bookingSchema } from "@/lib/validations";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { vehicleId, startTime, endTime } = parsed.data;
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || !vehicle.isActive) {
      return NextResponse.json({ error: "Vehicle not available" }, { status: 400 });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const totalHours = Math.round(((end.getTime() - start.getTime()) / 3600000) * 100) / 100;
    const totalPrice = totalHours * vehicle.hourlyRate;

    const existingBookings = await prisma.booking.findMany({
      where: {
        vehicleId,
        status: { in: ["PENDING", "CONFIRMED", "PAID"] },
        OR: [
          { startTime: { lte: end }, endTime: { gte: start } },
        ],
      },
    });

    if (existingBookings.length > 0) {
      return NextResponse.json({ error: "Time slot is not available" }, { status: 409 });
    }

    const booking = await prisma.booking.create({
      data: {
        userId: user.userId,
        vehicleId,
        startTime: start,
        endTime: end,
        totalHours,
        totalPrice,
        status: "PENDING",
      },
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "gbp",
            product_data: { name: `${vehicle.name} - Lorry Hire` },
            unit_amount: Math.round(totalPrice * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${APP_URL}/dashboard?paid=1`,
      cancel_url: `${APP_URL}/book?cancelled=1`,
      metadata: { bookingId: booking.id },
    });

    return NextResponse.json({ url: session.url! });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
