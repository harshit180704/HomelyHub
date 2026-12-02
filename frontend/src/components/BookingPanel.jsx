
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, CalendarDays } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { bookingAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import {
  formatCurrency,
  formatDate,
  calculateNights,
  todayISO
} from "../utils/format";

export default function BookingPanel({ property }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [unavailable, setUnavailable] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    bookingAPI.availability(property._id)
      .then(({ data }) => {
        if (active) setUnavailable(data.unavailableDates || []);
      })
      .catch(error => {
        if (active) setAvailabilityError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });

    return () => { active = false; };
  }, [property._id]);

  const nights = calculateNights(checkIn, checkOut);
  const total = nights * property.pricePerNight;

  const conflict = Boolean(
    checkIn && checkOut && unavailable.some(booking =>
      new Date(checkIn) < new Date(booking.checkOut) &&
      new Date(checkOut) > new Date(booking.checkIn)
    )
  );

  const ownerId = property.owner?._id || property.owner;
  const isOwner = user &&
    String(user.id || user._id) === String(ownerId);

  const reserve = async (e) => {
    e.preventDefault();

    if (!user) {
      navigate("/login", {
        state: { from: `/properties/${property._id}` }
      });
      return;
    }

    if (isOwner) {
      toast.error("You cannot book your own property");
      return;
    }

    if (!nights || checkIn < todayISO()) {
      toast.error("Please select valid dates");
      return;
    }

    if (conflict) {
      toast.error("These dates are unavailable");
      return;
    }

    setLoading(true);

    try {
      await bookingAPI.create({
        propertyId: property._id,
        checkIn,
        checkOut,
        guests: Number(guests)
      });

      toast.success("Booking confirmed successfully!");
      navigate("/bookings");
    } catch (error) {
      toast.error(getErrorMessage(error));

      if (error.response?.status === 409) {
        try {
          const { data } =
            await bookingAPI.availability(property._id);

          setUnavailable(data.unavailableDates || []);
        } catch {
          setAvailabilityError("Unable to refresh availability");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="border border-gray-200 rounded-2xl p-6 shadow-lg bg-white lg:sticky lg:top-28">

      <div className="mb-6">
        <strong className="text-3xl">
          {formatCurrency(property.pricePerNight)}
        </strong>
        <span className="text-muted"> / night</span>
      </div>

      <form onSubmit={reserve}>
        <div className="border border-gray-300 rounded-xl overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-gray-300">
            <label className="p-3">
              <span className="block text-xs font-bold mb-2">
                CHECK-IN
              </span>
              <input
                type="date"
                required
                min={todayISO()}
                value={checkIn}
                onChange={e => {
                  setCheckIn(e.target.value);
                  if (checkOut <= e.target.value) setCheckOut("");
                }}
                className="w-full outline-none text-sm"
              />
            </label>

            <label className="p-3">
              <span className="block text-xs font-bold mb-2">
                CHECK-OUT
              </span>
              <input
                type="date"
                required
                min={checkIn || todayISO()}
                value={checkOut}
                onChange={e => setCheckOut(e.target.value)}
                className="w-full outline-none text-sm"
              />
            </label>
          </div>

          <label className="block border-t border-gray-300 p-3">
            <span className="block text-xs font-bold mb-2">
              GUESTS
            </span>

            <select
              value={guests}
              onChange={e => setGuests(Number(e.target.value))}
              className="w-full outline-none"
            >
              {Array.from(
                { length: property.maxGuests },
                (_, i) => i + 1
              ).map(n => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {availabilityLoading && (
          <p className="text-sm text-muted mt-3">
            Checking availability...
          </p>
        )}

        {availabilityError && (
          <p className="text-red-600 text-sm mt-3">
            {availabilityError}
          </p>
        )}

        {conflict && (
          <p className="text-red-600 bg-red-50 rounded-lg p-3 mt-4 text-sm">
            This property is already reserved for some of your selected dates.
          </p>
        )}

        {checkIn && checkOut && nights > 0 && !conflict &&
          !availabilityLoading && !availabilityError && (
          <p className="text-success bg-green-50 rounded-lg p-3 mt-4 text-sm">
            Available for your selected dates
          </p>
        )}

        <button
          disabled={
            loading || availabilityLoading ||
            Boolean(availabilityError) ||
            conflict || !nights || isOwner
          }
          className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 rounded-xl mt-5"
        >
          {isOwner
            ? "Your property"
            : loading
              ? "Confirming reservation..."
              : "Reserve now"}
        </button>
      </form>

      <p className="text-center text-muted text-xs mt-3">
        Demo reservation — no online payment required
      </p>

      {nights > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between">
            <span>
              {formatCurrency(property.pricePerNight)} × {nights} nights
            </span>
            <span>{formatCurrency(total)}</span>
          </div>

          <div className="flex justify-between text-muted text-sm">
            <span>Service fee</span>
            <span>₹0</span>
          </div>

          <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      )}

      <div className="border-t border-gray-200 mt-6 pt-5">
        <h3 className="font-semibold flex items-center gap-2 mb-3">
          <CalendarDays size={19} />
          Reserved dates
        </h3>

        {unavailable.length === 0 && !availabilityLoading &&
          !availabilityError ? (
          <p className="text-sm text-muted">
            No existing reservations.
          </p>
        ) : (
          <div className="space-y-2 max-h-40 overflow-auto">
            {unavailable.map((booking, i) => (
              <div
                key={i}
                className="bg-surface rounded-lg p-3 text-sm"
              >
                {formatDate(booking.checkIn)}
                {" – "}
                {formatDate(booking.checkOut)}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 items-center text-muted text-xs mt-5">
        <ShieldCheck size={18} className="text-success shrink-0" />
        Availability and final price are validated by our server.
      </div>
    </aside>
  );
}
