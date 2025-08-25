import React from 'react';

const StakeEngineLoader: React.FC = () => {
    return (
        <main className="relative flex flex-col min-h-screen w-full items-center justify-center overflow-hidden bg-black text-white p-4">
            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .loader-spinner {
                    border: 4px solid rgba(255, 255, 255, 0.3);
                    border-top: 4px solid #FFFFFF;
                    border-radius: 50%;
                    width: 50px;
                    height: 50px;
                    animation: spin 1s linear infinite;
                }
            `}</style>
            <div className="flex flex-col items-center gap-4">
                <div className="loader-spinner"></div>
                <p className="text-slate-400 font-sans">Loading Game...</p>
                <p className="text-xs text-slate-600 font-sans">(This is a placeholder for the official Stake Engine loader)</p>
            </div>
        </main>
    );
};

export default StakeEngineLoader;
