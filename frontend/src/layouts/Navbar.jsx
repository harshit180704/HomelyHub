
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  House,
  Heart,
  Menu,
  UserCircle,
  CalendarDays,
  LayoutDashboard,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isHost, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="page-container h-20 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2 text-primary">
          <House size={32} strokeWidth={2.5} />
          <span className="text-2xl font-bold tracking-tight">
            HomelyHub
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="font-medium hover:text-primary">
            Explore stays
          </Link>

          {isHost && (
            <Link to="/host" className="font-medium hover:text-primary">
              Host dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">

          <Link to="/wishlist" aria-label="Wishlist">
            <Heart size={23} />
          </Link>

          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Account menu"
              className="flex items-center gap-3 border border-gray-300 rounded-full px-4 py-2 hover:shadow-md transition"
            >
              <Menu size={19} />
              <UserCircle size={27} className="text-gray-500" />
            </button>

            {open && (
              <div className="absolute right-0 top-14 w-60 rounded-2xl border border-gray-100 bg-white shadow-xl overflow-hidden">

                {user ? (
                  <>
                    <div className="p-4 border-b border-gray-100">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-xs text-muted capitalize">
                        {user.role} account
                      </p>
                    </div>

                    <Link
                      to="/bookings"
                      onClick={() => setOpen(false)}
                      className="flex gap-3 p-4 hover:bg-surface"
                    >
                      <CalendarDays size={19} />
                      My bookings
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() => setOpen(false)}
                      className="flex gap-3 p-4 hover:bg-surface"
                    >
                      <Heart size={19} />
                      Wishlist
                    </Link>

                    {isHost && (
                      <Link
                        to="/host"
                        onClick={() => setOpen(false)}
                        className="flex gap-3 p-4 hover:bg-surface"
                      >
                        <LayoutDashboard size={19} />
                        Host dashboard
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex gap-3 p-4 border-t border-gray-100 text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={19} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="block p-4 font-semibold hover:bg-surface"
                    >
                      Log in
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="block p-4 hover:bg-surface"
                    >
                      Create account
                    </Link>

                    <Link
                      to="/register?role=host"
                      onClick={() => setOpen(false)}
                      className="block p-4 border-t border-gray-100 hover:bg-surface"
                    >
                      Become a host
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
