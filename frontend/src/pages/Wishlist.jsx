
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart, MapPin, Users, BedDouble,
  ArrowRight, Trash2, Star
} from "lucide-react";
import toast from "react-hot-toast";

import { wishlistAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import {
  formatCurrency,
  fallbackImage
} from "../utils/format";

export default function Wishlist() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  const loadWishlist = async () => {
    try {
      const { data } = await wishlistAPI.getAll();
      setError("");

      const items =
        data.properties ||
        data.wishlist ||
        data.items ||
        [];

      setProperties(
        items
          .map(item => item.property || item)
          .filter(item => item?._id && item?.title)
      );
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    wishlistAPI.getAll()
      .then(({ data }) => {
        if (!active) return;

        const items =
          data.properties ||
          data.wishlist ||
          data.items ||
          [];

        setProperties(
          items
            .map(item => item.property || item)
            .filter(item => item?._id && item?.title)
        );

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

  const removeProperty = async (id) => {
    setRemoving(id);

    try {
      await wishlistAPI.remove(id);

      setProperties(previous =>
        previous.filter(property => property._id !== id)
      );

      toast.success("Removed from your wishlist");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemoving(null);
    }
  };

  return (
    <section className="page-container py-10 min-h-[70vh]">
      <div className="flex items-center gap-3">
        <Heart
          size={34}
          className="text-primary fill-primary"
        />

        <h1 className="text-3xl md:text-4xl font-bold">
          Your wishlist
        </h1>
      </div>

      <p className="text-muted mt-3">
        Keep your favourite stays in one place.
      </p>

      {loading ? (
        <p className="text-center text-muted py-20">
          Loading your saved properties...
        </p>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-6 rounded-xl mt-8">
          <p>{error}</p>
          <button
            onClick={loadWishlist}
            className="underline font-semibold mt-3"
          >
            Try again
          </button>
        </div>
      ) : properties.length === 0 ? (
        <div className="bg-surface rounded-2xl text-center py-20 mt-8">
          <Heart
            size={56}
            className="text-gray-300 mx-auto mb-5"
          />

          <h2 className="text-2xl font-bold">
            No saved stays yet
          </h2>

          <p className="text-muted mt-3">
            Tap the heart on any property to save it here.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-white rounded-xl px-6 py-3 mt-6 font-semibold"
          >
            Explore stays
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <>
          <p className="text-muted my-7">
            {properties.length} saved {properties.length === 1
              ? "property"
              : "properties"}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
            {properties.map(property => (
              <article key={property._id}>
                <div className="relative">
                  <Link to={`/properties/${property._id}`}>
                    <img
                      src={property.images?.[0] || fallbackImage}
                      alt={property.title}
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackImage;
                      }}
                      className="w-full aspect-[5/4] object-cover rounded-2xl"
                    />
                  </Link>

                  <button
                    disabled={removing === property._id}
                    onClick={() => removeProperty(property._id)}
                    aria-label={`Remove ${property.title} from wishlist`}
                    className="absolute top-3 right-3 bg-white rounded-full p-3 shadow"
                  >
                    <Heart
                      size={22}
                      className="fill-primary text-primary"
                    />
                  </button>
                </div>

                <Link to={`/properties/${property._id}`}>
                  <div className="flex justify-between items-start gap-2 mt-4">
                    <h2 className="font-bold">
                      {property.title}
                    </h2>

                    <span className="flex items-center gap-1 text-sm">
                      <Star size={15} className="fill-current" />
                      {property.reviewCount
                        ? Number(property.averageRating).toFixed(1)
                        : "New"}
                    </span>
                  </div>

                  <p className="flex items-center gap-1 text-muted text-sm mt-2">
                    <MapPin size={15} />
                    {property.location?.city},
                    {" "}{property.location?.state}
                  </p>

                  <div className="flex gap-4 text-muted text-sm mt-3">
                    <span className="flex items-center gap-1">
                      <Users size={16} />
                      {property.maxGuests} guests
                    </span>

                    <span className="flex items-center gap-1">
                      <BedDouble size={16} />
                      {property.bedrooms} bedrooms
                    </span>
                  </div>

                  <p className="mt-4">
                    <strong>
                      {formatCurrency(property.pricePerNight)}
                    </strong>
                    <span className="text-muted"> / night</span>
                  </p>
                </Link>

                <button
                  disabled={removing === property._id}
                  onClick={() => removeProperty(property._id)}
                  className="flex items-center gap-2 text-sm text-muted hover:text-red-600 mt-4"
                >
                  <Trash2 size={16} />
                  {removing === property._id
                    ? "Removing..."
                    : "Remove from wishlist"}
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
