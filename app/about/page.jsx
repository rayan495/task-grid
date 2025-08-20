"use client";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import Link from "next/link";
import {
    FaTasks,
    FaClock,
    FaUsers,
    FaLaptop,
    FaCheckCircle,
    FaStar,
} from "react-icons/fa";
import { motion } from "framer-motion";

export default function AboutPage() {
    const [counters, setCounters] = useState({
        teams: 0,
        tasks: 0,
        uptime: 0,
        rating: 0,
    });
    const router = useRouter();

    const handleClick = () => {
        router.push('/dashboard/personal-tasks');
    };

    const [particles, setParticles] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const createParticles = () =>
                Array.from({ length: 20 }).map(() => ({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    duration: 10 + Math.random() * 5,
                    delay: Math.random() * 5,
                }));

            setParticles(createParticles());

            window.addEventListener("resize", () => setParticles(createParticles()));
            return () =>
                window.removeEventListener("resize", () =>
                    setParticles(createParticles())
                );
        }
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const statsSection = document.getElementById("stats");
            if (!statsSection) return;
            const rect = statsSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom >= 0) {
                animateCounters();
            }
        };

        const animateCounters = () => {
            if (counters.teams >= 1200) return;
            const duration = 2000;
            const frameRate = 30;
            const totalFrames = Math.round(duration / (1000 / frameRate));
            let frame = 0;

            const interval = setInterval(() => {
                frame++;
                setCounters({
                    teams: Math.min(1200, Math.round((frame / totalFrames) * 1200)),
                    tasks: Math.min(50000, Math.round((frame / totalFrames) * 50000)),
                    uptime: Math.min(
                        99.9,
                        parseFloat(((frame / totalFrames) * 99.9).toFixed(1))
                    ),
                    rating: Math.min(
                        4.8,
                        parseFloat(((frame / totalFrames) * 4.8).toFixed(1))
                    ),
                });
                if (frame >= totalFrames) clearInterval(interval);
            }, 1000 / frameRate);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [counters]);

    const values = [
        {
            icon: <FaTasks className="text-[var(--color-primary)] text-4xl mb-4" />,
            title: "Simplicity",
            description: "We make task management easy to use for everyone.",
        },
        {
            icon: <FaClock className="text-[var(--color-primary)] text-4xl mb-4" />,
            title: "Efficiency",
            description: "Optimize your workflow and save time.",
        },
        {
            icon: <FaUsers className="text-[var(--color-primary)] text-4xl mb-4" />,
            title: "Collaboration",
            description: "Work seamlessly with your team across devices.",
        },
        {
            icon: <FaLaptop className="text-[var(--color-primary)] text-4xl mb-4" />,
            title: "Reliability",
            description: "Always accessible, secure, and fast.",
        },
    ];

    const navLinks = [
        { name: "Home", href: "/LandingPage" }, // maps to app/LandingPage/page.jsx
        { name: "About", href: "/about" },
        { name: "Contact", href: "/contact" },
        { name: "Dashboard", href: "/dashboard/personal-tasks" }, // maps to app/dashboard/personal-tasks/page.jsx
        { name: "Profile", href: "/profile" },
    ];

    return (
        <div className="font-sans bg-[var(--color-surface)] text-[var(--color-text)] relative overflow-x-hidden">
            {/* Navbar */}
            <nav className="w-full fixed top-0 left-0 bg-[var(--color-surface)] px-4 md:px-8 py-4 flex justify-between items-center shadow-md z-50">
                <div className="text-xl md:text-2xl font-bold text-[var(--color-primary)]">
                    Taskgrid
                </div>

                {/* Desktop menu */}
                <div className="hidden md:flex items-center gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`transition hover:text-[var(--color-primary)] ${link.name === "About"
                                ? "text-[var(--color-primary)] font-semibold"
                                : ""
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <Link href="/login">
                        <button
                            onClick={() => setIsMenuOpen(false)}
                            className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg font-medium hover:scale-105 transition"
                        >
                            Login
                        </button>
                    </Link>
                </div>

                {/* Mobile hamburger button */}
                <div className="md:hidden flex items-center">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="text-[var(--color-primary)] focus:outline-none"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            {isMenuOpen ? (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            ) : (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile menu dropdown */}
                {isMenuOpen && (
                    <div className="absolute top-full left-0 w-full bg-[var(--color-surface)] shadow-lg flex flex-col items-center py-4 space-y-4 md:hidden">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setIsMenuOpen(false)}
                                className={`block w-full text-center py-2 hover:bg-[var(--color-primary)] hover:text-white transition ${link.name === "About"
                                    ? "text-[var(--color-primary)] font-semibold"
                                    : ""
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                        <button
                            onClick={() => setIsMenuOpen(false)}
                            className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg font-medium hover:scale-105 transition"
                        >
                            Login
                        </button>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 pt-28 overflow-hidden bg-gradient-to-r from-[#0d0d0d] to-[#1a1a1a]">
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                    {particles.map((p, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1.5 h-1.5 bg-white rounded-full opacity-20"
                            initial={{ y: -50, x: p.x }}
                            animate={{ y: [0, "100vh", 0] }}
                            transition={{
                                repeat: Infinity,
                                duration: p.duration,
                                delay: p.delay,
                            }}
                            style={{ left: p.x, top: p.y }}
                        />
                    ))}
                </div>

                <div className="z-10 text-center max-w-[95%] sm:max-w-3xl">
                    <motion.h1
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-3xl sm:text-5xl md:text-6xl font-bold text-[var(--color-primary)] mb-4"
                    >
                        About Taskgrid
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="text-sm sm:text-lg md:text-xl mb-10"
                    >
                        We help teams and individuals stay productive, organized, and
                        focused.
                    </motion.p>

                    <motion.div
                        whileHover={{ scale: 1.03 }}
                        className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-80 md:h-80 mx-auto rounded-xl overflow-hidden shadow-2xl border border-gray-700"
                    >
                        <Image
                            src="/assets/images/task-manager2.png"
                            alt="Taskgrid Hero"
                            fill
                            
                            className="object-cover"
                            priority
                        />
                    </motion.div>
                </div>
            </section>

            {/* Mission / Values */}
            <section className="py-16 md:py-24 px-4 sm:px-6 text-center">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--color-primary)] mb-12"
                >
                    Our Mission & Values
                </motion.h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
                    {values.map((val, idx) => (
                        <motion.div
                            key={idx}
                            whileHover={{
                                rotateY: 10,
                                rotateX: 5,
                                scale: 1.05,
                                boxShadow: "0 20px 50px rgba(255,255,255,0.1)",
                            }}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.2 }}
                            className="flex flex-col items-center p-6 bg-[var(--color-surface)] rounded-lg shadow transition perspective-1000"
                        >
                            {val.icon}
                            <h3 className="text-base sm:text-lg md:text-xl font-semibold mb-2">
                                {val.title}
                            </h3>
                            <p className="text-sm md:text-base text-[var(--color-text)]">
                                {val.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Stats Section */}
            <section
                id="stats"
                className="py-16 md:py-24 px-4 sm:px-6 bg-gray-900 text-center"
            >
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--color-primary)] mb-12"
                >
                    Our Achievements
                </motion.h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
                    {[
                        {
                            icon: <FaUsers />,
                            value: `${counters.teams}+`,
                            label: "Teams Onboarded",
                        },
                        {
                            icon: <FaCheckCircle />,
                            value: `${counters.tasks}+`,
                            label: "Tasks Completed",
                        },
                        {
                            icon: <FaLaptop />,
                            value: `${counters.uptime}%`,
                            label: "Uptime",
                        },
                        {
                            icon: <FaStar />,
                            value: `${counters.rating}/5`,
                            label: "User Rating",
                        },
                    ].map((stat, idx) => (
                        <motion.div key={idx} className="flex flex-col items-center p-6">
                            <div className="text-[var(--color-primary)] text-4xl mb-2">
                                {stat.icon}
                            </div>
                            <p className="text-[clamp(1.2rem,4vw,3rem)] font-bold text-[var(--color-primary)]">
                                {stat.value}
                            </p>
                            <p className="text-sm md:text-base text-[var(--color-text)] mt-2">
                                {stat.label}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 md:py-24 px-4 sm:px-6 text-center bg-gradient-to-r from-[#0d0d0d] to-[#111111]">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--color-primary)] mb-6"
                >
                    Learn Why Teams Love Taskgrid
                </motion.h2>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleClick}
                    className="bg-[var(--color-primary)] text-white px-5 sm:px-6 md:px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition"
                >
                    Explore Taskgrid
                </motion.button>
            </section>

            {/* Footer */}
            <footer className="bg-[var(--color-surface)] text-[var(--color-text)] py-12 text-center border-t border-gray-700">
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-4">
                    {[
                        "Home",
                        "About",
                        "Contact",
                        "Dashboard",
                        "Profile",
                        "Privacy",
                        "Terms",
                    ].map((name) => (
                        <Link
                            key={name}
                            href={`/${name.toLowerCase()}`}
                            className="hover:text-[var(--color-primary)] transition"
                        >
                            {name}
                        </Link>
                    ))}
                </div>
                <p className="text-xs sm:text-sm md:text-base text-[var(--color-text)]">
                    &copy; {new Date().getFullYear()} Taskgrid. All rights reserved.
                </p>
            </footer>
        </div>
    );
}