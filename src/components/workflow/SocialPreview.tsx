"use client";

import { cn } from "@/lib/utils";
import { Twitter, Instagram, Linkedin, MessageCircle, Heart, Share2, MoreHorizontal } from "lucide-react";

interface SocialPreviewProps {
  platform: "Twitter" | "Instagram" | "LinkedIn";
  content: string;
  isVisible: boolean;
}

export default function SocialPreview({ platform, content, isVisible }: SocialPreviewProps) {
  if (!isVisible) return null;

  const renderTwitter = () => (
    <div className="w-[300px] bg-black border border-neutral-800 rounded-xl p-4 shadow-2xl animate-in zoom-in duration-300">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-neutral-800 flex-shrink-0 flex items-center justify-center">
            <Twitter className="w-5 h-5 text-sky-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-white text-[13px] font-bold">Nodebase Autopilot</span>
            <span className="text-neutral-500 text-[12px]">@nodebase_bot</span>
          </div>
          <p className="text-white text-[13px] mt-1 leading-normal whitespace-pre-wrap">{content || "Waiting for data..."}</p>
          <div className="flex justify-between mt-3 text-neutral-500">
            <MessageCircle className="w-4 h-4" />
            <Share2 className="w-4 h-4" />
            <Heart className="w-4 h-4" />
            <div className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );

  const renderInstagram = () => (
    <div className="w-[280px] bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-2xl animate-in zoom-in duration-300">
        <div className="p-3 flex items-center gap-2 border-b border-neutral-800">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600" />
            <span className="text-white text-[11px] font-bold">nodebase_ai</span>
            <MoreHorizontal className="w-4 h-4 text-white ml-auto" />
        </div>
        <div className="aspect-square bg-neutral-800 flex items-center justify-center p-6 text-center">
             <span className="text-neutral-500 text-[10px] font-mono italic">"A visual representation of your data will appear here"</span>
        </div>
        <div className="p-3">
            <div className="flex gap-3 mb-2">
                <Heart className="w-4 h-4 text-white" />
                <MessageCircle className="w-4 h-4 text-white" />
                <Share2 className="w-4 h-4 text-white" />
            </div>
            <p className="text-white text-[11px]"><span className="font-bold mr-2">nodebase_ai</span>{content || "Generating post..."}</p>
        </div>
    </div>
  );

  const renderLinkedIn = () => (
    <div className="w-[320px] bg-white rounded-lg p-4 shadow-2xl animate-in zoom-in duration-300">
        <div className="flex gap-3 mb-3">
             <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center">
                <Linkedin className="w-6 h-6 text-white" />
             </div>
             <div className="flex flex-col">
                <span className="text-black text-[13px] font-bold">Nodebase Intelligent Automation</span>
                <span className="text-neutral-500 text-[11px]">1,240,490 followers</span>
                <span className="text-neutral-500 text-[10px]">Now • 🌐</span>
             </div>
        </div>
        <p className="text-neutral-800 text-[13px] mb-4 whitespace-pre-wrap">{content || "Crafting professional insight..."}</p>
        <div className="border-t border-neutral-200 pt-3 flex gap-4 text-neutral-500 text-[11px] font-bold">
            <span>Like</span>
            <span>Comment</span>
            <span>Repost</span>
            <span>Send</span>
        </div>
    </div>
  );

  return (
    <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 z-[100] pointer-events-none">
       {platform === "Twitter" && renderTwitter()}
       {platform === "Instagram" && renderInstagram()}
       {platform === "LinkedIn" && renderLinkedIn()}
       
       {/* Holographic Pulse */}
       <div className="absolute inset-0 bg-pink-500/10 blur-3xl rounded-full -z-10 animate-pulse" />
    </div>
  );
}
