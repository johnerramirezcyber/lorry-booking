"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Vehicle {
  id: string;
  name: string;
  hourlyRate: number;
}

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  totalPrice: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  vehicle: Vehicle;
}

export default function DashboardClient({ paid }: { paid: boolean }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (data.bookings) setBookings(data.bookings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusBadge(status: string) {
    const styles: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      CONFIRMED: "bg-blue-100 text-blue-800",
      PAID: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return (
      <span
        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || "bg-zinc-100 text-zinc-800"}`}
      >
        {status}
      </span>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {paid && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          Payment successful! Your booking is confirmed.
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">My Bookings</h1>
        <Link
          href="/book"
          className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Book a Lorry
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-zinc-200">
          <p className="text-zinc-500">No bookings yet.</p>
          <Link
            href="/book"
            className="mt-4 inline-block text-blue-600 hover:underline font-medium"
          >
            Book your first lorry
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl border border-zinc-200 p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-zinc-900 text-lg">
                    {booking.vehicle.name}
                  </h3>
                  <p className="text-sm text-zinc-500 mt-1">
                    {formatDate(booking.startTime)} &ndash; {formatDate(booking.endTime)}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {booking.totalHours} hrs &middot; &pound;{booking.totalPrice.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  {getStatusBadge(booking.status)}
                  <p className="text-xs text-zinc-400 mt-1">
                    Booked {new Date(booking.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
