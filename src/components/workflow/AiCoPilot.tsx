"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X, Bot, User, Loader2, Wand2, RefreshCw, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Message {
    role: 'user' | 'assistant';
    content: string;
    graph?: any;
}

interface AiCoPilotProps {
    isOpen: boolean;
    onClose: () => void;
    currentNodes: any[];
    currentEdges: any[];
    onApplyGraph: (graph: any) => void;
    errorContext?: { nodeId: string, message: string } | null;
}

export default function AiCoPilot({ isOpen, onClose, currentNodes, currentEdges, onApplyGraph, errorContext }: AiCoPilotProps) {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Hello! I am The Alchemist. How can I help you refine your automation today?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);

    // Initialize Web Speech API
    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = false;
                recognition.lang = 'en-US';

                recognition.onstart = () => setIsListening(true);
                
                recognition.onresult = (event: any) => {
                    const transcript = event.results[0][0].transcript;
                    setInput(transcript);
                    // Force the button to submit
                    setTimeout(() => {
                        const submitEvent = new KeyboardEvent('keydown', { key: 'Enter' });
                        document.getElementById('ai-copilot-input')?.dispatchEvent(submitEvent);
                    }, 500);
                };

                recognition.onerror = (event: any) => {
                    console.error("Speech recognition error", event.error);
                    setIsListening(false);
                };

                recognition.onend = () => setIsListening(false);
                
                recognitionRef.current = recognition;
            }
        }
    }, []);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            recognitionRef.current?.start();
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
        }
    }, [messages]);

    useEffect(() => {
        if (errorContext && isOpen) {
            const nodeName = currentNodes.find(n => n.id === errorContext.nodeId)?.data?.label || "a node";
            const newMsg: Message = {
                role: 'assistant',
                content: `🚨 I detected an error in **${nodeName}**:\n\`${errorContext.message}\`\n\nI am autonomously analyzing the graph and configuring a fix right now. Standby...`
            };
            
            let shouldAutoHeal = false;
            setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last && last.content === newMsg.content) return prev;
                shouldAutoHeal = true;
                return [...prev, newMsg];
            });

            if (shouldAutoHeal) {
                // Auto trigger the heal process
                console.log("AUTO-HEAL TRIGGERED for:", errorContext.nodeId);
                const autoHeal = async () => {
                    setIsLoading(true);
                    try {
                        const res = await fetch('/api/generate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ 
                                prompt: "Analyze the stack trace from the FAILED execution. Specifically repair the exact node that failed and populate it with valid placeholder data and syntactically correct URLs/credentials so it structurally works.",
                                currentNodes,
                                currentEdges,
                                errorContext
                            })
                        });

                        const data = await res.json();
                        console.log("AUTO-HEAL RESPONSE:", data);
                        if (data.success) {
                            const assistantMessage: Message = { 
                                role: 'assistant', 
                                content: "I have deployed an autonomous configuration fix. " + (data.graph.explanation || ""),
                                graph: data.graph
                            };
                            setMessages(prev => [...prev, assistantMessage]);
                            onApplyGraph(data.graph);
                        } else {
                            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error during auto-healing: " + data.error }]);
                        }
                    } catch (e) {
                         setMessages(prev => [...prev, { role: 'assistant', content: "Failed to connect to the Auto-Healing engine." }]);
                    } finally {
                        setIsLoading(false);
                    }
                };
                autoHeal();
            }
        }
    }, [errorContext, isOpen, currentNodes]);

    const onSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    prompt: input,
                    currentNodes,
                    currentEdges,
                    errorContext
                })
            });

            const data = await res.json();
            if (data.success) {
                const assistantMessage: Message = { 
                    role: 'assistant', 
                    content: data.graph.explanation || "I've updated the workflow based on your request.",
                    graph: data.graph
                };
                setMessages(prev => [...prev, assistantMessage]);
                
                // Auto-apply logic for now, could be manual
                onApplyGraph(data.graph);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error: " + data.error }]);
            }
        } catch (e) {
            setMessages(prev => [...prev, { role: 'assistant', content: "Failed to connect to the Alchemist engine." }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="absolute right-0 top-0 h-full w-80 bg-neutral-900 border-l border-neutral-800 z-40 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="h-14 border-b border-neutral-800 flex items-center justify-between px-4 bg-neutral-950">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-500/20 rounded-lg">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-white leading-none">The Alchemist</div>
                        <div className="text-[10px] text-neutral-500 uppercase tracking-wider font-medium">AI Co-Pilot</div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-white" onClick={onClose}>
                    <X className="w-4 h-4" />
                </Button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map((m, i) => (
                        <div key={i} className={cn(
                            "flex gap-3",
                            m.role === 'user' ? "flex-row-reverse" : ""
                        )}>
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                                m.role === 'assistant' ? "bg-purple-900/30 border-purple-500/30 text-purple-400" : "bg-neutral-800 border-neutral-700 text-neutral-400"
                            )}>
                                {m.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                            </div>
                            <div className={cn(
                                "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed",
                                m.role === 'assistant' 
                                    ? "bg-neutral-800 text-neutral-200 rounded-tl-none border border-neutral-700/50" 
                                    : "bg-purple-600 text-white rounded-tr-none shadow-lg shadow-purple-900/20"
                            )}>
                                {m.content}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border bg-purple-900/30 border-purple-500/30 text-purple-400">
                                <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                            <div className="bg-neutral-800 text-neutral-400 p-3 rounded-2xl rounded-tl-none text-xs italic">
                                Transmuting logic...
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Suggestions */}
            <div className="p-3 border-t border-neutral-800 bg-neutral-900/50">
                 <div className="text-[10px] text-neutral-500 font-bold uppercase mb-2 ml-1">Suggestions</div>
                 <div className="flex flex-wrap gap-2">
                    <button 
                        onClick={() => setInput("Add a basic scraper node")}
                        className="text-[11px] bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2.5 py-1.5 rounded-full border border-neutral-700 flex items-center gap-1.5 transition-colors"
                    >
                        <Wand2 className="w-3 h-3" /> Add Scraper
                    </button>
                    <button 
                        onClick={() => setInput("Fix any common errors")}
                        className="text-[11px] bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2.5 py-1.5 rounded-full border border-neutral-700 flex items-center gap-1.5 transition-colors"
                    >
                        <RefreshCw className="w-3 h-3" /> Optimize
                    </button>
                 </div>
            </div>

            {/* Input */}
            <div className="p-4 bg-neutral-950 border-t border-neutral-800">
                <div className="relative group flex items-center gap-2">
                    <Input 
                        id="ai-copilot-input"
                        placeholder={isListening ? "Listening..." : "Talk to the workflow..."} 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                // Allow programmatic dispatch as well as manual
                                onSendMessage();
                            }
                        }}
                        className={cn(
                            "bg-neutral-900 border-neutral-800 pr-10 focus-visible:ring-purple-500 transition-all border-2",
                            isListening && "border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)] placeholder:text-purple-400"
                        )}
                    />
                    
                    <Button 
                        size="icon" 
                        onClick={onSendMessage}
                        disabled={isLoading || (!input.trim() && !isListening)}
                        className="absolute right-[46px] top-1 h-8 w-8 bg-purple-600 hover:bg-purple-700 text-white rounded-md shadow-lg"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                    
                    {recognitionRef.current && (
                        <Button
                            size="icon"
                            onClick={toggleListening}
                            variant="outline"
                            className={cn(
                                "h-10 w-10 shrink-0 rounded-md transition-all border-2",
                                isListening 
                                    ? "bg-red-500/20 text-red-500 border-red-500/50 hover:bg-red-500/30 animate-pulse" 
                                    : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white"
                            )}
                        >
                            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </Button>
                    )}
                </div>
                <div className="mt-2 text-[9px] text-center text-neutral-600">
                    Press Enter to send. The Alchemist will update the canvas.
                </div>
            </div>
        </div>
    );
}
