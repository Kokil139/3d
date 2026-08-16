import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function App() {
    const containerRef = useRef(null);

    // Track overall scroll progress of the container (0 to 1) for overlay sections
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Opacity transforms for floating text sections based on scroll position
    const opacityHero = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
    const opacityStory = useTransform(scrollYProgress, [0.2, 0.35, 0.55], [0, 1, 0]);
    const opacityCraft = useTransform(scrollYProgress, [0.5, 0.65, 0.8], [0, 1, 0]);
    const opacityContact = useTransform(scrollYProgress, [0.75, 0.9, 1], [0, 1, 1]);

    const fadeInUp = {
        hidden: { y: 40, opacity: 0 },
        visible: (custom = 0) => ({
            y: 0,
            opacity: 1,
            transition: { delay: custom * 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }
        })
    };

    return (
        <div ref={containerRef} className="relative h-[400vh] bg-black text-white selection:bg-red-900 selection:text-red-100 font-sans overflow-x-hidden m-0 p-0">

            {/* Fixed Background Video Wrapper */}
            <div className="fixed inset-0 w-screen h-screen z-0 overflow-hidden pointer-events-none">
                <video
                    src="/videos/coffee-background.mov"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="absolute min-w-full min-h-full w-auto h-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-cover"
                />
                {/* Overlay gradients for readability */}
                <div className="absolute inset-0 bg-red-950/60 mix-blend-multiply pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-radial from-transparent via-black/20 to-black/80 pointer-events-none" />
            </div>

            {/* Floating Header */}
            <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-8 py-6 backdrop-blur-sm bg-black/20 border-b border-red-950/30">
                <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-3xl font-bold tracking-widest font-serif text-white"
                >
                    KEPASO
                </motion.h1>
                <nav className="hidden md:flex gap-8 text-sm uppercase tracking-wider font-medium text-red-200/80">
                    {['The Bean', 'Our Craft', 'Shop'].map((item, i) => (
                        <motion.a
                            key={item}
                            href={`#${item.toLowerCase().replace(' ', '-')}`}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                            className="hover:text-white transition-colors duration-300"
                        >
                            {item}
                        </motion.a>
                    ))}
                </nav>
                <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="px-6 py-2.5 text-xs uppercase tracking-widest bg-white text-red-950 font-bold rounded-full hover:bg-red-100 transition duration-300 shadow-lg shadow-black/20"
                >
                    Experience
                </motion.button>
            </header>

            {/* SECTION 1: HERO */}
            <motion.section
                style={{ opacity: opacityHero }}
                className="absolute top-0 left-0 w-full h-screen flex flex-col items-center justify-center text-center px-4 z-10 pointer-events-none"
            >
                <motion.span
                    custom={0}
                    initial="hidden"
                    animate="visible"
                    variants={fadeInUp}
                    className="text-red-100 uppercase tracking-[0.3em] text-sm mb-5 font-medium"
                >
                    Artisanal Coffee Roasters
                </motion.span>
                <motion.h2
                    custom={1}
                    initial="hidden"
                    animate="visible"
                    variants={fadeInUp}
                    className="text-6xl md:text-8xl lg:text-9xl font-serif font-bold tracking-tighter mb-8 max-w-6xl leading-[0.95]"
                >
                    Ignite Your <span className="italic text-white">Passion</span>
                </motion.h2>
                <motion.p
                    custom={2}
                    initial="hidden"
                    animate="visible"
                    variants={fadeInUp}
                    className="text-red-200 max-w-xl text-lg font-light leading-relaxed"
                >
                    Scroll to uncover the journey from raw highland bean to your perfect daily cup.
                </motion.p>
            </motion.section>

            {/* SECTION 2: THE STORY */}
            <motion.section
                style={{ opacity: opacityStory }}
                className="absolute top-[100vh] left-0 w-full h-screen flex items-center justify-start px-8 md:px-24 z-10 pointer-events-none"
            >
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 1 }}
                    className="max-w-2xl bg-black/40 backdrop-blur-md p-12 rounded-3xl border border-red-950/50 shadow-2xl shadow-black/30 pointer-events-auto"
                >
                    <span className="text-red-200 uppercase tracking-widest text-xs font-semibold mb-3 block">01 / Origin</span>
                    <h3 className="text-5xl font-serif font-bold mb-6 leading-tight">Sourced from the World's Finest Slopes</h3>
                    <p className="text-red-100 text-base leading-relaxed font-light">
                        Every Kepaso harvest is hand-picked at peak ripeness. We partner directly with high-altitude sustainable farms to bring you flavors deeply rooted in rich volcanic soils and nurtured by mountain climates.
                    </p>
                </motion.div>
            </motion.section>

            {/* SECTION 3: THE CRAFT */}
            <motion.section
                style={{ opacity: opacityCraft }}
                className="absolute top-[200vh] left-0 w-full h-screen flex items-center justify-end px-8 md:px-24 z-10 pointer-events-none"
            >
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 1 }}
                    className="max-w-2xl bg-black/40 backdrop-blur-md p-12 rounded-3xl border border-red-950/50 shadow-2xl shadow-black/30 text-right pointer-events-auto"
                >
                    <span className="text-red-200 uppercase tracking-widest text-xs font-semibold mb-3 block">02 / Roasting</span>
                    <h3 className="text-5xl font-serif font-bold mb-6 leading-tight">Roasted to Absolute Precision</h3>
                    <p className="text-red-100 text-base leading-relaxed font-light">
                        Small-batch drum roasting unlocks the complex aromatic profiles locked inside each bean. The result is a cup that is bold, intensely flavorful, and impeccably smooth—crafted for true connoisseurs.
                    </p>
                </motion.div>
            </motion.section>

            {/* SECTION 4: CALL TO ACTION */}
            <motion.section
                style={{ opacity: opacityContact }}
                className="absolute top-[300vh] left-0 w-full h-screen flex flex-col items-center justify-center text-center px-4 z-10"
            >
                <motion.span
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 0.8 }}
                    className="text-red-100 uppercase tracking-[0.3em] text-sm font-medium mb-4"
                >
                    Experience Kepaso
                </motion.span>
                <motion.h3
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-6xl md:text-7xl font-serif font-bold mb-8 max-w-3xl leading-tight"
                >
                    Ready for Your Ultimate Cup?
                </motion.h3>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-red-200 max-w-lg text-lg mb-10 font-light"
                >
                    Join our subscriber community and receive fresh-roasted single-origin coffees delivered straight to your door, tailored to your taste.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="flex flex-col sm:flex-row gap-4 w-full max-w-lg justify-center pointer-events-auto"
                >
                    <input
                        type="email"
                        placeholder="Enter your email address"
                        className="px-8 py-5 rounded-full bg-black/60 border border-red-700 focus:outline-none focus:ring-2 focus:ring-white text-sm text-white placeholder-red-300 backdrop-blur-sm shadow-inner"
                    />
                    <button className="px-10 py-5 bg-white hover:bg-red-50 text-red-950 text-sm font-bold uppercase tracking-wider rounded-full transition duration-300 shadow-xl shadow-black/20">
                        Join Club
                    </button>
                </motion.div>
            </motion.section>

        </div>
    );
}