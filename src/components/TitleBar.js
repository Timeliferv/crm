// src/components/TitleBar.js
import React from 'react';
import { Minus, Square, X } from 'lucide-react';

const TitleBar = () => {
    return (
        <div style={{ WebkitAppRegion: 'drag' }} className="flex items-center justify-end h-8 bg-surfaceContainer shrink-0">
            <div style={{ WebkitAppRegion: 'no-drag' }} className="flex items-center">
                <button onClick={() => window.electronAPI.minimizeWindow()} className="p-2 hover:bg-onSurface/10 rounded-md transition-colors">
                    <Minus size={14} className="text-onSurface" />
                </button>
                <button onClick={() => window.electronAPI.maximizeWindow()} className="p-2 hover:bg-onSurface/10 rounded-md transition-colors">
                    <Square size={12} className="text-onSurface" />
                </button>
                <button onClick={() => window.electronAPI.closeWindow()} className="p-2 hover:bg-error/20 rounded-md transition-colors text-onSurface hover:text-error">
                    <X size={14} />
                </button>
            </div>
        </div>
    );
};

export default TitleBar;
