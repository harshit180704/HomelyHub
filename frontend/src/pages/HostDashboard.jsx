
import { useEffect, useState } from "react";
import {
  LayoutDashboard, House, CalendarDays,
  Plus, RefreshCw
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import {
  analyticsAPI,
  propertyAPI,
  bookingAPI
} from "../api/services";

import { getErrorMessage } from "../api/client";

import HostAnalytics from "../components/host/HostAnalytics";
import HostProperties from "../components/host/HostProperties";
import HostReservations from "../components/host/HostReservations";
import PropertyForm from "../components/host/PropertyForm";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "properties", label: "My properties", icon: House },
  { id: "reservations", label: "Reservations", icon: CalendarDays }
];

export default function HostDashboard() {
  const { user } = useAuth();

  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadDashboard = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError("");
    }

    try {
      const [analyticsResult, propertyResult, bookingResult] =
        await Promise.all([
          analyticsAPI.getHost(),
          propertyAPI.getMine(),
          bookingAPI.getHostBookings()
        ]);

      setAnalytics(analyticsResult.data.analytics);
      setProperties(propertyResult.data.properties || []);
      setBookings(bookingResult.data.bookings || []);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      analyticsAPI.getHost(),
      propertyAPI.getMine(),
      bookingAPI.getHostBookings()
    ])
      .then(([a, p, b]) => {
        if (!active) return;

        setAnalytics(a.data.analytics);
        setProperties(p.data.properties || []);
        setBookings(b.data.bookings || []);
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

  const addProperty = () => {
    setEditing(null);
    setShowForm(true);
  };

  const editProperty = property => {
    setEditing(property);
    setShowForm(true);
  };

  const propertySaved = async () => {
    setShowForm(false);
    setEditing(null);
    setTab("properties");
    await loadDashboard();
  };

  return (
    <section className="page-container py-10 min-h-[75vh]">
      <div className="flex flex-wrap justify-between items-center gap-5">
        <div>
          <p className="text-primary font-semibold text-sm mb-2">
            HOMELYHUB HOST CENTRE
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            Host dashboard
          </h1>

          <p className="text-muted mt-2">
            Welcome back, {user?.name}. Manage your hosting business.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            disabled={loading}
            onClick={() => loadDashboard()}
            className="border border-gray-300 rounded-xl px-4 py-3 flex items-center gap-2"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={addProperty}
            className="bg-primary text-white rounded-xl px-5 py-3 font-semibold flex items-center gap-2"
          >
            <Plus size={20} />
            Add property
          </button>
        </div>
      </div>

      <nav className="flex gap-3 border-b border-gray-200 mt-8 mb-8 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-4 border-b-2 whitespace-nowrap font-semibold text-sm ${
              tab === id
                ? "border-primary text-primary"
                : "border-transparent text-muted"
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </nav>

      {loading ? (
        <div className="text-center py-24 text-muted">
          Loading your dashboard...
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-xl p-6 text-red-700">
          <p>{error}</p>
          <button
            onClick={() => loadDashboard()}
            className="underline font-semibold mt-3"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {tab === "overview" && (
            <HostAnalytics analytics={analytics} />
          )}

          {tab === "properties" && (
            <HostProperties
              properties={properties}
              onAdd={addProperty}
              onEdit={editProperty}
              onRefresh={loadDashboard}
            />
          )}

          {tab === "reservations" && (
            <HostReservations bookings={bookings} />
          )}
        </>
      )}

      {showForm && (
        <PropertyForm
          key={editing?._id || "new"}
          property={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={propertySaved}
        />
      )}
    </section>
  );
}
