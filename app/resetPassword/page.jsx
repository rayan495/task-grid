"use client";
import { useState } from "react";
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { createClient } from "../../lib/supabase";

const supabase = createClient();

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) {
      newErrors.email = "Invalid email address";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'http://localhost:3000/updatePassword',
      });

      if (error) {
        toast.error(error.message || "Something went wrong");
        setLoading(false);
        return;
      }

      toast.success("Check your email for reset instructions");
      setLoading(false);
      setTimeout(() => router.push("/login"), 3000);
    } catch {
      toast.error("Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-300 flex justify-center items-center">
      <div className="flex w-[800px] h-[500px] shadow-lg rounded-lg overflow-hidden">
        {/* Left */}
        <div className="flex-1 bg-[var(--color-surface)] p-10 flex flex-col justify-start text-[var(--color-text)]">
          <h1 className="text-3xl font-semibold mb-4">Reset Password</h1>
          <p className="text-sm mb-6">
            Remember your password?{" "}
            <a href="/login" className="text-[var(--color-primary)] underline">
              Log in
            </a>
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-full text-base placeholder-gray-500"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[var(--color-primary)] hover:bg-lime-500 transition text-white rounded px-6 py-2 text-lg"
            >
              {loading ? "Sending..." : "Submit"}
            </button>
          </form>
        </div>

        {/* Right */}
        <div className="flex-1 bg-[var(--color-primary)] text-white flex items-center justify-center">
          <div className="text-center px-6">
            <h2 className="text-4xl font-bold mb-4">Forgot Your Password?</h2>
            <p className="text-sm text-white/90">
              Enter your email address and we’ll send you a link to reset your password securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
