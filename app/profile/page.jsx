
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaEdit, FaCamera } from "react-icons/fa";

export default function UserProfile() {
    const router = useRouter();

    const [isEditing, setIsEditing] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [profile, setProfile] = useState({
        username: "John Doe",
        role: "Software Engineer",
        email: "johndoe@example.com",
        phone: "+1 234 567 890",
        location: "New York, USA",
        image: "/profile.jpg",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile({ ...profile, [name]: value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setProfile({ ...profile, image: imageUrl });
        }
    };

    const handleLogout = () => {
        console.log("User logged out");
        router.push("/");
    };

    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text)] flex flex-col items-center justify-center px-4 sm:px-6 md:px-12 py-8 sm:py-12 relative">

            {/* Go Back Button */}
            <motion.button
                onClick={() => router.back()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute top-4 sm:top-6 left-4 sm:left-6 px-3 sm:px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg shadow-lg hover:opacity-90 transition flex items-center gap-2 text-sm sm:text-base"
            >
                <FaArrowLeft /> Back
            </motion.button>

            {/* Profile Card */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-lg sm:max-w-xl md:max-w-2xl bg-gray-900/80 backdrop-blur-xl p-6 sm:p-8 md:p-10 rounded-2xl shadow-lg border border-gray-800"
            >
                <div className="flex flex-col items-center relative">
                    {/* Profile Image */}
                    <div className="relative w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full overflow-hidden shadow-xl border-4 border-[var(--color-primary)]">
                        <Image
                            src={profile.image}
                            alt="Profile"
                            fill
                            className="object-cover"
                        />
                        {isEditing && (
                            <label
                                htmlFor="profileImage"
                                className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer hover:bg-black/60 transition"
                            >
                                <FaCamera className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                                <input
                                    type="file"
                                    id="profileImage"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                            </label>
                        )}
                    </div>

                    {/* Username & Role */}
                    <div className="mt-4 sm:mt-6 text-center w-full">
                        <input
                            type="text"
                            name="username"
                            value={profile.username}
                            readOnly={!isEditing}
                            onChange={handleChange}
                            className={`text-2xl sm:text-3xl font-bold bg-transparent text-center w-full focus:outline-none ${!isEditing ? "border-none" : "border-b border-gray-500"
                                }`}
                        />
                        <input
                            type="text"
                            name="role"
                            value={profile.role}
                            readOnly={!isEditing}
                            onChange={handleChange}
                            className={`mt-1 sm:mt-2 text-base sm:text-lg text-gray-400 bg-transparent text-center w-full focus:outline-none ${!isEditing ? "border-none" : "border-b border-gray-500"
                                }`}
                        />
                    </div>
                </div>

                {/* Profile Details */}
                <div className="mt-8 sm:mt-10 grid gap-4 sm:gap-6">
                    {[
                        { label: "Email", name: "email", type: "email" },
                        { label: "Phone", name: "phone", type: "text" },
                        { label: "Location", name: "location", type: "text" },
                    ].map((field) => (
                        <div key={field.name}>
                            <label className="block text-gray-400 text-sm mb-1">{field.label}</label>
                            <input
                                type={field.type}
                                name={field.name}
                                value={profile[field.name]}
                                readOnly={!isEditing}
                                onChange={handleChange}
                                className={`w-full bg-transparent focus:outline-none text-sm sm:text-base ${!isEditing
                                        ? "border-none"
                                        : "border-b border-gray-500 focus:border-[var(--color-primary)]"
                                    }`}
                            />
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-8 sm:mt-10 flex flex-col items-center gap-4">
                    {!isEditing ? (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-5 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-lg hover:opacity-90 transition text-sm sm:text-base"
                        >
                            <FaEdit /> Edit Profile
                        </motion.button>
                    ) : (
                        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsEditing(false)}
                                className="bg-gray-700 text-white px-5 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-lg hover:bg-gray-600 transition text-sm sm:text-base"
                            >
                                Cancel
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsEditing(false)}
                                className="bg-[var(--color-primary)] text-white px-5 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-lg hover:opacity-90 transition text-sm sm:text-base"
                            >
                                Save Changes
                            </motion.button>
                        </div>
                    )}

                    {/* Logout Button */}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowLogoutModal(true)}
                        className="mt-3 sm:mt-4 bg-red-600 text-white px-5 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-lg hover:bg-red-500 transition text-sm sm:text-base"
                    >
                        Log Out
                    </motion.button>
                </div>
            </motion.div>

            {/* Logout Modal */}
            {showLogoutModal && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
                >
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 100, damping: 10 }}
                        className="bg-gray-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-800 text-center w-full max-w-sm"
                    >
                        <p className="text-white text-base sm:text-lg mb-4 sm:mb-6">
                            Are you sure you want to log out?
                        </p>
                        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowLogoutModal(false)}
                                className="bg-gray-700 text-white px-5 sm:px-6 py-2 rounded-lg shadow hover:bg-gray-600 transition text-sm sm:text-base"
                            >
                                Cancel
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setShowLogoutModal(false);
                                    handleLogout();
                                }}
                                className="bg-red-600 text-white px-5 sm:px-6 py-2 rounded-lg shadow hover:bg-red-500 transition text-sm sm:text-base"
                            >
                                Confirm
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}
