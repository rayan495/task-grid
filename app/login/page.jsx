"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import { createClient } from "../../lib/supabase";

const supabase = createClient();

const UserSignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    return newErrors;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    
    if (!data.user.email_confirmed_at) {
      toast.error("Please verify your email before logging in.");
      setLoading(false);
      return;
    }

   
    toast.success("Logged in successfully! Please select your hobbies.");
    setLoading(false);
    router.push("/dashboard/personal-tasks");
  };
  
  return (
    <div className="min-h-screen bg-gray-300 flex justify-center items-center">

      <div className="flex w-[800px] h-[500px] shadow-xl">
        {/* Left Form Section */}
        <div className="flex-1 bg-[var(--color-surface)] p-10 flex flex-col justify-start">
          <h1 className="text-3xl font-extrabold text-[var(--color-primary)] mb-4">Login</h1>
          <p className="text-sm text-[var(--color-text)] mb-6">
            Don’t have an account?{" "}
            <Link href="/signup" className="text-[var(--color-accent)] underline">
              Sign up
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-xs">
            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white border border-gray-300 rounded px-3 py-2 w-full text-black"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white border border-gray-300 rounded px-3 py-2 w-full text-black"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-600"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
              {errors.password && <p className="text-red-500 text-sm mt-2">{errors.password}</p>}
            </div>

            <Link href="/resetPassword" className="text-sm text-blue-600 hover:underline text-right">
              Forgot password?
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="bg-[var(--color-primary)] text-white rounded px-4 py-2 mt-2"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>

        {/* Right Visual Section */}
        <div className="flex-1 bg-[var(--color-primary)] text-white flex items-center justify-center">
          <div className="text-center px-6 max-w-sm">
            <h2 className="text-4xl font-bold mb-4">Welcome Back</h2>
            <p className="text-sm opacity-90">
              Log in to access your dashboard, manage your tasks, and stay productive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSignIn;

