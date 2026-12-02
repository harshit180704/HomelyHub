
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus, Pencil, Trash2, ExternalLink, House
} from "lucide-react";
import toast from "react-hot-toast";

import { propertyAPI } from "../../api/services";
import { getErrorMessage } from "../../api/client";
import {
  formatCurrency, fallbackImage
} from "../../utils/format";

export default function HostProperties({
  properties,
  onAdd,
  onEdit,
  onRefresh
}) {
  const [removing, setRemoving] = useState(null);

  const remove = async property => {
    if (!window.confirm(
      `Remove "${property.title}" from HomelyHub? Existing booking records will be retained.`
    )) return;

    setRemoving(property._id);

    try {
      await propertyAPI.remove(property._id);
      toast.success("Property removed successfully");
      await onRefresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemoving(null);
    }
  };

  return (
    <section>
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold">My properties</h2>
          <p className="text-muted mt-1">
            {properties.length} active listings
          </p>
        </div>

        <button
          onClick={onAdd}
          className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-semibold"
        >
          <Plus size={20} />
          Add property
        </button>
      </div>

      {!properties.length ? (
        <div className="bg-surface rounded-2xl py-20 text-center">
          <House size={48} className="mx-auto text-muted mb-4" />
          <h3 className="text-xl font-bold">No properties yet</h3>
          <p className="text-muted mt-2">
            Create your first property listing.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {properties.map(property => (
            <article
              key={property._id}
              className="border border-gray-200 rounded-2xl overflow-hidden"
            >
              <img
                src={property.images?.[0] || fallbackImage}
                alt={property.title}
                className="w-full h-56 object-cover"
              />

              <div className="p-5">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-lg">
                    {property.title}
                  </h3>

                  <span className="bg-green-100 text-green-700 rounded-full px-3 py-1 text-xs">
                    Active
                  </span>
                </div>

                <p className="text-muted text-sm mt-2">
                  {property.location?.city}, {property.location?.state}
                </p>

                <p className="text-muted text-sm mt-2">
                  {property.category} · {property.maxGuests} guests
                </p>

                <p className="mt-4">
                  <strong className="text-xl">
                    {formatCurrency(property.pricePerNight)}
                  </strong>
                  <span className="text-muted"> / night</span>
                </p>

                <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4 mt-4">
                  <button
                    onClick={() => onEdit(property)}
                    className="flex items-center gap-2 border rounded-lg px-3 py-2 text-sm"
                  >
                    <Pencil size={16} /> Edit
                  </button>

                  <Link
                    to={`/properties/${property._id}`}
                    className="flex items-center gap-2 border rounded-lg px-3 py-2 text-sm"
                  >
                    <ExternalLink size={16} /> View
                  </Link>

                  <button
                    disabled={removing === property._id}
                    onClick={() => remove(property)}
                    className="flex items-center gap-2 border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm"
                  >
                    <Trash2 size={16} />
                    {removing === property._id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
