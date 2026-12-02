
import { House } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-gray-200 mt-16">
      <div className="page-container py-10">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 text-primary">
              <House size={26} />
              <span className="text-xl font-bold">HomelyHub</span>
            </Link>

            <p className="text-muted mt-3">
              Beautiful homes. Memorable experiences.
            </p>
          </div>

          <div className="flex gap-8 text-sm">
            <Link to="/">Explore</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/register?role=host">Become a host</Link>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-6 text-sm text-muted">
          © {new Date().getFullYear()} HomelyHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
