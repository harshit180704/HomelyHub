
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  formatCurrency, formatDate
} from "../../utils/format";

const statusStyles = {
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-blue-100 text-blue-700"
};

export default function HostReservations({ bookings }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const visible = bookings.filter(booking => {
    const matchesStatus =
      filter === "all" || booking.status === filter;

    const text = [
      booking.property?.title,
      booking.user?.name,
      booking._id
    ].join(" ").toLowerCase();

    return matchesStatus &&
      text.includes(search.toLowerCase().trim());
  });

  return (
    <section>
      <h2 className="text-2xl font-bold">Guest reservations</h2>
      <p className="text-muted mt-2">
        View reservations across your properties.
      </p>

      <div className="flex flex-wrap gap-4 my-6">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search guest or property..."
          className="border border-gray-300 rounded-xl px-4 py-3 flex-1 min-w-48"
        />

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="border border-gray-300 rounded-xl px-4 py-3"
        >
          <option value="all">All reservations</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {!visible.length ? (
        <div className="bg-surface rounded-2xl py-20 text-center">
          <CalendarDays size={48} className="mx-auto text-muted mb-4" />
          <h3 className="text-xl font-bold">No reservations found</h3>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-muted">
              <tr>
                {[
                  "Reference", "Property", "Guest",
                  "Check-in", "Check-out", "Guests",
                  "Total", "Status"
                ].map(label => (
                  <th key={label} className="p-4 whitespace-nowrap">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {visible.map(booking => (
                <tr
                  key={booking._id}
                  className="border-t border-gray-100 hover:bg-gray-50"
                >
                  <td className="p-4 font-mono whitespace-nowrap">
                    HH-{booking._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="p-4 font-semibold">
                    {booking.property?.title || "Unavailable"}
                  </td>
                  <td className="p-4">
                    {booking.user?.name || "Guest"}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {formatDate(booking.checkIn)}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {formatDate(booking.checkOut)}
                  </td>
                  <td className="p-4">{booking.guests}</td>
                  <td className="p-4 font-semibold">
                    {formatCurrency(booking.totalPrice)}
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs capitalize font-semibold ${statusStyles[booking.status] || "bg-gray-100"}`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted mt-5">
        Reservation cancellation is managed by the booking guest.
      </p>
    </section>
  );
}
