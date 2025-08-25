
import React, { useState, useEffect } from 'react';
import { GameStatus, HistoryEntry } from '../types';

interface ElevatorSignProps {
  gameStatus: GameStatus;
  lastResult: HistoryEntry | null;
  targetMultiplier: string;
}

const ElevatorSign: React.FC<ElevatorSignProps> = ({ gameStatus, lastResult, targetMultiplier }) => {
  const [floor, setFloor] = useState(0);

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number | null = null;

    const animateFloor = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      
      const currentFloor = Math.floor(Math.pow(progress / 100, 2));
      setFloor(currentFloor);
      animationFrameId = requestAnimationFrame(animateFloor);
    };

    if (gameStatus === GameStatus.PLAYING) {
      startTime = null;
      setFloor(0);
      animationFrameId = requestAnimationFrame(animateFloor);
    } else {
        setFloor(0);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [gameStatus]);


  let content = null;

  switch (gameStatus) {
    case GameStatus.PLAYING:
      content = (
        <div className="text-center">
          <p className="text-xs text-blue-300 uppercase tracking-widest">FLOOR</p>
          <p className="text-3xl font-mono font-bold text-blue-200">{floor}</p>
        </div>
      );
      break;
    case GameStatus.WON:
      content = (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-xs font-bold text-green-300 uppercase tracking-widest" style={{ fontFamily: '"Orbitron", sans-serif' }}>
              FLOOR REACHED
          </p>
          <p className="text-4xl font-mono font-bold text-green-300 -mt-1" style={{ textShadow: '0 0 8px #22c55e, 0 0 16px #22c55e' }}>
              {lastResult?.multiplier.toFixed(2)}x
          </p>
        </div>
      );
      break;
    case GameStatus.LOST:
      content = (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-xs font-bold text-red-400 uppercase tracking-widest" style={{ fontFamily: '"Orbitron", sans-serif' }}>
            CRASHED
          </p>
           <p className="text-4xl font-mono font-bold text-red-400 -mt-1" style={{ textShadow: '0 0 8px #ef4444, 0 0 16px #ef4444' }}>
            {lastResult?.multiplier.toFixed(2)}x
          </p>
        </div>
      );
      break;
    default: // IDLE
      return (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-3/4 h-14 bg-black/30 rounded-md border border-black/50 flex items-center justify-center p-2 shadow-inner shadow-black/50 transition-opacity duration-300 opacity-50">
        </div>
      );
  }
  
  return (
    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-3/4 h-14 bg-black/50 rounded-md border border-black/70 flex items-center justify-center p-2 shadow-inner shadow-black/50 transition-opacity duration-300">
        {content}
    </div>
  );
};

export default ElevatorSign;