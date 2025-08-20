"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaTasks, FaClock, FaUsers, FaLaptop, FaArrowUp, FaBars, FaTimes } from "react-icons/fa";
import { motion } from "framer-motion";

export default function Page() {
    const [showScroll, setShowScroll] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [circles, setCircles] = useState([]);

    useEffect(() => {
        const handleScroll = () => {
            setShowScroll(window.scrollY > window.innerHeight);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    useEffect(() => {
        const newCircles = [...Array(6)].map((_, i) => ({
            width: 10 + i * 5,
            height: 10 + i * 5,
            top: `${Math.random() * 80}%`,
            left: `${Math.random() * 90}%`,
            duration: 6 + i,
        }));
        setCircles(newCircles);
    }, []);
    const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

    const features = [
        { icon: <FaTasks className="text-[var(--color-primary)] text-4xl mb-4" />, title: "Task Organization", description: "Easily create, organize, and prioritize your tasks." },
        { icon: <FaClock className="text-[var(--color-primary)] text-4xl mb-4" />, title: "Deadlines & Reminders", description: "Never miss a deadline with smart notifications." },
        { icon: <FaUsers className="text-[var(--color-primary)] text-4xl mb-4" />, title: "Collaboration", description: "Share tasks and projects with your team seamlessly." },
        { icon: <FaLaptop className="text-[var(--color-primary)] text-4xl mb-4" />, title: "Cross-Platform Sync", description: "Access your tasks from anywhere, on any device." },
    ];

    const testimonials = [
        { text: "Taskgrid helped me stay focused and meet all my deadlines.", author: "Jane Doe, Product Manager" },
        { text: "I love how easy it is to manage my team’s tasks with Taskgrid.", author: "John Smith, Team Lead" },
        { text: "Finally a minimal task manager that just works.", author: "Alice Johnson, Freelancer" },
    ];

    return (
        <div className="font-sans bg-[var(--color-surface)] text-[var(--color-text)] relative overflow-x-hidden">

            {/* ================= Navbar ================= */}
            <motion.nav
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full fixed top-0 left-0 bg-[var(--color-surface)] px-6 py-4 flex justify-between items-center shadow-md z-50"
            >
                <div className="text-2xl font-bold text-[var(--color-primary)]">Taskgrid</div>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-6">
                    <Link href="/LandingPage" className="hover:text-[var(--color-primary)] transition">Home</Link>
                    <Link href="/about" className="hover:text-[var(--color-primary)] transition">About</Link>
                    <Link href="/contact" className="hover:text-[var(--color-primary)] transition">Contact</Link>
                    <Link href="/dashboard/personal-tasks" className="hover:text-[var(--color-primary)] transition">Dashboard</Link>
                    <Link href="/profile" className="hover:text-[var(--color-primary)] transition">Profile</Link>
                    <Link href="/login">
                        <button className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-lg font-medium hover:scale-105 transition transform">
                            Login
                        </button>
                    </Link>
                </div>

                {/* Mobile Hamburger */}
                <div className="md:hidden">
                    <button onClick={() => setMenuOpen(!menuOpen)} className="text-[var(--color-primary)] text-2xl">
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </motion.nav>

            {/* Mobile Menu Under Navbar */}
            {menuOpen && (
                <div className="md:hidden bg-[var(--color-surface)] shadow-md w-full flex flex-col items-center py-4 gap-4 mt-16">
                    <Link href="/LandingPage" onClick={() => setMenuOpen(false)} className="hover:text-[var(--color-primary)] transition">Home</Link>
                    <Link href="/about" onClick={() => setMenuOpen(false)} className="hover:text-[var(--color-primary)] transition">About</Link>
                    <Link href="/contact" onClick={() => setMenuOpen(false)} className="hover:text-[var(--color-primary)] transition">Contact</Link>
                    <Link href="/dashboard/personal-tasks" onClick={() => setMenuOpen(false)} className="hover:text-[var(--color-primary)] transition">Dashboard</Link>
                    <Link href="/profile" onClick={() => setMenuOpen(false)} className="hover:text-[var(--color-primary)] transition">Profile</Link>
                    <button className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-lg font-medium hover:scale-105 transition transform">
                        Login
                    </button>
                </div>
            )}

            {/* ================= Hero Section ================= */}
            <section id="home" className="min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 relative">
                {/*{[...Array(6)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute rounded-full bg-[var(--color-primary)] opacity-30"
                        style={{
                            width: `${10 + i * 5}px`,
                            height: `${10 + i * 5}px`,
                            top: `${Math.random() * 80}%`,
                            left: `${Math.random() * 90}%`,
                        }}
                        animate={{ y: [0, 20, 0], x: [0, 15, 0] }}
                        transition={{ repeat: Infinity, duration: 6 + i, ease: "easeInOut" }}
                    />
                ))}*/}
                {circles.map((circle, i) => (
                    <motion.div
                        key={i}
                        className="absolute rounded-full bg-[var(--color-primary)] opacity-30"
                        style={{
                            width: `${circle.width}px`,
                            height: `${circle.height}px`,
                            top: circle.top,
                            left: circle.left,
                        }}
                        animate={{ y: [0, 20, 0], x: [0, 15, 0] }}
                        transition={{ repeat: Infinity, duration: circle.duration, ease: "easeInOut" }}
                    />
                ))}


                <motion.h1
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-5xl md:text-6xl font-bold text-[var(--color-primary)]"
                >
                    Organize your work. Maximize your day.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="text-lg md:text-xl mt-4 max-w-2xl"
                >
                    A smart, minimal task manager to keep your projects on track.
                </motion.p>

                <Link href="/dashboard/personal-tasks">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="mt-8 bg-[var(--color-primary)] text-white px-8 py-3 rounded-lg font-semibold transition"
                    >
                        Get Started
                    </motion.button>
                </Link>

                <div className="mt-10 flex items-center justify-center relative">
                    <motion.div
                        whileHover={{ rotateY: 10, rotateX: 5, scale: 1.05 }}
                        animate={{ y: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                        className="w-80 h-80 bg-[var(--color-surface)] rounded-2xl shadow-2xl overflow-hidden relative"
                    >
                        <Image
                            src="/assets/images/task-manager1.jpg"
                            alt="Task dashboard illustration"
                            fill
                            className="object-cover rounded-2xl border-4 border-[var(--color-primary)] shadow-[0_0_30px_rgba(10,132,255,0.5)]"
                        />
                        <div className="absolute w-full h-full rounded-2xl bg-[var(--color-primary)] opacity-10 animate-pulse pointer-events-none"></div>
                    </motion.div>

                    <div className="absolute left-[-120px] w-24 h-80 bg-[var(--color-primary)] opacity-5 rounded-xl"></div>
                    <div className="absolute right-[-120px] w-24 h-80 bg-[var(--color-primary)] opacity-5 rounded-xl"></div>
                </div>
            </section>

            {/* ================= Features Section ================= */}
            <section id="features" className="py-24 px-6 text-center">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl font-bold text-[var(--color-primary)] mb-12"
                >
                    Features
                </motion.h2>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={idx}
                            whileHover={{
                                rotateY: 10,
                                rotateX: 5,
                                scale: 1.05,
                                boxShadow: "0 20px 50px rgba(10,132,255,0.3)"
                            }}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.2 }}
                            className="flex flex-col items-center p-6 bg-[var(--color-surface)] rounded-lg shadow transition perspective-1000"
                        >
                            {feature.icon}
                            <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                            <p className="text-[var(--color-text)]">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ================= How It Works ================= */}
            <section className="py-24 px-6 bg-gray-900 text-center">
                <motion.h2 className="text-4xl font-bold text-[var(--color-primary)] mb-12"
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                    How It Works
                </motion.h2>

                <div className="flex flex-col md:flex-row gap-12 max-w-6xl mx-auto justify-center">
                    {[1, 2, 3].map((step) => (
                        <motion.div key={step} whileHover={{ scale: 1.05 }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: step * 0.2 }} className="flex flex-col items-center p-6">
                            <div className="bg-[var(--color-primary)] text-[var(--color-surface)] rounded-full w-16 h-16 flex items-center justify-center mb-4 font-bold text-xl">{step}</div>
                            <h3 className="text-xl font-semibold mb-2">
                                {step === 1 ? "Create your workspace" : step === 2 ? "Add tasks & organize" : "Stay on track with reminders"}
                            </h3>
                            <p className="text-[var(--color-text)] max-w-xs">
                                {step === 1 ? "Set up your workspace quickly and easily."
                                    : step === 2 ? "Plan, categorize, and prioritize all your tasks."
                                        : "Receive timely reminders and notifications."}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ================= Testimonials ================= */}
            <section className="py-24 px-6 text-center">
                <motion.h2 className="text-4xl font-bold text-[var(--color-primary)] mb-12"
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                    What Our Users Say
                </motion.h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {testimonials.map((t, idx) => (
                        <motion.div key={idx} whileHover={{ scale: 1.05, boxShadow: "0 20px 50px rgba(10,132,255,0.3)" }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: idx * 0.2 }} className="bg-[var(--color-surface)] p-6 rounded-lg shadow flex flex-col items-center text-center">
                            <p className="text-lg italic text-[var(--color-text)]">{t.text}</p>
                            <p className="mt-4 font-semibold text-[var(--color-primary)]">— {t.author}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ================= Pricing ================= */}
            <section className="py-24 px-6 bg-gray-900 text-center">
                <motion.h2
                    className="text-4xl font-bold text-[var(--color-primary)] mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    Pricing
                </motion.h2>

                <div className="flex flex-col md:flex-row justify-center gap-8 max-w-4xl mx-auto">
                    <motion.div
                        whileHover={{ scale: 1.05, boxShadow: "0 20px 50px rgba(10,132,255,0.3)" }}
                        className="bg-[var(--color-surface)] p-6 rounded-lg shadow transition flex-1"
                    >
                        <h3 className="text-xl font-semibold mb-4">Free Plan</h3>
                        <p className="text-[var(--color-text)] mb-4">Basic task management features.</p>
                        <p className="text-xl font-bold text-[var(--color-primary)] mb-4">$0 / month</p>
                        <Link href="/dashboard/personal-tasks">
                            <button className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg hover:opacity-90 transition">Get Started</button>
                        </Link>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.05, boxShadow: "0 20px 50px rgba(10,132,255,0.3)" }}
                        className="bg-[var(--color-surface)] p-6 rounded-lg shadow transition flex-1"
                    >
                        <h3 className="text-xl font-semibold mb-4">Pro Plan</h3>
                        <p className="text-[var(--color-text)] mb-4">Advanced features and team collaboration.</p>
                        <p className="text-xl font-bold text-[var(--color-primary)] mb-4">$9 / month</p>
                        <button className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg hover:opacity-90 transition">Upgrade</button>
                    </motion.div>
                </div>
            </section>

            {/* ================= Final Call to Action ================= */}
            <section className="py-24 px-6 text-center">
                <motion.h2
                    className="text-4xl font-bold text-[var(--color-primary)] mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    Choose Your Plan
                </motion.h2>
                <motion.p
                    className="text-[var(--color-text)] mb-12"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    Pick the plan that fits your needs. No credit card required for Free.
                </motion.p>

                {/* Buttons container */}
                <div className="flex flex-col sm:flex-row justify-center gap-6">
                    {/* Free button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Link href="/dashboard/personal-tasks">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-[var(--color-primary)] text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition"
                            >
                                Get Started Free
                            </motion.button>
                        </Link>
                        <p className="text-[var(--color-text)] mt-2 text-sm">
                            No credit card required.
                        </p>
                    </motion.div>

                    {/* Premium button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition"
                        >
                            Try Premium
                        </motion.button>
                        <p className="text-[var(--color-text)] mt-2 text-sm">
                            Unlock advanced features and priority support.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* ================= Footer ================= */}
            <footer className="bg-[var(--color-surface)] text-[var(--color-text)] py-12 text-center border-t border-gray-700">
                <div className="flex flex-wrap justify-center gap-6 mb-4">
                    <Link href="/LandingPage" className="hover:text-[var(--color-primary)] transition">Home</Link>
                    <Link href="/about" className="hover:text-[var(--color-primary)] transition">About</Link>
                    <Link href="/contact" className="hover:text-[var(--color-primary)] transition">Contact</Link>
                    <Link href="/dashboard/personal-tasks" className="hover:text-[var(--color-primary)] transition">Dashboard</Link>
                    <Link href="/profile" className="hover:text-[var(--color-primary)] transition">Profile</Link>
                    <Link href="#privacy" className="hover:text-[var(--color-primary)] transition">Privacy</Link>
                    <Link href="#terms" className="hover:text-[var(--color-primary)] transition">Terms</Link>
                </div>
                <p className="text-[var(--color-text)]">&copy; {new Date().getFullYear()} Taskgrid. All rights reserved.</p>
            </footer>

            {/* ================= Scroll-Up Button ================= */}
            <motion.button
                onClick={scrollToTop}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: showScroll ? 1 : 0, scale: showScroll ? 1 : 0 }}
                transition={{ duration: 0.5 }}
                className="fixed bottom-8 right-8 bg-[var(--color-primary)] text-white p-4 rounded-full shadow-lg z-50 hover:scale-110 transition transform"
            >
                <FaArrowUp />
            </motion.button>

        </div>
    );
}