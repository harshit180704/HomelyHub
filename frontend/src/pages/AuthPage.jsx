
import { useState } from "react";
import {
  Link, useNavigate, useLocation, useSearchParams
} from "react-router-dom";
import { House, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: params.get("role") === "host" ? "host" : "guest"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (e) => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = isRegister
        ? await register(form)
        : await login({
            email: form.email,
            password: form.password
          });

      toast.success(
        isRegister ? "Account created successfully" : "Welcome back!"
      );

      navigate(
        location.state?.from ||
        (user.role === "host" ? "/host" : "/"),
        { replace: true }
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <section className="page-container py-12">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 border border-gray-200 rounded-3xl overflow-hidden shadow-sm">

        <div
          className="hidden md:flex relative bg-cover bg-center items-end p-10 min-h-[600px]"
          style={{
            backgroundImage:
              "url('/images/properties/shimla/exterior.jpg')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="relative text-white">
            <h2 className="text-4xl font-bold">
              Make every stay memorable.
            </h2>
            <p className="mt-4 text-white/80">
              Discover beautiful homes across India with HomelyHub.
            </p>
          </div>
        </div>

        <div className="p-7 md:p-12">
          <House size={36} className="text-primary mb-5" />

          <h1 className="text-3xl font-bold">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>

          <p className="text-muted mt-2 mb-8">
            {isRegister
              ? "Start your HomelyHub journey."
              : "Log in to manage your stays."}
          </p>

          <form onSubmit={submit} className="space-y-5">

            {isRegister && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={update}
                  required
                  className={inputClass}
                  placeholder="Your name"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Email address
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                required
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update}
                  required
                  minLength={isRegister ? 8 : undefined}
                  className={`${inputClass} pr-12`}
                  placeholder="Enter password"
                />

                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-muted"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Account type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {["guest", "host"].map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, role }))}
                      className={`border rounded-xl p-4 text-left ${
                        form.role === role
                          ? "border-primary bg-primary/5"
                          : "border-gray-200"
                      }`}
                    >
                      <strong className="capitalize">{role}</strong>
                      <p className="text-xs text-muted mt-1">
                        {role === "guest" ? "Book properties" : "List properties"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white rounded-xl py-3.5 font-semibold"
            >
              {loading
                ? "Please wait..."
                : isRegister ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="text-center text-sm mt-7 text-muted">
            {isRegister ? "Already have an account? " : "New to HomelyHub? "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="text-primary font-semibold"
            >
              {isRegister ? "Log in" : "Create account"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
