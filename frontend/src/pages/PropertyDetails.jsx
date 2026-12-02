
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, MapPin, Star, Users, BedDouble,
  Bath, Check, UserCircle
} from "lucide-react";
import toast from "react-hot-toast";

import { propertyAPI, reviewAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { formatDate } from "../utils/format";
import PropertyGallery from "../components/PropertyGallery";
import BookingPanel from "../components/BookingPanel";

export default function PropertyDetails() {
  const { id } = useParams();

  return <PropertyDetailsContent key={id} id={id} />;
}

function PropertyDetailsContent({ id }) {
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;



    propertyAPI.getById(id)
      .then(({ data }) => {
        if (active) setProperty(data.property);
      })
      .catch(error => {
        if (active) setError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    reviewAPI.getAll(id)
      .then(({ data }) => {
        if (active) setReviews(data.reviews || []);
      })
      .catch(error => {
        if (active) setReviewError(getErrorMessage(error));
      });

    window.scrollTo(0, 0);

    return () => { active = false; };
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await reviewAPI.create(id, {
        rating,
        comment: comment.trim()
      });

      toast.success("Review submitted");
      setComment("");

      const [reviewResult, propertyResult] =
        await Promise.all([
          reviewAPI.getAll(id),
          propertyAPI.getById(id)
        ]);

      setReviews(reviewResult.data.reviews || []);
      setProperty(propertyResult.data.property);
      setReviewError("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container py-20 text-center">
        Loading property...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="page-container py-20 text-center">
        <p className="text-red-600">
          {error || "Property not found"}
        </p>
        <Link to="/" className="text-primary mt-4 inline-block">
          Return to explore
        </Link>
      </div>
    );
  }

  return (
    <section className="page-container py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted hover:text-primary mb-6"
      >
        <ArrowLeft size={18} />
        Back to explore
      </Link>

      <h1 className="text-3xl md:text-4xl font-bold">
        {property.title}
      </h1>

      <div className="flex flex-wrap items-center gap-5 mt-3 mb-6 text-sm">
        <span className="flex items-center gap-1">
          <MapPin size={17} className="text-primary" />
          {property.location.city}, {property.location.state}, India
        </span>

        <span className="flex items-center gap-1">
          <Star size={16} className="fill-ink" />
          {property.reviewCount
            ? `${property.averageRating.toFixed(1)} (${property.reviewCount} reviews)`
            : "New listing"}
        </span>
      </div>

      <PropertyGallery
        key={property._id}
        images={property.images}
        title={property.title}
      />

      <p className="text-xs text-muted mt-3">
        Fictional demo property with illustrative images.
      </p>

      <div className="grid lg:grid-cols-[1fr_380px] gap-10 mt-10">
        <div>
          <section className="border-b border-gray-200 pb-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">
                  {property.category} in {property.location.city}
                </h2>

                <p className="text-muted mt-2">
                  Hosted by {property.owner?.name || "HomelyHub host"}
                </p>
              </div>

              <UserCircle size={48} className="text-gray-400" />
            </div>

            <div className="flex flex-wrap gap-6 mt-6 text-muted">
              <span className="flex items-center gap-2">
                <Users size={21} />
                {property.maxGuests} guests
              </span>

              <span className="flex items-center gap-2">
                <BedDouble size={21} />
                {property.bedrooms} bedrooms
              </span>

              <span className="flex items-center gap-2">
                <Bath size={21} />
                {property.bathrooms} bathrooms
              </span>
            </div>
          </section>

          <section className="py-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold mb-4">
              About this place
            </h2>

            <p className="text-muted leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </section>

          <section className="py-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold mb-6">
              What this place offers
            </h2>

            <div className="grid sm:grid-cols-2 gap-5">
              {property.amenities?.map(amenity => (
                <div key={amenity} className="flex items-center gap-3">
                  <Check size={21} className="text-success" />
                  {amenity}
                </div>
              ))}
            </div>
          </section>

          <section className="py-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold mb-4">
              Where you'll be
            </h2>

            <div className="bg-surface rounded-xl p-6 flex items-center gap-4">
              <MapPin size={30} className="text-primary shrink-0" />
              <div>
                <p className="font-semibold">
                  {property.location.city}, {property.location.state}
                </p>
                <p className="text-muted mt-1">
                  {property.location.address}
                </p>
              </div>
            </div>
          </section>

          <section className="py-8">
            <h2 className="text-2xl font-bold mb-6">
              Guest reviews
            </h2>

            {reviewError ? (
              <p className="text-red-600">{reviewError}</p>
            ) : reviews.length === 0 ? (
              <p className="text-muted">
                No reviews yet.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {reviews.map(review => (
                  <article
                    key={review._id}
                    className="border border-gray-200 rounded-xl p-5"
                  >
                    <div className="flex items-center gap-3">
                      <UserCircle size={36} className="text-muted" />
                      <div>
                        <p className="font-semibold">
                          {review.user?.name || "Guest"}
                        </p>
                        <p className="text-xs text-muted">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1 mt-3">
                      {Array.from({ length: review.rating }, (_, i) => (
                        <Star
                          key={i}
                          size={15}
                          className="fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>

                    <p className="text-muted mt-3">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {user?.role === "guest" && (
              <form
                onSubmit={submitReview}
                className="border border-gray-200 rounded-2xl p-6 mt-8"
              >
                <h3 className="font-bold text-lg">
                  Share your experience
                </h3>

                <p className="text-sm text-muted mt-1">
                  Reviews are accepted only after your stay.
                </p>

                <div className="flex gap-2 my-5">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`Rate ${n} stars`}
                      aria-pressed={rating === n}
                      onClick={() => setRating(n)}
                    >
                      <Star
                        size={28}
                        className={n <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-300"}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  required
                  rows={4}
                  maxLength={1000}
                  placeholder="Tell us about your stay..."
                  className="w-full border border-gray-300 rounded-xl p-4 outline-none focus:border-primary"
                />

                <button
                  disabled={submitting}
                  className="bg-primary text-white rounded-xl px-6 py-3 mt-4 font-semibold"
                >
                  {submitting ? "Submitting..." : "Submit review"}
                </button>
              </form>
            )}
          </section>
        </div>

        <div>
          <BookingPanel
            key={property._id}
            property={property}
          />
        </div>
      </div>
    </section>
  );
}
