
"use client";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function Signup() {
    const [supabase] = useState(() => createClient());
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const validateForm = () => {
        const newErrors = {};
        if (!username) newErrors.username = "Username is required";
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
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { username },
            },
        });

        if (error) {
            toast.error(error.message);
            setLoading(false);
            return;
        }

        toast.success("Check your email to confirm your account!");
        setTimeout(() => router.push("/login"), 3000);
    };

    return (
        <div className="min-h-screen bg-gray-300 flex justify-center items-center">
            <div className="flex w-[800px] h-[500px] shadow-xl">
                {/* Left: Form */}
                <div className="flex-1 bg-[var(--color-surface)] p-10 flex flex-col justify-start">
                    <h1 className="text-3xl font-extrabold text-[var(--color-primary)] mb-4">Sign Up</h1>
                    <p className="text-sm text-[var(--color-text)] mb-6">
                        Already have an account?{" "}
                        <Link href="/login" className="text-[var(--color-accent)] underline">
                            Log in
                        </Link>
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-xs">
                        <div>
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="bg-white border border-gray-300 rounded px-3 py-2 w-full text-black"
                            />
                            {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
                        </div>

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

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[var(--color-primary)] text-white rounded px-4 py-2 mt-2"
                        >
                            {loading ? "Signing up..." : "Sign up"}
                        </button>
                    </form>
                </div>

                {/* Right: Welcome Box */}
                <div className="flex-1 bg-[var(--color-primary)] text-white flex items-center justify-center">
                    <div className="text-center px-6 max-w-sm">
                        <h2 className="text-4xl font-bold mb-4">Join Us Today!</h2>
                        <p className="text-sm opacity-90">
                            Create your account to unlock features, customize your dashboard, and boost your productivity.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
