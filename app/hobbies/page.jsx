"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase"; 

const supabase = createClient();

export default function HobbiesPage() {
    const router = useRouter();

    const hobbies = [
        { id: 1, name: "Study", icon: "📚" },
        { id: 2, name: "Music", icon: "🎵" },
        { id: 3, name: "Sports", icon: "⚽" },
        { id: 4, name: "Reading", icon: "📖" },
        { id: 5, name: "Cooking", icon: "🍳" },
        { id: 6, name: "Drawing", icon: "🎨" },
        { id: 7, name: "Gardening", icon: "🌱" },
    ];

    const [selectedHobbies, setSelectedHobbies] = useState([]);

    const toggleHobby = (hobbyId) => {
        setSelectedHobbies((prev) =>
            prev.includes(hobbyId)
                ? prev.filter((id) => id !== hobbyId)
                : [...prev, hobbyId]
        );
    };

    const handleSubmit = async () => {
        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session) {
                alert("You must be logged in to save hobbies.");
                router.push("/login");
                return;
            }

            const accessToken = session.access_token;

            const res = await fetch("/api/hobbies", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`, 
                },
                body: JSON.stringify({ hobbies: selectedHobbies }),
            });

            if (!res.ok) throw new Error("Failed to save hobbies");

            alert("Hobbies saved successfully!");
            router.push("/dashboard/personal-tasks");
        } catch (error) {
            console.error(error);
            alert("Something went wrong while saving hobbies.");
        }
    };


    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text)] font-sans">
            <div className="h-16"></div>

            <div className="max-w-3xl mx-auto px-4 py-8">
                <h1 className="text-3xl md:text-4xl font-bold mb-8 text-[var(--color-primary)] text-center">
                    Choose Your Hobbies
                </h1>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                    {hobbies.map((hobby) => (
                        <button
                            key={hobby.id}
                            onClick={() => toggleHobby(hobby.id)}
                            className={`flex flex-col items-center justify-center p-5 rounded-xl border text-center font-medium transition shadow-lg transform hover:scale-105 hover:shadow-[0_0_20px_var(--color-primary)] ${selectedHobbies.includes(hobby.id)
                                ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                                : "bg-[var(--color-surface)] border-gray-700 text-[var(--color-text)]"
                                }`}
                        >
                            <span className="text-4xl mb-3">{hobby.icon}</span>
                            {hobby.name}
                        </button>
                    ))}
                </div>

                <button
                    onClick={handleSubmit}
                    className="mt-10 w-full bg-[var(--color-primary)] text-white py-3 rounded-xl font-semibold hover:scale-105 hover:opacity-90 transition transform shadow-lg"
                >
                    Save Hobbies
                </button>
            </div>
        </div>
    );
}
