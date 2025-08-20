"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AuthCallback() {
    const router = useRouter();

    useEffect(() => {
        async function handleAuth() {
            const { data, error } = await supabase.auth.getSessionFromUrl();

            if (error) {
                console.error("Error during email confirmation:", error.message);
                alert("There was an error confirming your account. Please try logging in.");
                router.push("/login");
                return;
            }

            if (data.session) {
                // Successful confirmation and login
                router.push("/dashboard");
            } else {
                // No session found, redirect to login
                router.push("/login");
            }
        }

        handleAuth();
    }, [router]);

    return (
        <div className="min-h-screen flex justify-center items-center">
            <p>Confirming your account, please wait...</p>
        </div>
    );
}
