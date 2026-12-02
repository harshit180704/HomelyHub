
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";

const AuthPage = lazy(() => import("./pages/AuthPage"));

const PropertyDetails = lazy(
  () => import("./pages/PropertyDetails")
);

const MyBookings = lazy(
  () => import("./pages/MyBookings")
);

const Wishlist = lazy(
  () => import("./pages/Wishlist")
);

const HostDashboard = lazy(
  () => import("./pages/HostDashboard")
);

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin" />

      <p className="text-muted">
        Loading HomelyHub...
      </p>
    </div>
  );
}

function NotFound() {
  return (
    <div className="page-container py-24 text-center">
      <h1 className="text-3xl font-bold">
        Page not found
      </h1>

      <p className="text-muted mt-4">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="inline-block text-primary font-semibold mt-6"
      >
        Return to explore
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />

              <Route
                path="login"
                element={
                  <AuthPage key="login" mode="login" />
                }
              />

              <Route
                path="register"
                element={
                  <AuthPage key="register" mode="register" />
                }
              />

              <Route
                path="properties/:id"
                element={<PropertyDetails />}
              />

              <Route
                path="wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />

              <Route
                path="bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />

              <Route
                path="host"
                element={
                  <ProtectedRoute role="host">
                    <HostDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="*"
                element={<NotFound />}
              />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

