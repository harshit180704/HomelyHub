
import {
  IndianRupee, CalendarDays, House, Moon
} from "lucide-react";

import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend
} from "recharts";

import { formatCurrency } from "../../utils/format";

export default function HostAnalytics({ analytics }) {
  if (!analytics) return null;

  const stats = [
    {
      label: "Reservation revenue",
      value: formatCurrency(analytics.totalRevenue),
      icon: IndianRupee
    },
    {
      label: "Total bookings",
      value: analytics.totalBookings,
      icon: CalendarDays
    },
    {
      label: "Active properties",
      value: analytics.activeProperties,
      icon: House
    },
    {
      label: "Booked nights",
      value: analytics.totalNights,
      icon: Moon
    }
  ];

  const breakdown = [
    {
      name: "Confirmed",
      value: analytics.confirmedBookings,
      color: "#16a34a"
    },
    {
      name: "Cancelled",
      value: analytics.cancelledBookings,
      color: "#ef4444"
    },
    {
      name: "Completed",
      value: analytics.completedBookings,
      color: "#2563eb"
    }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="border border-gray-200 rounded-2xl p-6"
          >
            <div className="bg-primary/10 text-primary w-12 h-12 rounded-xl flex items-center justify-center">
              <Icon size={24} />
            </div>

            <p className="text-muted text-sm mt-4">{label}</p>
            <p className="text-2xl md:text-3xl font-bold mt-2">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="border border-gray-200 rounded-2xl p-6 min-w-0">
          <h2 className="text-xl font-bold">
            Monthly reservation revenue
          </h2>
          <p className="text-muted text-sm mt-2 mb-6">
            Reservation value grouped by booking creation month
          </p>

          {analytics.monthlyRevenue.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis width={85} tickFormatter={v => `₹${v.toLocaleString("en-IN")}`} />
                <Tooltip formatter={v => formatCurrency(v)} />
                <Bar
                  dataKey="revenue"
                  name="Reservation revenue"
                  fill="#e85d50"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted py-24">
              No revenue data yet.
            </p>
          )}
        </section>

        <section className="border border-gray-200 rounded-2xl p-6 min-w-0">
          <h2 className="text-xl font-bold">
            Booking breakdown
          </h2>

          {breakdown.length ? (
            <ResponsiveContainer width="100%" height={310}>
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={3}
                >
                  {breakdown.map(item => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted py-24">
              No reservations yet.
            </p>
          )}
        </section>
      </div>

      <section className="border border-gray-200 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-6">
          Property performance
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-muted">
              <tr>
                {["Property", "Bookings", "Revenue", "Rating", "Reviews"].map(label => (
                  <th key={label} className="p-4 whitespace-nowrap">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {analytics.propertyPerformance.map(property => (
                <tr
                  key={property.propertyId}
                  className="border-b border-gray-100"
                >
                  <td className="p-4 font-semibold">{property.title}</td>
                  <td className="p-4">{property.bookings}</td>
                  <td className="p-4">{formatCurrency(property.revenue)}</td>
                  <td className="p-4">
                    {property.reviewCount
                      ? property.averageRating.toFixed(1)
                      : "New"}
                  </td>
                  <td className="p-4">{property.reviewCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!analytics.propertyPerformance.length && (
          <p className="text-muted py-8 text-center">
            No properties listed yet.
          </p>
        )}
      </section>

      <p className="text-xs text-muted">
        Revenue represents confirmed and completed reservation
        values, not collected payments.
      </p>
    </div>
  );
}
