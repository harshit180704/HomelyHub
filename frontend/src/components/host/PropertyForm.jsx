
import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import { propertyAPI } from "../../api/services";
import { getErrorMessage } from "../../api/client";

const categories = [
  "Apartment", "Villa", "House", "Cottage",
  "Resort", "Cabin", "Studio"
];

export default function PropertyForm({
  property,
  onClose,
  onSaved
}) {
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: property?.title || "",
    description: property?.description || "",
    category: property?.category || "Apartment",
    city: property?.location?.city || "",
    state: property?.location?.state || "",
    country: property?.location?.country || "India",
    address: property?.location?.address || "",
    pricePerNight: property?.pricePerNight || "",
    maxGuests: property?.maxGuests || 2,
    bedrooms: property?.bedrooms || 1,
    bathrooms: property?.bathrooms || 1,
    amenities: property?.amenities?.join(", ") || "",
    images: property?.images?.join("\n") || ""
  });

  const update = e => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async e => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      location: {
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        address: form.address.trim()
      },
      pricePerNight: Number(form.pricePerNight),
      maxGuests: Number(form.maxGuests),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenities
        .split(",")
        .map(value => value.trim())
        .filter(Boolean),
      images: form.images
        .split("\n")
        .map(value => value.trim())
        .filter(Boolean)
    };

    try {
      if (property) {
        await propertyAPI.update(property._id, payload);
        toast.success("Property updated successfully");
      } else {
        await propertyAPI.create(payload);
        toast.success("Property listed successfully");
      }

      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-primary";

  const field = (label, name, type = "text", min) => (
    <label className="block">
      <span className="block font-medium text-sm mb-2">
        {label}
      </span>
      <input
        required
        name={name}
        type={type}
        min={min}
        step={type === "number" ? 1 : undefined}
        value={form[name]}
        onChange={update}
        className={inputClass}
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={property ? "Edit property" : "Add property"}
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold">
            {property ? "Edit property" : "Add a new property"}
          </h2>

          <button
            disabled={saving}
            onClick={onClose}
            aria-label="Close property form"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-5">
          {field("Property title", "title")}

          <label className="block">
            <span className="block font-medium text-sm mb-2">
              Description
            </span>
            <textarea
              required
              name="description"
              rows={4}
              value={form.description}
              onChange={update}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="block font-medium text-sm mb-2">
              Property category
            </span>
            <select
              name="category"
              value={form.category}
              onChange={update}
              className={inputClass}
            >
              {categories.map(category => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            {field("City", "city")}
            {field("State", "state")}
            {field("Country", "country")}
            {field("Address", "address")}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {field("Price per night (₹)", "pricePerNight", "number", 1)}
            {field("Maximum guests", "maxGuests", "number", 1)}
            {field("Bedrooms", "bedrooms", "number", 1)}
            {field("Bathrooms", "bathrooms", "number", 1)}
          </div>

          <label className="block">
            <span className="block font-medium text-sm mb-2">
              Amenities
            </span>
            <textarea
              name="amenities"
              value={form.amenities}
              onChange={update}
              placeholder="WiFi, Kitchen, Parking, Balcony"
              rows={2}
              className={inputClass}
            />
            <p className="text-xs text-muted mt-2">
              Separate amenities using commas.
            </p>
          </label>

          <label className="block">
            <span className="block font-medium text-sm mb-2">
              Property images
            </span>
            <textarea
              name="images"
              value={form.images}
              onChange={update}
              placeholder="Enter one image URL or local public image path per line"
              rows={5}
              className={inputClass}
            />
            <p className="text-xs text-muted mt-2">
              The first image will be used as the property cover.
            </p>
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {form.images.split("\n").map(s => s.trim())
              .filter(Boolean).slice(0, 5).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Preview ${i + 1}`}
                  className="aspect-square w-full object-cover rounded-lg"
                />
              ))}
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="border border-gray-300 rounded-xl px-5 py-3"
            >
              Cancel
            </button>

            <button
              disabled={saving}
              className="bg-primary text-white rounded-xl px-6 py-3 font-semibold"
            >
              {saving
                ? "Saving..."
                : property ? "Save changes" : "Publish property"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
