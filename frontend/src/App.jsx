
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
import AuthPage from "./pages/AuthPage";
import PropertyDetails from "./pages/PropertyDetails";
import MyBookings from "./pages/MyBookings";
import Wishlist from "./pages/Wishlist";
import HostDashboard from "./pages/HostDashboard";

function ComingSoon({ title }) {
  return (
    <div className="page-container py-24 text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-muted mt-4">
        This page is currently being developed.
      </p>
      <Link to="/" className="inline-block text-primary font-semibold mt-6">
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

        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />

            <Route
              path="login"
              element={<AuthPage key="login" mode="login" />}
            />

            <Route
              path="register"
              element={<AuthPage key="register" mode="register" />}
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
              element={<ComingSoon title="Page not found" />}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
