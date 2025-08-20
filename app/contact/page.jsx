"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ContactPage() {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [submitted, setSubmitted] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const navLinks = [
        { name: "Home", href: "/LandingPage" }, // maps to app/LandingPage/page.jsx
        { name: "About", href: "/about" },
        { name: "Contact", href: "/contact" },
        { name: "Dashboard", href: "/dashboard/personal-tasks" }, // maps to app/dashboard/personal-tasks/page.jsx
        { name: "Profile", href: "/profile" },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Use relative path to target same port your frontend runs on (usually 3000)
            const res = await fetch('/api/sendEmail', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setSubmitted(true);
                setFormData({ name: '', email: '', message: '' });
                setTimeout(() => setSubmitted(false), 3000);
            } else {
                const data = await res.json();
                alert('Failed to send message: ' + (data.message || 'Unknown error'));
            }
        } catch (error) {
            alert('An error occurred: ' + error.message);
        }
    };


    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const [particles, setParticles] = useState([]);

    useEffect(() => {
        const generatedParticles = Array.from({ length: 30 }).map((_, i) => ({
            id: i,
            width: `${Math.random() * 6 + 2}px`,
            height: `${Math.random() * 6 + 2}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            duration: 6 + Math.random() * 4,
            delay: Math.random() * 2,
        }));

        setParticles(generatedParticles);
    }, []);

    {/*const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
        setFormData({ name: "", email: "", message: "" });
    };*/}

    // Neon panels
    const panels = [
        { top: "10%", left: "5%", width: "150px", height: "400px", rotate: "-15deg" },
        { top: "20%", right: "5%", width: "120px", height: "300px", rotate: "10deg" },
        { bottom: "15%", left: "10%", width: "200px", height: "350px", rotate: "5deg" },
    ];

    return (
        <div className="font-sans bg-[var(--color-surface)] text-[var(--color-text)] min-h-screen flex flex-col items-center relative overflow-hidden">
            {/* Floating Particles */}
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    className="absolute bg-white/20 rounded-full"
                    style={{
                        width: p.width,
                        height: p.height,
                        top: p.top,
                        left: p.left,
                    }}
                    animate={{ y: [0, -20, 0], x: [0, 10, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: p.duration, delay: p.delay }}
                />
            ))}

            {/* Neon Glow Panels */}
            {panels.map((p, idx) => (
                <motion.div
                    key={idx}
                    className="absolute bg-white/5 shadow-[0_0_50px_5px_rgba(255,255,255,0.2)] rounded-lg"
                    style={{
                        width: p.width,
                        height: p.height,
                        ...(p.top && { top: p.top }),
                        ...(p.left && { left: p.left }),
                        ...(p.right && { right: p.right }),
                        ...(p.bottom && { bottom: p.bottom }),
                        transform: `rotate(${p.rotate})`,
                    }}
                    animate={{ y: [0, -10, 0], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 6 + idx * 2, delay: idx }}
                />
            ))}

            {/* Navbar */}
            <nav className="w-full fixed top-0 left-0 bg-[var(--color-surface)] px-4 sm:px-8 py-4 flex justify-between items-center shadow-md z-50">
                <div className="text-2xl font-bold text-[var(--color-primary)]">Taskgrid</div>

                {/* Desktop Links */}
                <div className="hidden sm:flex items-center gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`transition hover:text-[var(--color-primary)] ${link.name === "Contact"
                                ? "text-[var(--color-primary)] font-semibold"
                                : ""
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <Link href="/login">
                        <button onClick={() => setIsMenuOpen(false)} className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-lg font-medium hover:scale-105 transition transform">
                            Login
                        </button>
                    </Link>
                </div>

                {/* Mobile Hamburger */}
                <div className="sm:hidden flex items-center">
                    <button onClick={() => setMenuOpen(!menuOpen)} className="text-[var(--color-primary)] text-2xl focus:outline-none">
                        {menuOpen ? "×" : "☰"}
                    </button>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className="absolute top-full left-0 w-full bg-[var(--color-surface)] flex flex-col items-center py-4 gap-4 sm:hidden shadow-lg z-50">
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
                                className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-lg font-medium hover:scale-105 transition transform">
                                Login
                            </button>
                        </Link>
                    </div>
                )}
            </nav>

            {/* Contact Section */}
            <section className="w-full max-w-4xl mt-32 px-4 sm:px-6 py-24 relative z-10">
                <motion.h1
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl sm:text-5xl font-bold text-[var(--color-primary)] mb-6 sm:mb-8 text-center"
                >
                    Get in Touch
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="text-base sm:text-lg text-center mb-8 sm:mb-12"
                >
                    Have questions or want to work with us? Fill out the form below.
                </motion.p>

                <motion.form
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex flex-col gap-4 sm:gap-6 bg-gray-900/80 backdrop-blur-md p-6 sm:p-8 rounded-xl shadow-xl relative z-10"
                >
                    <input
                        type="text"
                        name="name"
                        placeholder="Your Name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="bg-gray-800 text-white px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
                    />
                    <input
                        type="email"
                        name="email"
                        placeholder="Your Email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="bg-gray-800 text-white px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
                    />
                    <textarea
                        name="message"
                        placeholder="Your Message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="bg-gray-800 text-white px-4 py-2 sm:py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition resize-none"
                    />
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="submit"
                        className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition"
                    >
                        Send Message
                    </motion.button>
                </motion.form>

                {submitted && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mt-4 sm:mt-6 text-center text-green-400 font-medium relative z-10"
                    >
                        Your message has been sent successfully!
                    </motion.div>
                )}
            </section>

            {/* Footer */}
            <footer className="bg-[var(--color-surface)] text-[var(--color-text)] py-12 text-center border-t border-gray-700 mt-auto w-full relative z-10">
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-4">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`transition hover:text-[var(--color-primary)] ${link.name === "Contact"
                                ? "text-[var(--color-primary)] font-semibold"
                                : ""
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
                <p className="text-[var(--color-text)]">&copy; {new Date().getFullYear()} Taskgrid. All rights reserved.</p>
            </footer>
        </div>
    );
}
