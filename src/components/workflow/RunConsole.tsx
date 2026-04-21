"use client";

import { X, CheckCircle, AlertCircle, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RunConsoleProps {
  logs: any[];
  context: any;
  isOpen: boolean;
  onClose: () => void;
  onScrub?: (index: number) => void;
}

export default function RunConsole({ logs, context, isOpen, onClose }: RunConsoleProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-0 left-0 w-full h-[300px] bg-neutral-900 border-t border-neutral-800 z-50 flex flex-col shadow-2xl transition-transform duration-300">
      {/* Header */}
      <div className="h-10 border-b border-neutral-800 flex items-center justify-between px-4 bg-neutral-950">
        {/* TEMPORAL SCRUB BAR (Premium UI) */}
        {logs.length > 0 && (
          <div className="flex-1 max-w-xl px-12 flex items-center gap-6 group">
             <div className="flex flex-col items-center">
                <span className="text-[8px] text-emerald-500 font-bold tracking-[0.2em] uppercase mb-0.5">Temporal</span>
                <span className="text-[10px] text-neutral-500 font-bold whitespace-nowrap">SCRUBBER</span>
             </div>
             
             <div className="relative flex-1 flex items-center">
                <input 
                    type="range" 
                    min="0" 
                    max={logs.length - 1} 
                    defaultValue={logs.length - 1}
                    className="w-full h-1.5 bg-neutral-800 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-all shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                    onChange={(e) => onScrub?.(parseInt(e.target.value))}
                />
                {/* Decorative Ticks */}
                <div className="absolute top-4 left-0 w-full flex justify-between px-0.5 opacity-20 pointer-events-none">
                    {logs.slice(0, 10).map((_, i) => (
                        <div key={i} className="w-px h-1 bg-neutral-400" />
                    ))}
                </div>
             </div>

             <div className="flex flex-col items-end">
                <span className="text-[8px] text-neutral-500 font-bold uppercase mb-0.5">Step</span>
                <span className="text-[10px] text-white font-mono">{logs.length} / {logs.length}</span>
             </div>
          </div>
        )}

        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left: Step List */}
        <div className="w-1/3 border-r border-neutral-800 overflow-y-auto p-4 flex flex-col gap-2">
          {logs.map((log, i) => (
            <div key={i} className="flex items-center gap-3 text-sm p-2 rounded bg-neutral-900/50 border border-neutral-800/50">
              {log.status === 'COMPLETED' ? (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              ) : (
                <AlertCircle className="w-4 h-4 text-blue-500" />
              )}
              <span className="text-neutral-300">{log.label || "Processing..."}</span>
              <span className="ml-auto text-xs text-neutral-600">{log.status}</span>
            </div>
          ))}
        </div>

        {/* Right: Output Data (JSON View) */}
        <div className="flex-1 bg-neutral-950 p-4 overflow-auto font-mono text-xs text-green-400">
           <div className="mb-2 text-neutral-500 font-sans font-bold">FINAL OUTPUT:</div>
           <pre>{JSON.stringify(context?.steps || {}, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}