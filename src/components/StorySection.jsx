import React from 'react';
import { motion } from 'framer-motion';

export default function StorySection({ opacity }) {
    return (
        <motion.section
            style={{ opacity }}
            className="absolute top-[100vh] left-0 w-full h-screen flex items-center justify-start px-8 sm:px-24 z-10 pointer-events-none"
        >
            <motion.div
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-xl bg-stone-900/40 backdrop-blur-md p-8 sm:p-12 rounded-2xl border border-stone-800/50 shadow-2xl pointer-events-auto"
            >
                <span className="text-amber-500 uppercase tracking-widest text-xs font-semibold mb-2 block">01 / Origin</span>
                <h3 className="text-3xl sm:text-4xl font-['Playfair_Display'] font-bold mb-4 text-white">Sourced from the World's Finest Slopes</h3>
                <p className="text-stone-300 text-sm sm:text-base leading-relaxed font-light">
                    Every Kepaso harvest is hand-picked at peak ripeness. We partner directly with high-altitude sustainable farms to bring you flavors deeply rooted in rich volcanic soils.
                </p>
            </motion.div>
        </motion.section>
    );
}