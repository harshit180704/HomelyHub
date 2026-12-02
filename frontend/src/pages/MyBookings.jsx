
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays, MapPin, Users, Moon,
  ArrowRight, CalendarCheck, Clock,
  XCircle, Receipt
} from "lucide-react";
import toast from "react-hot-toast";

import { bookingAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import {
  formatCurrency,
  formatDate,
  fallbackImage
} from "../utils/format";

const statusStyles = {
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-blue-100 text-blue-700"
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);

  const loadBookings = async () => {
    try {
      const { data } = await bookingAPI.getMine();
      setError("");
      setBookings(data.bookings || []);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    bookingAPI.getMine()
      .then(({ data }) => {
        if (!active) return;
        setBookings(data.bookings || []);
        setError("");
      })
      .catch(error => {
        if (active) setError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    window.scrollTo(0, 0);

    return () => {
      active = false;
    };
  }, []);

  const cancelBooking = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    setCancelling(id);

    try {
      await bookingAPI.cancel(id);
      toast.success("Booking cancelled successfully");
      await loadBookings();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setCancelling(null);
    }
  };

  const confirmedCount = bookings.filter(
    b => b.status === "confirmed"
  ).length;

  const cancelledCount = bookings.filter(
    b => b.status === "cancelled"
  ).length;

  const completedCount = bookings.filter(
    b => b.status === "completed"
  ).length;

  const totalBooked = bookings
    .filter(b => b.status !== "cancelled")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const visibleBookings = bookings.filter(
    b => filter === "all" || b.status === filter
  );

  const stats = [
    {
      label: "Total bookings",
      value: bookings.length,
      icon: CalendarDays,
      color: "text-primary bg-red-50"
    },
    {
      label: "Confirmed",
      value: confirmedCount,
      icon: CalendarCheck,
      color: "text-green-600 bg-green-50"
    },
    {
      label: "Completed",
      value: completedCount,
      icon: Clock,
      color: "text-blue-600 bg-blue-50"
    },
    {
      label: "Booking value",
      value: formatCurrency(totalBooked),
      icon: Receipt,
      color: "text-purple-600 bg-purple-50"
    }
  ];

  return (
    <section className="page-container py-10 min-h-[70vh]">
      <h1 className="text-3xl md:text-4xl font-bold">
        Your bookings
      </h1>

      <p className="text-muted mt-2">
        Manage your reservations and memorable stays.
      </p>

      {loading ? (
        <p className="py-20 text-center text-muted">
          Loading your bookings...
        </p>
      ) : error ? (
        <div className="bg-red-50 text-red-700 rounded-xl p-6 mt-8">
          <p>{error}</p>
          <button
            onClick={loadBookings}
            className="underline mt-3 font-semibold"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-8">
            {stats.map(stat => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="border border-gray-200 rounded-2xl p-5"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <Icon size={22} />
                  </div>

                  <p className="text-sm text-muted mt-4">
                    {stat.label}
                  </p>

                  <p className="text-2xl font-bold mt-1">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2 flex-wrap mb-8">
            {[
              ["all", `All (${bookings.length})`],
              ["confirmed", `Confirmed (${confirmedCount})`],
              ["completed", `Completed (${completedCount})`],
              ["cancelled", `Cancelled (${cancelledCount})`]
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold border transition ${
                  filter === value
                    ? "bg-ink text-white border-ink"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {visibleBookings.length === 0 ? (
            <div className="text-center py-20 bg-surface rounded-2xl">
              <CalendarDays
                size={48}
                className="mx-auto text-gray-400 mb-5"
              />

              <h2 className="text-xl font-bold">
                No bookings to display
              </h2>

              <p className="text-muted mt-2">
                Find your next perfect stay on HomelyHub.
              </p>

              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-primary text-white rounded-xl px-6 py-3 mt-6 font-semibold"
              >
                Explore stays <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {visibleBookings.map(booking => {
                const property = booking.property;

                const canCancel =
                  booking.status === "confirmed" &&
                  new Date(booking.checkIn) > new Date();

                return (
                  <article
                    key={booking._id}
                    className="border border-gray-200 rounded-2xl overflow-hidden flex flex-col md:flex-row"
                  >
                    <img
                      src={property?.images?.[0] || fallbackImage}
                      alt={property?.title || "Booked property"}
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackImage;
                      }}
                      className="w-full md:w-72 h-56 md:h-auto object-cover"
                    />

                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start gap-3 flex-wrap">
                        <div>
                          <h2 className="text-xl font-bold">
                            {property?.title || "Property unavailable"}
                          </h2>

                          <p className="text-muted text-sm flex items-center gap-1 mt-2">
                            <MapPin size={16} />
                            {property?.location?.city || "India"}
                            {property?.location?.state
                              ? `, ${property.location.state}`
                              : ""}
                          </p>
                        </div>

                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyles[booking.status] || "bg-gray-100"}`}>
                          {booking.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
                        <div>
                          <p className="text-xs text-muted mb-1">
                            Check-in
                          </p>
                          <p className="font-semibold text-sm">
                            {formatDate(booking.checkIn)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted mb-1">
                            Check-out
                          </p>
                          <p className="font-semibold text-sm">
                            {formatDate(booking.checkOut)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted mb-1">
                            Guests
                          </p>
                          <p className="flex items-center gap-1 font-semibold text-sm">
                            <Users size={16} />
                            {booking.guests}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted mb-1">
                            Duration
                          </p>
                          <p className="flex items-center gap-1 font-semibold text-sm">
                            <Moon size={16} />
                            {booking.nights} nights
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 pt-4 flex flex-wrap justify-between items-center gap-4">
                        <div>
                          <p className="text-xs text-muted">
                            Booking reference
                          </p>

                          <p className="font-mono text-sm mt-1">
                            HH-{booking._id.slice(-8).toUpperCase()}
                          </p>

                          <p className="text-xl font-bold mt-2">
                            {formatCurrency(booking.totalPrice)}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          {property?._id && (
                            <Link
                              to={`/properties/${property._id}`}
                              className="border border-gray-300 px-4 py-2.5 rounded-lg text-sm font-semibold"
                            >
                              View property
                            </Link>
                          )}

                          {canCancel && (
                            <button
                              disabled={cancelling === booking._id}
                              onClick={() => cancelBooking(booking._id)}
                              className="flex items-center gap-2 border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-50"
                            >
                              <XCircle size={17} />
                              {cancelling === booking._id
                                ? "Cancelling..."
                                : "Cancel booking"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
