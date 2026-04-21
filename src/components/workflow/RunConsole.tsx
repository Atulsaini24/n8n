"use client";

import { X, CheckCircle, AlertCircle, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RunConsoleProps {
  logs: any[];
  context: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function RunConsole({ logs, context, isOpen, onClose }: RunConsoleProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-0 left-0 w-full h-[300px] bg-neutral-900 border-t border-neutral-800 z-50 flex flex-col shadow-2xl transition-transform duration-300">
      {/* Header */}
      <div className="h-10 border-b border-neutral-800 flex items-center justify-between px-4 bg-neutral-950">
        <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-wider">
          <Terminal className="w-4 h-4" />
          Execution Console
        </div>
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