"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string;
  email: string;
}

interface Vehicle {
  id: string;
  name: string;
  description: string | null;
  hourlyRate: number;
  isActive: boolean;
  _count?: { bookings: number };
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
  user: User;
  vehicle: Vehicle;
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<"bookings" | "vehicles">("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vName, setVName] = useState("");
  const [vDesc, setVDesc] = useState("");
  const [vRate, setVRate] = useState("");
  const [vError, setVError] = useState("");

  function fetchData() {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/bookings").then((r) => r.json()),
      fetch("/api/admin/vehicles").then((r) => r.json()),
    ])
      .then(([bData, vData]) => {
        if (bData.bookings) setBookings(bData.bookings);
        if (vData.vehicles) setVehicles(vData.vehicles);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function updateBookingStatus(id: string, status: string) {
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchData();
  }

  async function addVehicle(e: React.FormEvent) {
    e.preventDefault();
    setVError("");
    const rate = parseFloat(vRate);
    if (!vName || isNaN(rate) || rate <= 0) {
      setVError("Name and a valid hourly rate are required.");
      return;
    }
    await fetch("/api/admin/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: vName, description: vDesc, hourlyRate: rate }),
    });
    setVName("");
    setVDesc("");
    setVRate("");
    setShowAddVehicle(false);
    fetchData();
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PAID: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-zinc-900 mb-6">Admin Dashboard</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "bookings"
              ? "bg-blue-600 text-white"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          Bookings
        </button>
        <button
          onClick={() => setActiveTab("vehicles")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "vehicles"
              ? "bg-blue-600 text-white"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          Vehicles
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Loading...</div>
      ) : activeTab === "bookings" ? (
        <div className="space-y-3">
          {bookings.length === 0 && (
            <p className="text-zinc-500 text-center py-12">No bookings yet.</p>
          )}
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-zinc-200 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-900">{b.vehicle.name}</h3>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[b.status] || "bg-zinc-100 text-zinc-800"}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 mt-1">
                    {b.user.name} &lt;{b.user.email}&gt;
                  </p>
                  <p className="text-sm text-zinc-500">
                    {formatDate(b.startTime)} &ndash; {formatDate(b.endTime)}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {b.totalHours} hrs &middot; &pound;{b.totalPrice.toFixed(2)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {b.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(b.id, "CONFIRMED")}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => updateBookingStatus(b.id, "CANCELLED")}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {b.status === "CONFIRMED" && (
                    <button
                      onClick={() => updateBookingStatus(b.id, "PAID")}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors"
                    >
                      Mark Paid
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowAddVehicle(!showAddVehicle)}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {showAddVehicle ? "Cancel" : "Add Vehicle"}
            </button>
          </div>

          {showAddVehicle && (
            <form onSubmit={addVehicle} className="mb-6 bg-white rounded-xl border border-zinc-200 p-5 space-y-4">
              {vError && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{vError}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Vehicle name"
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={vDesc}
                  onChange={(e) => setVDesc(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Hourly rate (£)"
                  value={vRate}
                  onChange={(e) => setVRate(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Save Vehicle
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.length === 0 && (
              <p className="text-zinc-500 col-span-full text-center py-12">No vehicles yet.</p>
            )}
            {vehicles.map((v) => (
              <div key={v.id} className="bg-white rounded-xl border border-zinc-200 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-zinc-900">{v.name}</h3>
                    {v.description && (
                      <p className="text-sm text-zinc-500 mt-1">{v.description}</p>
                    )}
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      v.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {v.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-lg font-bold text-blue-600">
                    &pound;{v.hourlyRate.toFixed(2)}<span className="text-sm font-normal text-zinc-500">/hr</span>
                  </span>
                  <span className="text-zinc-400">
                    {v._count?.bookings ?? 0} bookings
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
