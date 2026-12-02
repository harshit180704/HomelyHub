
import { useEffect, useState } from "react";
import {
  Search, MapPin, Users, House, Building2,
  Mountain, Trees, Hotel, LayoutGrid,
  SlidersHorizontal, ArrowRight, ShieldCheck
} from "lucide-react";

import { propertyAPI, wishlistAPI } from "../api/services";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import PropertyCard from "../components/PropertyCard";

const categories = [
  { name: "All stays", value: "", icon: LayoutGrid },
  { name: "Villas", value: "Villa", icon: House },
  { name: "Apartments", value: "Apartment", icon: Building2 },
  { name: "Cottages", value: "Cottage", icon: Mountain },
  { name: "Houses", value: "House", icon: House },
  { name: "Resorts", value: "Resort", icon: Hotel },
  { name: "Cabins", value: "Cabin", icon: Trees },
  { name: "Studios", value: "Studio", icon: Building2 }
];

export default function Home() {
  const { user } = useAuth();

  return (
    <HomeContent
      key={user?.id || user?._id || "anonymous"}
      user={user}
    />
  );
}

function HomeContent({ user }) {

  const [properties, setProperties] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [requestResult, setRequestResult] = useState(null);

  const [destination, setDestination] = useState("");
  const [guests, setGuests] = useState("");
  const [search, setSearch] = useState("");
  const [guestFilter, setGuestFilter] = useState("");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [featured, setFeatured] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const requestKey = JSON.stringify([
    search, guestFilter, category,
    maxPrice, sort, featured, page
  ]);

  const loading = requestResult?.key !== requestKey;
  const error = loading ? "" : requestResult?.error || "";

  useEffect(() => {
    let active = true;

    propertyAPI.getAll({
      search: search || undefined,
      guests: guestFilter || undefined,
      category: category || undefined,
      maxPrice: maxPrice || undefined,
      featured: featured || undefined,
      sort,
      page,
      limit: 12
    })
      .then(({ data }) => {
        if (!active) return;

        setProperties(data.properties);
        setTotal(data.total);
        setTotalPages(data.totalPages);

        setRequestResult({
          key: requestKey,
          error: ""
        });
      })
      .catch(err => {
        if (!active) return;

        setRequestResult({
          key: requestKey,
          error: getErrorMessage(err)
        });
      });

    return () => { active = false; };
  }, [
    search, guestFilter, category,
    maxPrice, sort, featured, page, requestKey
  ]);

  useEffect(() => {
    let active = true;

    if (!user) return;

    wishlistAPI.getAll()
      .then(({ data }) => {
        if (!active) return;

        setSavedIds(
          (data.wishlist || [])
            .map(item => item.property?._id)
            .filter(Boolean)
        );
      })
      .catch(() => {});

    return () => { active = false; };
  }, [user]);

  const handleWishlist = (id, saved) => {
    setSavedIds(previous =>
      saved
        ? [...new Set([...previous, id])]
        : previous.filter(item => item !== id)
    );
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setSearch(destination.trim());
    setGuestFilter(guests);
    setPage(1);
    document.getElementById("stays")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const resetFilters = () => {
    setDestination("");
    setGuests("");
    setSearch("");
    setGuestFilter("");
    setCategory("");
    setMaxPrice("");
    setSort("newest");
    setFeatured(false);
    setPage(1);
  };

  return (
    <>
      <section className="page-container pt-6">
        <div
          className="relative rounded-3xl overflow-hidden min-h-[420px] flex items-center bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/images/properties/munnar/exterior.jpg')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

          <div className="relative z-10 p-8 md:p-16 max-w-3xl text-white">
            <p className="uppercase tracking-[0.2em] text-sm mb-5">
              Discover incredible India
            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Your next escape starts here.
            </h1>

            <p className="text-lg text-white/90 mt-5 max-w-lg">
              From peaceful mountain cottages to tropical villas,
              find a stay that feels like home.
            </p>

            <a
              href="#stays"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark rounded-xl px-6 py-3 mt-7 font-semibold"
            >
              Explore stays <ArrowRight size={19} />
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSearch}
          className="relative z-20 mx-auto max-w-4xl -mt-8 bg-white border border-gray-100 shadow-xl rounded-2xl p-4 flex flex-col md:flex-row gap-4"
        >
          <div className="flex flex-1 items-center gap-3 px-3">
            <MapPin className="text-primary shrink-0" />
            <div className="flex-1">
              <label className="text-xs font-bold">DESTINATION</label>
              <input
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="Where are you going?"
                className="block w-full outline-none py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-1 items-center gap-3 px-3 md:border-l border-gray-200">
            <Users className="text-primary shrink-0" />
            <div className="flex-1">
              <label className="text-xs font-bold">GUESTS</label>
              <select
                value={guests}
                onChange={e => setGuests(e.target.value)}
                className="block w-full outline-none py-2 text-sm"
              >
                <option value="">Any number</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                  <option key={n} value={n}>{n} guests</option>
                ))}
              </select>
            </div>
          </div>

          <button className="bg-primary hover:bg-primary-dark text-white rounded-xl px-7 py-4 flex items-center justify-center gap-2 font-semibold">
            <Search size={20} />
            Search stays
          </button>
        </form>
      </section>

      <section id="stays" className="page-container pt-12 scroll-mt-24">

        <div className="flex items-center gap-3 overflow-x-auto pb-5 border-b border-gray-200">
          {categories.map(({ name, value, icon: Icon }) => (
            <button
              key={name}
              onClick={() => {
                setCategory(value);
                setPage(1);
              }}
              className={`flex flex-col items-center gap-2 min-w-24 px-4 py-3 rounded-xl transition ${
                category === value
                  ? "bg-primary/10 text-primary"
                  : "text-muted hover:bg-surface"
              }`}
            >
              <Icon size={25} />
              <span className="text-sm font-medium whitespace-nowrap">
                {name}
              </span>
            </button>
          ))}

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="ml-auto border border-gray-300 rounded-xl px-4 py-3 flex items-center gap-2"
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="bg-surface rounded-2xl p-5 mt-5 flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Maximum nightly price
              </label>
              <select
                value={maxPrice}
                onChange={e => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="bg-white border border-gray-200 rounded-lg p-3"
              >
                <option value="">Any price</option>
                <option value="3000">Under ₹3,000</option>
                <option value="4000">Under ₹4,000</option>
                <option value="5000">Under ₹5,000</option>
                <option value="7000">Under ₹7,000</option>
              </select>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={e => {
                  setFeatured(e.target.checked);
                  setPage(1);
                }}
                className="accent-primary"
              />
              Featured stays only
            </label>

            <button
              onClick={resetFilters}
              className="text-primary font-semibold"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-4 my-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {search ? `Stays matching "${search}"` : "Explore popular stays"}
            </h2>
            <p className="text-muted mt-2">
              {total} properties available to explore
            </p>
          </div>

          <select
            value={sort}
            onChange={e => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-xl px-4 py-3 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to high</option>
            <option value="price_desc">Price: High to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 aspect-[5/4] rounded-2xl" />
                <div className="bg-gray-200 h-4 w-3/4 mt-4 rounded" />
                <div className="bg-gray-100 h-4 w-1/2 mt-3 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-600">
            {error}
          </div>
        ) : properties.length === 0 ? (
          <div className="py-20 text-center">
            <Search size={42} className="mx-auto text-muted mb-4" />
            <h3 className="text-xl font-semibold">No stays found</h3>
            <p className="text-muted mt-2">
              Try another destination or change your filters.
            </p>
            <button onClick={resetFilters} className="text-primary mt-4 font-semibold">
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {properties.map(property => (
              <PropertyCard
                key={property._id}
                property={property}
                saved={savedIds.includes(property._id)}
                onWishlistChange={handleWishlist}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-4 mt-10">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="border rounded-lg px-5 py-2"
            >
              Previous
            </button>
            <span className="py-2">{page} of {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="border rounded-lg px-5 py-2"
            >
              Next
            </button>
          </div>
        )}

        <div className="mt-16 rounded-2xl bg-surface p-8 flex items-center gap-5">
          <ShieldCheck size={42} className="text-primary shrink-0" />
          <div>
            <h3 className="font-bold text-xl">Book with confidence</h3>
            <p className="text-muted mt-1">
              Secure accounts, transparent pricing and real-time booking availability.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
