"use client";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { createClient } from "../../lib/supabase";

const supabase = createClient();


export default function UpdatePassword() {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const router = useRouter();

    const validateForm = () => {
        const newErrors = {};
        if (!password) {
            newErrors.password = "Password is required";
        } else if (
            !/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(password)
        ) {
            newErrors.password =
                "Password must be at least 8 characters and include uppercase, lowercase, a number and a special character";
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
            const { error } = await supabase.auth.updateUser({ password });

            if (error) {
                toast.error(error.message || "Something went wrong");
                setLoading(false);
                return;
            }

            toast.success("Password updated");
            setLoading(false);
            setTimeout(() => router.push("/login"), 3000);
        } catch {
            toast.error("Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-300 flex justify-center items-center">
            <div className="w-[450px] bg-[var(--color-surface)] text-[var(--color-text)] p-8 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold text-center mb-6">Update Password</h1>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="relative">
                        <input
                            id="password"
                            placeholder="New Password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2 w-full text-base placeholder-gray-500"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-600 text-lg"
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    {errors.password && (
                        <p className="text-red-500 text-sm">{errors.password}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-[var(--color-primary)] hover:bg-lime-500 text-white rounded px-6 py-2 text-lg disabled:opacity-70"
                    >
                        {loading ? "Updating..." : "Reset"}
                    </button>
                </form>
            </div>
        </div>
    );
}
