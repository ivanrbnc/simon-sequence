"use client";

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

type Color = 'pink' | 'red' | 'blue' | 'yellow';

const COLORS: Color[] = ['pink', 'red', 'blue', 'yellow'];

const COLOR_STYLES: Record<Color, string> = {
    pink: 'bg-pink-400 hover:bg-pink-300 border-pink-600',
    red: 'bg-red-500 hover:bg-red-400 border-red-700',
    blue: 'bg-blue-500 hover:bg-blue-400 border-blue-700',
    yellow: 'bg-yellow-400 hover:bg-yellow-300 border-yellow-600',
};

export default function SimonGame() {
    const [sequence, setSequence] = useState<Color[]>([]);
    const [userSequence, setUserSequence] = useState<Color[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isShowingSequence, setIsShowingSequence] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [activeColor, setActiveColor] = useState<Color | null>(null);
    const [highScore, setHighScore] = useState(0);

    const { playSound } = useSound(); // Use the hook

    const startGame = () => {
        setSequence([]);
        setUserSequence([]);
        setScore(0);
        setGameOver(false);
        setIsPlaying(true);
        // Start with 1 step
        addToSequence([]);
    };

    const addToSequence = async (currentSeq: Color[]) => {
        const nextColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        const newSeq = [...currentSeq, nextColor];
        setSequence(newSeq);
        setUserSequence([]);
        setIsShowingSequence(true);

        // Slight delay before starting playback
        await new Promise(r => setTimeout(r, 800));

        // Play the sequence
        for (let i = 0; i < newSeq.length; i++) {
            // Speed up as you go, but cap it so it's not impossible
            const speed = Math.max(300, 800 - (newSeq.length * 30));

            setActiveColor(newSeq[i]);
            playSound(newSeq[i]); // Use hook
            await new Promise(r => setTimeout(r, speed));
            setActiveColor(null);
            await new Promise(r => setTimeout(r, 150)); // Gap between notes
        }

        setIsShowingSequence(false);
    };

    const handleColorClick = (color: Color) => {
        if (!isPlaying || isShowingSequence) return;

        // Visual feedback
        setActiveColor(color);
        playSound(color); // Use hook
        setTimeout(() => setActiveColor(null), 200);

        const newUserSeq = [...userSequence, color];
        setUserSequence(newUserSeq);

        // Check correctness
        const currentIndex = newUserSeq.length - 1;
        if (color !== sequence[currentIndex]) {
            // Wrong!
            playSound('error'); // Use hook
            setGameOver(true);
            setIsPlaying(false);
            if (score > highScore) setHighScore(score);
            return;
        }

        // If completed current sequence
        if (newUserSeq.length === sequence.length) {
            setScore(s => s + 1);
            setTimeout(() => addToSequence(sequence), 500);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFF5F5] p-4 font-sans relative overflow-hidden">

            {/* Decorative Background Elements */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-200 rounded-full blur-3xl opacity-50 animate-pulse" />
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-pink-200 rounded-full blur-3xl opacity-50 animate-pulse delay-700" />

            {/* Header */}
            <header className="mb-8 text-center z-10">
                <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-2 drop-shadow-sm tracking-tight text-balance">
                    Simon Sequence!
                </h1>
                <p className="text-xl text-slate-600 font-medium">Watch, Remember, Repeat!</p>
            </header>

            {/* Game Board */}
            <div className="relative z-10 bg-white p-8 rounded-[3rem] shadow-2xl border-4 border-slate-100">

                {/* Score Display (during game) */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-8 py-2 rounded-full font-bold text-xl shadow-lg border-4 border-slate-100 flex gap-4">
                    <span>Score: {score}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 md:gap-6">
                    {COLORS.map((color) => (
                        <motion.button
                            key={color}
                            whileTap={{ scale: 0.9 }}
                            animate={{
                                scale: activeColor === color ? 1.05 : 1,
                                filter: activeColor === color ? 'brightness(1.3)' : 'brightness(1)'
                            }}
                            className={`
                w-32 h-32 md:w-40 md:h-40 rounded-3xl border-b-8 transition-all duration-100 outline-none
                ${COLOR_STYLES[color]}
                ${activeColor === color ? 'brightness-125 translate-y-1 border-b-0' : 'brightness-100'}
                ${(!isPlaying && !gameOver) ? 'opacity-80' : 'cursor-pointer'}
              `}
                            onClick={() => handleColorClick(color)}
                            disabled={!isPlaying || isShowingSequence}
                        />
                    ))}
                </div>

                {/* Center Start Button Overlay removed */}
            </div>

            {/* Helper Text */}
            <div className="mt-8 h-8 text-center z-10">
                {isShowingSequence ? (
                    <span className="text-2xl font-bold text-blue-500 animate-pulse">Watch carefully... 👀</span>
                ) : isPlaying ? (
                    <span className="text-2xl font-bold text-green-500">Your turn! 👆</span>
                ) : null}
            </div>


            {/* Game Over Modal */}
            <AnimatePresence>
                {gameOver && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.8, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border-4 border-yellow-400 relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-4 bg-yellow-400" />

                            <div className="text-6xl mb-4">😢</div>
                            <h2 className="text-3xl font-black text-slate-800 mb-2">Game Over!</h2>
                            <p className="text-slate-500 mb-6 font-medium">You clicked the wrong color!</p>

                            <div className="bg-slate-100 rounded-2xl p-4 mb-8">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-slate-500 font-bold">Your Score</span>
                                    <span className="text-2xl font-black text-slate-800">{score}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-bold">Best Score</span>
                                    <span className="text-xl font-bold text-yellow-500">🏆 {highScore}</span>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={startGame}
                                className="w-full bg-blue-500 hover:bg-blue-400 text-white text-xl font-bold py-4 rounded-xl shadow-md border-b-4 border-blue-700 flex items-center justify-center gap-2"
                            >
                                <RotateCcw /> Play Again
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Full Screen Start Game Overlay */}
            {!isPlaying && !gameOver && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-xl">
                    <div className="relative z-10 text-center">
                        <h1 className="text-6xl md:text-8xl font-black text-slate-800 mb-8 drop-shadow-sm tracking-tight">
                            Simon Sequence
                        </h1>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={startGame}
                            className="bg-green-500 hover:bg-green-400 text-white text-3xl font-bold py-6 px-12 rounded-full shadow-2xl border-b-8 border-green-700 flex items-center gap-4 mx-auto"
                        >
                            <Play fill="white" size={40} /> Start Game
                        </motion.button>
                    </div>
                </div>
            )}
        </div>
    );
}
