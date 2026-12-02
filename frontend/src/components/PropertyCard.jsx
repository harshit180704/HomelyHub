
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Star, Users, BedDouble } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { wishlistAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import { formatCurrency, fallbackImage } from "../utils/format";

export default function PropertyCard({
  property,
  saved = false,
  onWishlistChange
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const toggleWishlist = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setBusy(true);

    try {
      if (saved) {
        await wishlistAPI.remove(property._id);
        toast.success("Removed from wishlist");
      } else {
        await wishlistAPI.add(property._id);
        toast.success("Saved to wishlist");
      }

      onWishlistChange?.(property._id, !saved);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-2xl">
        <Link to={`/properties/${property._id}`}>
          <img
            src={property.images?.[0] || fallbackImage}
            alt={property.title}
            loading="lazy"
            className="w-full aspect-[5/4] object-cover transition duration-500 group-hover:scale-105"
            onError={(e) => {
              if (e.currentTarget.src !== fallbackImage) {
                e.currentTarget.src = fallbackImage;
              }
            }}
          />
        </Link>

        {property.featured && (
          <span className="absolute top-3 left-3 bg-white px-3 py-1.5 rounded-full text-xs font-semibold shadow">
            Featured stay
          </span>
        )}

        <button
          disabled={busy}
          onClick={toggleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Save property"}
          className="absolute top-3 right-3 bg-white/95 rounded-full p-2.5 shadow hover:scale-110 transition"
        >
          <Heart
            size={21}
            className={saved ? "fill-primary text-primary" : "text-ink"}
          />
        </button>
      </div>

      <Link to={`/properties/${property._id}`}>
        <div className="flex justify-between items-start gap-2 mt-3">
          <h3 className="font-semibold text-base">
            {property.title}
          </h3>

          <span className="flex items-center gap-1 text-sm">
            <Star size={15} className="fill-ink" />
            {property.reviewCount
              ? property.averageRating.toFixed(1)
              : "New"}
          </span>
        </div>

        <p className="text-muted text-sm mt-1">
          {property.location.city}, {property.location.state}
        </p>

        <div className="flex items-center gap-4 text-muted text-sm mt-2">
          <span className="flex items-center gap-1">
            <Users size={15} />
            {property.maxGuests} guests
          </span>

          <span className="flex items-center gap-1">
            <BedDouble size={15} />
            {property.bedrooms} {property.bedrooms === 1 ? "bedroom" : "bedrooms"}
          </span>
        </div>

        <p className="mt-3">
          <strong>{formatCurrency(property.pricePerNight)}</strong>
          <span className="text-muted"> / night</span>
        </p>
      </Link>
    </article>
  );
}
