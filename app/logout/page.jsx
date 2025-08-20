"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase";
import { toast } from "react-toastify";

const Logout = () => {
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const logout = async () => {
            const { error } = await supabase.auth.signOut();

            if (error) {
                toast.error("Error logging out");
            } else {
                toast.success("Logged out successfully");
                router.push("/login"); 
            }
        };

        logout();
    }, [router, supabase]);

    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center">
            <p className="text-lg text-gray-700">Logging you out...</p>
        </div>
    );
};

export default Logout;
