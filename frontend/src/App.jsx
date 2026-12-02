
import { useEffect, useState } from "react";
import { House, CheckCircle2 } from "lucide-react";
import { propertyAPI } from "./api/services";
import { getErrorMessage } from "./api/client";
import {
  formatCurrency,
  fallbackImage
} from "./utils/format";

export default function App() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    propertyAPI.getAll({ limit: 20 })
      .then(({ data }) => {
        setProperties(data.properties);
      })
      .catch((err) => {
        setError(getErrorMessage(err));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="page-container py-10">
      <div className="flex items-center gap-3 mb-8">
        <House className="text-primary" size={36} />

        <h1 className="text-3xl font-bold text-primary">
          HomelyHub
        </h1>
      </div>

      {loading && (
        <p>Connecting to backend...</p>
      )}

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="flex items-center gap-2 text-success mb-6">
            <CheckCircle2 size={22} />
            <p className="font-semibold">
              Backend connected — {properties.length} properties loaded
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((property) => (
              <article key={property._id}>
                <img
                  src={property.images?.[0] || fallbackImage}
                  alt={property.title}
                  className="w-full aspect-[5/4] object-cover rounded-2xl"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallbackImage;
                  }}
                />

                <h2 className="font-semibold mt-3">
                  {property.title}
                </h2>

                <p className="text-muted text-sm">
                  {property.location.city}, India
                </p>

                <p className="mt-2">
                  <strong>
                    {formatCurrency(property.pricePerNight)}
                  </strong>
                  {" / night"}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
