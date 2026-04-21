import { Handle, Position } from '@xyflow/react';
import { 
  Bot, Zap, Globe, MessageSquare, Loader2, CheckCircle2, XCircle, 
  Slack, Clock, Mail, FileSpreadsheet, Play, Sparkles, Link, 
  Database, Cpu, ExternalLink, Coins, Info, Share2, Instagram, Twitter
} from 'lucide-react'; 
import { cn } from '@/lib/utils';

export type NodeData = {
  label: string;
  type: string;
  executionStatus?: string;
  config?: Record<string, any>;
  isRecovered?: boolean;
  [key: string]: any;
};

const getIcon = (type: string) => {
  const t = type?.toLowerCase() || 'trigger';
  
  if (t.includes('scrap') || t.includes('http')) return { icon: Globe, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', theme: 'orange', glow: 'shadow-orange-500/20' };
  if (t.includes('ai') || t.includes('gpt')) return { icon: Bot, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', theme: 'purple', glow: 'shadow-purple-500/20' };
  if (t.includes('email') || t.includes('mail')) return { icon: Mail, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', theme: 'blue', glow: 'shadow-blue-500/20' };
  if (t.includes('sheet') || t.includes('excel')) return { icon: FileSpreadsheet, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', theme: 'emerald', glow: 'shadow-emerald-500/20' };
  if (t.includes('discord')) return { icon: MessageSquare, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', theme: 'indigo', glow: 'shadow-indigo-500/20' };
  if (t.includes('slack')) return { icon: Slack, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/30', theme: 'pink', glow: 'shadow-pink-500/20' };
  if (t.includes('sched') || t.includes('cron')) return { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', theme: 'yellow', glow: 'shadow-yellow-500/20' };
  if (t.includes('trigger')) return { icon: Play, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', theme: 'cyan', glow: 'shadow-cyan-500/20' };
  if (t.includes('transform')) return { icon: Cpu, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', theme: 'rose', glow: 'shadow-rose-500/20' };
  if (t.includes('social')) return { icon: Share2, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/30', theme: 'pink', glow: 'shadow-pink-500/20' };
  
  return { icon: Zap, color: 'text-neutral-400', bg: 'bg-neutral-800', border: 'border-neutral-700', theme: 'neutral', glow: 'shadow-neutral-500/10' };
};

const getCredits = (type: string) => {
    const t = type?.toLowerCase() || '';
    if (t.includes('ai')) return 10;
    if (t.includes('scrap')) return 5;
    if (t.includes('email')) return 2;
    if (t.includes('sheet')) return 2;
    if (t.includes('trigger')) return 0;
    if (t.includes('transform')) return 1;
    if (t.includes('social')) return 3;
    return 1;
};

export function CustomNode({ data, selected }: { data: any; selected?: boolean }) {
  const { icon: Icon, color, bg, border, glow } = getIcon(data.type);
  const credits = getCredits(data.type);
  
  let statusColor = "bg-neutral-500";
  let statusGlow = "";
  let statusIcon = null;
  let nodeAnimation = "";

  if (data.executionStatus === 'RUNNING') {
      statusColor = "bg-blue-500";
      statusGlow = "shadow-[0_0_10px_rgba(59,130,246,0.8)]";
      statusIcon = <Loader2 className="w-2.5 h-2.5 text-white animate-spin" />;
      nodeAnimation = "animate-pulse border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]";
  } else if (data.executionStatus === 'COMPLETED') {
      statusColor = "bg-emerald-500";
      statusGlow = "shadow-[0_0_10px_rgba(16,185,129,0.8)]";
      statusIcon = <CheckCircle2 className="w-2.5 h-2.5 text-white" />;
  } else if (data.executionStatus === 'FAILED') {
      statusColor = "bg-red-500";
      statusGlow = "shadow-[0_0_10px_rgba(239,68,68,0.8)]";
      statusIcon = <XCircle className="w-2.5 h-2.5 text-white" />;
  } else if (data.metadata?.pulse) {
      statusColor = "bg-purple-500";
      statusGlow = "shadow-[0_0_10px_rgba(168,85,247,0.8)]";
      nodeAnimation = "animate-pulse";
  }

  const renderMetadata = () => {
    const config = data.config || {};
    let content = null;

    if (data.type === 'scraper' && config.url) {
        content = { icon: Link, text: config.url.replace(/^https?:\/\//, ''), color: 'text-orange-400' };
    } else if (data.type === 'ai' && config.prompt) {
        content = { icon: Cpu, text: config.prompt, color: 'text-purple-400' };
    } else if (data.type === 'email' && config.toEmail) {
        content = { icon: Mail, text: config.toEmail, color: 'text-blue-400' };
    } else if (data.type === 'discord' && config.webhook) {
        content = { icon: ExternalLink, text: 'Webhook Configured', color: 'text-indigo-400' };
    } else if (data.type === 'sheets' && config.sheetId) {
        content = { icon: Database, text: `ID: ...${config.sheetId.slice(-6)}`, color: 'text-emerald-400' };
    } else if (data.type === 'schedule' && config.cron) {
        content = { icon: Clock, text: config.cron, color: 'text-yellow-400' };
    } else if (data.type === 'transform' && config.logic) {
        content = { icon: Cpu, text: config.logic, color: 'text-rose-400' };
    } else if (data.type === 'social' && config.platform) {
        content = { icon: Share2, text: `Post to ${config.platform}`, color: 'text-pink-400' };
    }

    if (!content) return null;

    return (
        <div className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/[0.03] border border-white/[0.05] group-hover:border-white/[0.1] transition-colors">
            <content.icon className={cn("w-3 h-3 shrink-0", content.color)} />
            <span className="text-[10px] text-neutral-400 truncate max-w-[140px] font-medium tracking-tight">
                {content.text}
            </span>
        </div>
    );
  };

  return (
    <div className={cn(
        "relative flex flex-col group min-w-[200px] max-w-[260px] rounded-[24px] border transition-all duration-500 ease-out",
        "bg-neutral-900/40 backdrop-blur-2xl shadow-xl",
        selected ? "border-white/40 ring-1 ring-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]" : "border-white/[0.08] hover:border-white/20",
        nodeAnimation, glow,
        data.isRecovered && "border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.4)]"
    )}>
      
      {/* RECOVERY GLOW */}
      {data.isRecovered && (
          <div className="absolute -inset-1 rounded-[24px] bg-orange-500/20 blur-xl animate-pulse pointer-events-none z-0" />
      )}
      
      {/* Top Gradient Noise Overlay */}
      <div className="absolute inset-0 rounded-[24px] overflow-hidden pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />

      {/* Main Content */}
      <div className="p-3.5 z-10">
        <div className="flex items-center gap-3">
            {/* Floating Icon Badge */}
            <div className={cn(
                "relative shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center border border-white/[0.05] transition-transform duration-500 group-hover:scale-105 group-hover:rotate-3",
                bg, color
            )}>
                <Icon className="w-5 h-5 drop-shadow-lg" />
                
                {/* Status Dot */}
                <div className={cn(
                    "absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-neutral-900 flex items-center justify-center transition-all duration-300",
                    statusColor, statusGlow
                )}>
                    {statusIcon || <div className="w-1.5 h-1.5 rounded-full bg-white/50" />}
                </div>
            </div>

            <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-semibold text-neutral-100 tracking-tight truncate leading-tight">
                    {data.label}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-[0.1em]">
                        {data.type}
                    </span>
                    {credits > 0 && (
                        <>
                            <span className="w-1 h-1 rounded-full bg-neutral-700" />
                            <div className="flex items-center gap-0.5 text-yellow-500/60 font-bold text-[9px]">
                                <Zap className="w-2.5 h-2.5" />
                                <span>{credits}</span>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>

        {/* Dynamic Metadata Section */}
        {renderMetadata()}
      </div>

      {/* Action/Info Strip (Subtle) */}
      {selected && (
          <div className="px-4 py-2 border-t border-white/[0.05] bg-white/[0.02] rounded-b-[24px] flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-300">
             <div className="flex items-center gap-1.5">
                <Info className="w-3 h-3 text-neutral-500" />
                <span className="text-[9px] text-neutral-500 font-medium uppercase tracking-wider italic">Configure in sidebar</span>
             </div>
          </div>
      )}

      {/* Optimized Handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!w-12 !h-1 !bg-white/10 !border-0 !rounded-full !top-[-0.5px] hover:!bg-white/40 hover:!h-1.5 transition-all" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!w-12 !h-1 !bg-white/10 !border-0 !rounded-full !bottom-[-0.5px] hover:!bg-white/40 hover:!h-1.5 transition-all" 
      />
    </div>
  );
}
