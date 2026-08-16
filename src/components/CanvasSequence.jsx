import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export default function CanvasSequence({ frameCount = 300 }) {
    const canvasRef = useRef(null);
    const [images, setImages] = useState([]);

    // 1. Preload all images so there is no flickering during scroll
    useEffect(() => {
        const loadedImages = [];
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            // Formats number to 4 digits: 0001, 0002, etc.
            const frameNum = i.toString().padStart(4, '0');
            img.src = `/frames/${frameNum}.webp`;
            loadedImages.push(img);
        }
        setImages(loadedImages);
    }, [frameCount]);

    // 2. GSAP Scroll Animation Logic
    useGSAP(() => {
        if (images.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Function to draw image and act like CSS 'object-cover'
        const renderFrame = (index) => {
            const img = images[index];
            if (!img || !img.complete) return;

            // Handle retina displays for crisp rendering
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            const hRatio = canvas.width / img.width;
            const vRatio = canvas.height / img.height;
            const ratio = Math.max(hRatio, vRatio); // Max for cover, Min for contain

            const centerShift_x = (canvas.width - img.width * ratio) / 2;
            const centerShift_y = (canvas.height - img.height * ratio) / 2;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(
                img,
                0, 0, img.width, img.height,
                centerShift_x, centerShift_y, img.width * ratio, img.height * ratio
            );
        };

        // Render the very first frame immediately once loaded
        images[0].onload = () => renderFrame(0);

        // Re-render on window resize to maintain object-cover scaling
        window.addEventListener('resize', () => renderFrame(Math.floor(animData.frame)));

        // Create a proxy object to hold our frame value
        const animData = { frame: 0 };

        // GSAP ScrollTrigger to scrub the frame value from 0 to max frames
        ScrollTrigger.create({
            trigger: "#scroll-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5, // 0.5 adds a tiny bit of smoothing to the scroll
            animation: gsap.to(animData, {
                frame: frameCount - 1,
                snap: "frame", // Ensures we land on whole numbers
                ease: "none",
                onUpdate: () => renderFrame(Math.floor(animData.frame))
            })
        });

        return () => window.removeEventListener('resize', () => renderFrame(0));
    }, [images]);

    return (
        <div className="fixed inset-0 w-full h-full z-0 pointer-events-none bg-stone-950">
            <canvas ref={canvasRef} className="w-full h-full" />
            {/* Optional Vignette to blend edges */}
            <div className="absolute inset-0 bg-gradient-radial from-transparent to-stone-950/80 pointer-events-none" />
        </div>
    );
}