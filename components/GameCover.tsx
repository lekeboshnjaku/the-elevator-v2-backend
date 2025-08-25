
import React from 'react';
import Elevator from './Elevator';
import { GameStatus } from '../types';
import ElevatorShaftBackground from './GridBackground';

interface GameCoverProps {
    onPlay: () => void;
}

const GameCover: React.FC<GameCoverProps> = ({ onPlay }) => {
    return (
        <main className="relative flex h-screen w-full flex-col items-center justify-center font-sans overflow-hidden bg-slate-950 text-white p-4">
            <ElevatorShaftBackground />

            <div className="relative z-10 flex flex-col items-center text-center gap-8">
                {/* Game Tile, styled to match the reference image */}
                <div 
                    className="relative w-full max-w-md sm:max-w-lg aspect-[4/5] bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border-2 border-slate-600/50"
                    style={{
                        boxShadow: '0 0 30px rgba(0,0,0,0.5), 0 10px 40px rgba(0,0,0,0.7)'
                    }}
                >
                    {/* The Elevator visual is used as the background/character feature */}
                    <Elevator
                        isCover={true}
                        gameStatus={GameStatus.IDLE}
                        lastResult={null}
                        targetMultiplier="2.00"
                        isInstantBet={true}
                        className="absolute inset-0 w-full h-full"
                        coverTitle="The Elevator"
                        coverSubtitle="oozelabs"
                    />
                </div>

                {/* Enter Button */}
                <button
                    onClick={onPlay}
                    className="bg-gradient-to-b from-amber-500 to-amber-700 text-slate-900 text-xl sm:text-2xl font-bold uppercase tracking-widest py-3 px-10 sm:py-4 sm:px-12 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-100 border-b-4 border-amber-900 shadow-2xl shadow-amber-500/30 animate-pulse-glow"
                >
                    Enter
                </button>
            </div>
             <style>{`
                @keyframes pulse-glow-button {
                  0%, 100% {
                    box-shadow: 0 0 20px rgba(252, 211, 77, 0.3), 0 0 30px rgba(252, 211, 77, 0.2), inset 0 0 5px rgba(255, 255, 255, 0.2);
                  }
                  50% {
                    box-shadow: 0 0 30px rgba(252, 211, 77, 0.5), 0 0 45px rgba(252, 211, 77, 0.4), inset 0 0 10px rgba(255, 255, 255, 0.3);
                  }
                }
                .animate-pulse-glow {
                  animation: pulse-glow-button 2.5s infinite ease-in-out;
                }
            `}</style>
        </main>
    );
};

export default GameCover;