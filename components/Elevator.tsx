import React, { useEffect, useRef } from 'react';
import { GameStatus, HistoryEntry } from '../types';
import { ANIMATION_DURATION } from '../constants';
import { audioService } from '../services/audioService';
import ElevatorCharacter from './ElevatorCharacter';

// Inlined sub-component for visual detail
const StructuralBeams: React.FC = () => (
    <>
        {/* Vertical Beams */}
        <div className="absolute top-0 bottom-0 left-1 w-2 bg-black/20"></div>
        <div className="absolute top-0 bottom-0 right-1 w-2 bg-black/20"></div>
        {/* Horizontal Beams */}
        <div className="absolute top-1/3 left-0 right-0 h-2 bg-black/20"></div>
        <div className="absolute bottom-1/4 left-0 right-0 h-2 bg-black/20"></div>
    </>
);

interface ElevatorProps {
  gameStatus: GameStatus;
  lastResult: HistoryEntry | null;
  targetMultiplier: string;
  isInstantBet: boolean;
  isCover?: boolean;
  className?: string;
  coverTitle?: string;
  coverSubtitle?: string;
}

const Elevator: React.FC<ElevatorProps> = ({ 
    gameStatus, 
    lastResult, 
    targetMultiplier, 
    isInstantBet,
    isCover = false,
    className,
    coverTitle,
    coverSubtitle
}) => {
  const isDoorsClosed = gameStatus === GameStatus.IDLE || gameStatus === GameStatus.PLAYING || isInstantBet;
  const prevGameStatusRef = useRef(gameStatus);
  
  const animationDuration = isInstantBet ? 0 : ANIMATION_DURATION;
  
  // Base classes for the main elevator body
  const elevatorBodyBaseClasses = 'relative bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 rounded-t-lg shadow-2xl border-x-4 border-t-4 border-slate-600';

  useEffect(() => {
    if (isCover) return;

    const prevStatus = prevGameStatusRef.current;
    
    if (prevStatus === GameStatus.PLAYING && (gameStatus === GameStatus.WON || gameStatus === GameStatus.LOST)) {
        if (!isInstantBet) {
            setTimeout(() => {
               audioService.playDoorOpenSound();
            }, animationDuration / 2);
        }
    }
    
    if ((prevStatus === GameStatus.WON || prevStatus === GameStatus.LOST) && gameStatus === GameStatus.IDLE) {
        if (!isInstantBet) {
            audioService.playDoorCloseSound();
        }
    }

    prevGameStatusRef.current = gameStatus;
  }, [gameStatus, isInstantBet, animationDuration, isCover]);

  // Main game view with robust rail positioning
  return (
    // New flexbox wrapper guarantees space for rails and their glow effect.
    <div className={`flex items-start justify-center ${isCover ? 'h-full' : 'h-60 sm:h-80 lg:h-96 xl:h-[480px]'} ${className || ''}`}>
        {/* Left Rail Spacer */}
        {!isCover &&
        <div className="w-10 sm:w-12 flex-shrink-0 self-stretch flex justify-start pt-4 sm:pt-8 lg:pt-10">
            <div className="w-3 sm:w-4 lg:w-5 h-48 bg-slate-900/50 rounded-sm shadow-md flex flex-col items-center justify-around p-1 space-y-2">
                 {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="w-1.5 h-4 bg-orange-500 rounded-sm shadow-[0_0_8px_2px_rgba(251,146,60,0.6)]"></div>
                ))}
            </div>
        </div>}

        {/* Elevator Body */}
        <div className={`${elevatorBodyBaseClasses} ${isCover ? 'w-full' : 'w-44 sm:w-64 lg:w-80 xl:w-96'} h-full`}>
            <div className="absolute inset-x-0 -top-2 h-4 bg-slate-700 elevator-cables"></div>
            {/* Elevator Interior */}
            <div className="absolute inset-2 bg-slate-800 rounded-t-md overflow-hidden border border-black/50 grated-floor">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-600 to-slate-800 opacity-80"></div>
                <StructuralBeams />
                <div className="absolute top-0 left-0 right-0 h-4 bg-slate-500/50 flex items-center justify-center shadow-inner">
                    <div className="w-24 h-2 bg-white/50 rounded-full shadow-[0_0_10px_2px_rgba(255,255,255,0.4)] opacity-50"></div>
                </div>
                
                <ElevatorCharacter gameStatus={gameStatus} isInstantBet={isInstantBet} />
                {isCover && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10 p-4 bg-gradient-to-b from-transparent via-black/50 to-black/80">
                        <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-wider" style={{ fontFamily: '"Orbitron", sans-serif', textShadow: '0 0 15px rgba(255,255,255,0.5)' }}>
                            {coverTitle}
                        </h1>
                        <p className="mt-2 text-xl sm:text-2xl text-amber-400 font-bold tracking-[0.2em]">
                            {coverSubtitle}
                        </p>
                    </div>
                )}
            </div>

            {/* Elevator Door Container */}
            <div className="absolute inset-2 overflow-hidden rounded-t-md shadow-[0_0_15px_rgba(34,211,238,0.4),_inset_0_0_10px_rgba(34,211,238,0.2)]">
                {/* Left Door */}
                <div
                className="absolute top-0 bottom-0 left-0 w-1/2 bg-slate-700 transition-transform ease-in-out"
                style={{
                    transform: `translateX(${isDoorsClosed || isCover ? '0%' : '-100%'})`,
                    transitionDuration: `${animationDuration}ms`,
                }}
                >
                <div className="absolute w-full h-full bg-gradient-to-r from-slate-800 via-transparent to-slate-800 opacity-50"></div>
                <div className="elevator-window"></div>
                <div className="absolute top-1/2 right-0 w-2 h-1/2 bg-slate-800/50 rounded-full -translate-y-1/2 shadow-lg"></div>
                </div>
                {/* Right Door */}
                <div
                className="absolute top-0 bottom-0 right-0 w-1/2 bg-slate-700 transition-transform ease-in-out"
                style={{
                    transform: `translateX(${isDoorsClosed || isCover ? '0%' : '100%'})`,
                    transitionDuration: `${animationDuration}ms`,
                }}
                >
                <div className="absolute w-full h-full bg-gradient-to-l from-slate-800 via-transparent to-slate-800 opacity-50"></div>
                <div className="elevator-window"></div>
                <div className="absolute top-1/2 left-0 w-2 h-1/2 bg-slate-800/50 rounded-full -translate-y-1/2 shadow-lg"></div>
                </div>
            </div>
        </div>

        {/* Right Rail Spacer */}
        {!isCover &&
        <div className="w-10 sm:w-12 flex-shrink-0 self-stretch flex justify-end pt-4 sm:pt-8 lg:pt-10">
            <div className="w-3 sm:w-4 lg:w-5 h-48 bg-slate-900/50 rounded-sm shadow-md flex flex-col items-center justify-around p-1 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="w-1.5 h-4 bg-orange-500 rounded-sm shadow-[0_0_8px_2px_rgba(251,146,60,0.6)]"></div>
                ))}
            </div>
        </div>}
    </div>
  );
};

export default Elevator;
