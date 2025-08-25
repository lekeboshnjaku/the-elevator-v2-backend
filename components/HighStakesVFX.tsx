
import React, { useMemo } from 'react';
import { GameStatus } from '../types';

interface HighStakesVFXProps {
    gameStatus: GameStatus;
    targetMultiplier: string;
}

const VFXParticle: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
    <div className="absolute w-1 h-1 bg-cyan-300 rounded-full" style={style}></div>
);

const HighStakesVFX: React.FC<HighStakesVFXProps> = ({ gameStatus, targetMultiplier }) => {
    // Memoize the generated keyframes so they don't change on every render,
    // which could happen if a parent component re-renders.
    const animationKeyframes = useMemo(() => {
        return Array.from({ length: 10 }).map((_, i) => {
            const x = (Math.random() * 12 - 6).toFixed(2);
            const y = (Math.random() * 12 - 6).toFixed(2);
            return `
                @keyframes crackle-${i} {
                    0% { transform: translate(0, 0) scale(1); opacity: 0.8; }
                    50% { transform: translate(${x}px, ${y}px) scale(0.5); opacity: 0.5; }
                    100% { transform: translate(0, -15px) scale(1.2); opacity: 1; }
                }
            `;
        }).join('\n');
    }, []);

    if (gameStatus !== GameStatus.IDLE) {
        return null;
    }

    const multiplier = parseFloat(targetMultiplier);
    let level = 0;
    if (multiplier >= 100) {
        level = 2; // High stakes
    } else if (multiplier >= 10) {
        level = 1; // Medium stakes
    }

    if (level === 0) {
        return null;
    }

    const particleCount = level === 1 ? 8 : 20; // Reduced from 15 and 40
    const particles = Array.from({ length: particleCount }).map((_, i) => {
        // Assign a random animation from the 10 generated keyframes
        const animationName = `crackle-${i % 10}`;
        const style: React.CSSProperties = {
            left: `${Math.random() * 100}%`,
            bottom: `${Math.random() * 100}%`,
            animation: `${animationName} ${Math.random() * 1.5 + 0.8}s ease-in-out infinite alternate`,
            animationDelay: `${Math.random() * 1.5}s`,
            boxShadow: `0 0 6px #67e8f9, 0 0 10px #67e8f9`,
            opacity: Math.random() * 0.5 + 0.4,
            transform: `scale(${Math.random() * 0.5 + 0.8})`
        };
        return <VFXParticle key={i} style={style} />;
    });

    return (
        <div className="absolute inset-x-4 bottom-4 h-3/4 pointer-events-none z-10">
            <style>{animationKeyframes}</style>
            {particles}
        </div>
    );
};

export default HighStakesVFX;