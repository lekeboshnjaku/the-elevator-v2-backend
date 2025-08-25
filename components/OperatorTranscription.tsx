
import React, { useState, useEffect } from 'react';

interface OperatorTranscriptionProps {
    text: string;
}

const OperatorTranscription: React.FC<OperatorTranscriptionProps> = ({ text }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (text) {
            setIsVisible(true);
            setDisplayedText(''); // Reset for new text
            let i = 0;
            const intervalId = setInterval(() => {
                if (i < text.length) {
                    setDisplayedText(prev => prev + text.charAt(i));
                    i++;
                } else {
                    clearInterval(intervalId);
                }
            }, 30); // Typewriter speed

            return () => clearInterval(intervalId);
        } else {
             const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [text]);
    
     useEffect(() => {
        if (!isVisible) {
            const timer = setTimeout(() => {
                setDisplayedText('');
            }, 300); // Clear text after fade out animation
            return () => clearTimeout(timer);
        }
    }, [isVisible]);

    return (
        <div className={`w-full max-w-xs sm:max-w-sm mt-2 transition-opacity duration-300 ${isVisible && text ? 'opacity-100' : 'opacity-0'}`}>
            <style>{`
                .transcription-text {
                    text-shadow: 0 0 5px rgba(255, 199, 0, 0.7), 0 0 10px rgba(255, 199, 0, 0.5);
                }
                .cursor-blink {
                    animation: blink 1s step-end infinite;
                }
                @keyframes blink {
                    from, to { opacity: 1; }
                    50% { opacity: 0; }
                }
            `}</style>
            <div className="bg-slate-900/50 backdrop-blur-sm p-3 rounded-md border border-slate-700/50">
                <p className="font-mono text-xs sm:text-sm text-amber-300 transcription-text min-h-[3em] break-words">
                    {displayedText}
                    {text && displayedText === text && (
                        <span className="inline-block w-2 h-4 bg-amber-300 cursor-blink ml-1 align-bottom"></span>
                    )}
                </p>
            </div>
        </div>
    );
};

export default OperatorTranscription;