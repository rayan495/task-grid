"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useAnimation } from "framer-motion";

export default function PomodoroTimer() {
    const [workMinutes, setWorkMinutes] = useState(25);
    const [breakMinutes, setBreakMinutes] = useState(5);
    const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isWorkSession, setIsWorkSession] = useState(true);
    const [particles, setParticles] = useState([]);
    const [sparks, setSparks] = useState([]);
    const timerRef = useRef(null);
    const glowControls = useAnimation();

    useEffect(() => {
        // Floating particles background
        if (typeof window !== "undefined") {
            setParticles(
                Array.from({ length: 30 }).map(() => ({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    duration: 10 + Math.random() * 5,
                    delay: Math.random() * 5,
                }))
            );
        }
    }, []);

    useEffect(() => {
        setSecondsLeft((isWorkSession ? workMinutes : breakMinutes) * 60);
    }, [workMinutes, breakMinutes, isWorkSession]);

    useEffect(() => {
        // Sparks
        let sparkInterval;
        if (isRunning) {
            sparkInterval = setInterval(() => {
                setSparks((prev) => [
                    ...prev,
                    {
                        id: Math.random(),
                        x: 50 + Math.random() * 80,
                        y: 0,
                        opacity: 1,
                        size: Math.random() * 4 + 2,
                    },
                ]);
            }, 100);
        }
        return () => clearInterval(sparkInterval);
    }, [isRunning]);

    useEffect(() => {
        const animateSparks = setInterval(() => {
            setSparks((prev) =>
                prev
                    .map((s) => ({
                        ...s,
                        y: s.y - 1 - Math.random() * 2,
                        opacity: s.opacity - 0.03,
                    }))
                    .filter((s) => s.opacity > 0)
            );
        }, 16);
        return () => clearInterval(animateSparks);
    }, []);

    // Neon glow pulse
    useEffect(() => {
        glowControls.start({
            boxShadow: [
                "0 0 20px #0A84FF, 0 0 40px #0A84FF, 0 0 60px #0A84FF",
                "0 0 30px #0A84FF, 0 0 50px #0A84FF, 0 0 80px #0A84FF",
                "0 0 20px #0A84FF, 0 0 40px #0A84FF, 0 0 60px #0A84FF",
            ],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        });
    }, [glowControls]);

    // Play beep sound using Web Audio API
    const playBeep = () => {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4 note
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    };

    const startPauseTimer = () => {
        if (isRunning) {
            clearInterval(timerRef.current);
            setIsRunning(false);
        } else {
            setIsRunning(true);
            timerRef.current = setInterval(() => {
                setSecondsLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        playBeep(); // <-- Play sound here
                        setIsWorkSession(!isWorkSession);
                        setIsRunning(false);
                        return (isWorkSession ? breakMinutes : workMinutes) * 60;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
    };

    const resetTimer = () => {
        clearInterval(timerRef.current);
        setIsRunning(false);
        setSecondsLeft((isWorkSession ? workMinutes : breakMinutes) * 60);
    };

    const formatTime = (sec) => {
        const m = Math.floor(sec / 60).toString().padStart(2, "0");
        const s = (sec % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen bg-[#0D0D0D] px-4 overflow-hidden">
            {/* Background Particles */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {particles.map((p, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-2 h-2 bg-[#0A84FF] rounded-full opacity-30"
                        initial={{ y: -50, x: p.x }}
                        animate={{ y: [0, "100vh", 0] }}
                        transition={{ repeat: Infinity, duration: p.duration, delay: p.delay }}
                        style={{ left: p.x, top: p.y }}
                    />
                ))}
            </div>

            {/* Timer Card */}
            <motion.div
                animate={glowControls}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative bg-[#0A84FF] p-8 md:p-12 rounded-2xl flex flex-col items-center text-center w-full max-w-md hover:scale-105 transition-transform duration-300 z-10"
            >
                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">
                    {isWorkSession ? "Focus Time 🔥" : "Break Time ☕"}
                </h2>

                <div className="relative w-full flex justify-center">
                    <p className="text-[4rem] md:text-[5rem] font-mono font-bold text-white mb-6 drop-shadow-[0_0_20px_#0A84FF] animate-pulse">
                        {formatTime(secondsLeft)}
                    </p>
                    {/* Sparks */}
                    {sparks.map((s) => (
                        <motion.div
                            key={s.id}
                            className="absolute bg-white rounded-full"
                            style={{
                                width: s.size,
                                height: s.size,
                                left: `${s.x}%`,
                                bottom: 0,
                                opacity: s.opacity,
                            }}
                        />
                    ))}
                </div>

                <div className="flex gap-4 mb-6">
                    <button
                        onClick={startPauseTimer}
                        className="px-6 py-2 rounded-lg bg-white text-[#0A84FF] font-semibold hover:scale-105 transition transform"
                    >
                        {isRunning ? "Pause" : "Start"}
                    </button>
                    <button
                        onClick={resetTimer}
                        className="px-6 py-2 rounded-lg border border-white text-white font-semibold hover:bg-white hover:text-[#0A84FF] transition"
                    >
                        Reset
                    </button>
                </div>

                <div className="flex flex-col gap-4 w-full">
                    <div className="flex justify-between items-center">
                        <label className="font-medium text-white">Focus Time (min)</label>
                        <input
                            type="number"
                            min={15}
                            max={120}
                            value={workMinutes}
                            onChange={(e) =>
                                setWorkMinutes(Math.max(15, Math.min(120, +e.target.value)))
                            }
                            className="w-20 text-center rounded-lg bg-gray-800 text-white"
                        />
                    </div>
                    <div className="flex justify-between items-center">
                        <label className="font-medium text-white">Break Time (min, max 15)</label>
                        <input
                            type="number"
                            min={1}
                            max={15}
                            value={breakMinutes}
                            onChange={(e) =>
                                setBreakMinutes(Math.max(1, Math.min(15, +e.target.value)))
                            }
                            className="w-20 text-center rounded-lg bg-gray-800 text-white"
                        />
                    </div>
                </div>
            </motion.div>
        </div>
    );
}