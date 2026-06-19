"use client";

import { useEffect, useState } from "react";

interface Vehicle {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  hourlyRate: number;
  isActive: boolean;
}

export default function BookPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/vehicles")
      .then((res) => res.json())
      .then((data) => {
        if (data.vehicles) setVehicles(data.vehicles);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function calculateHours() {
    if (!startDate || !startTime || !endDate || !endTime) return null;
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    const hours = (end.getTime() - start.getTime()) / 3600000;
    return hours > 0 ? Math.round(hours * 100) / 100 : null;
  }

  function calculatePrice() {
    const hours = calculateHours();
    if (!hours || !selectedVehicle) return null;
    return hours * selectedVehicle.hourlyRate;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedVehicle || !startDate || !startTime || !endDate || !endTime) return;

    const hours = calculateHours();
    if (!hours) {
      setError("End time must be after start time.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: selectedVehicle.id,
          startTime: new Date(`${startDate}T${startTime}`).toISOString(),
          endTime: new Date(`${endDate}T${endTime}`).toISOString(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create booking");
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const hours = calculateHours();
  const totalPrice = calculatePrice();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-zinc-900 mb-2">Book a Lorry</h1>
      <p className="text-zinc-500 mb-8">Select a vehicle and choose your rental period.</p>

      {error && (
        <div className="mb-6 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 bg-green-50 text-green-700 text-sm px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Loading vehicles...</div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-zinc-200">
          <p className="text-zinc-500">No vehicles available right now.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {vehicles.map((v) => (
              <button
                type="button"
                key={v.id}
                onClick={() => setSelectedVehicle(v)}
                className={`text-left p-5 rounded-xl border-2 transition-all ${
                  selectedVehicle?.id === v.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <h3 className="font-semibold text-zinc-900">{v.name}</h3>
                {v.description && (
                  <p className="text-sm text-zinc-500 mt-1">{v.description}</p>
                )}
                <p className="text-lg font-bold text-blue-600 mt-2">
                  &pound;{v.hourlyRate.toFixed(2)}<span className="text-sm font-normal text-zinc-500">/hr</span>
                </p>
              </button>
            ))}
          </div>

          {selectedVehicle && (
            <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-5">
              <h2 className="font-semibold text-lg text-zinc-900">Rental Period</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="block w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="block w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="block w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="block w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {hours && totalPrice && (
                <div className="bg-zinc-50 rounded-lg p-4 space-y-1">
                  <div className="flex justify-between text-sm text-zinc-600">
                    <span>Duration</span>
                    <span>{hours} hours</span>
                  </div>
                  <div className="flex justify-between text-sm text-zinc-600">
                    <span>Rate</span>
                    <span>&pound;{selectedVehicle.hourlyRate.toFixed(2)}/hr</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-zinc-900 pt-2 border-t border-zinc-200">
                    <span>Total</span>
                    <span>&pound;{totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !hours}
                className="w-full py-3 px-6 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? "Processing..." : `Pay &pound;${totalPrice ? totalPrice.toFixed(2) : "0.00"} with Stripe`}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
