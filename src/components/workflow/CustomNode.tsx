import { Handle, Position } from '@xyflow/react';
import { 
  Bot, Zap, Globe, MessageSquare, Loader2, CheckCircle2, XCircle, 
  Slack, Clock, Mail, FileSpreadsheet, Play 
} from 'lucide-react'; 

// --- FIX 1: EXPORT THE TYPE SO EDITOR.TSX CAN FIND IT ---
export type NodeData = {
  label: string;
  type: string;
  executionStatus?: string;
  [key: string]: any;
};

const getIcon = (type: string) => {
  const t = type?.toLowerCase() || 'trigger';
  
  if (t.includes('scrap') || t.includes('http')) return { icon: Globe, color: 'text-orange-400', bg: 'bg-orange-400/20', border: 'border-orange-500/50' };
  if (t.includes('ai') || t.includes('gpt')) return { icon: Bot, color: 'text-purple-400', bg: 'bg-purple-400/20', border: 'border-purple-500/50' };
  if (t.includes('email') || t.includes('mail')) return { icon: Mail, color: 'text-blue-400', bg: 'bg-blue-400/20', border: 'border-blue-500/50' };
  if (t.includes('sheet') || t.includes('excel')) return { icon: FileSpreadsheet, color: 'text-emerald-400', bg: 'bg-emerald-400/20', border: 'border-emerald-500/50' };
  if (t.includes('discord')) return { icon: MessageSquare, color: 'text-indigo-400', bg: 'bg-indigo-400/20', border: 'border-indigo-500/50' };
  if (t.includes('slack')) return { icon: Slack, color: 'text-pink-400', bg: 'bg-pink-400/20', border: 'border-pink-500/50' };
  if (t.includes('sched') || t.includes('cron')) return { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/20', border: 'border-yellow-500/50' };
  if (t.includes('trigger')) return { icon: Play, color: 'text-cyan-400', bg: 'bg-cyan-400/20', border: 'border-cyan-500/50' };
  
  return { icon: Zap, color: 'text-neutral-400', bg: 'bg-neutral-800', border: 'border-neutral-700' };
};

// --- FIX 2: USE 'any' IN PROPS TO STOP TS ERRORS ---
export function CustomNode({ data, selected }: { data: any; selected?: boolean }) {
  const { icon: Icon, color, bg, border } = getIcon(data.type);
  
  let statusRing = "";
  let statusIcon = null;
  let animatePulse = "";

  // Safe to access properties now because data is 'any'
  if (data.executionStatus === 'RUNNING') {
      statusRing = "ring-2 ring-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.6)]";
      statusIcon = <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />;
      animatePulse = "animate-pulse";
  } else if (data.executionStatus === 'COMPLETED') {
      statusRing = "ring-2 ring-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.6)]";
      statusIcon = <CheckCircle2 className="w-3 h-3 text-emerald-400" />;
  } else if (data.executionStatus === 'FAILED') {
      statusRing = "ring-2 ring-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)]";
      statusIcon = <XCircle className="w-3 h-3 text-red-400" />;
  } else if (selected) {
      statusRing = "ring-1 ring-white shadow-[0_0_15px_rgba(255,255,255,0.3)]";
  }

  return (
    <div className={`
        relative group min-w-[180px] rounded-xl border-2 transition-all duration-300
        bg-neutral-900/80 backdrop-blur-md 
        ${border} ${statusRing} ${animatePulse}
    `}>
      <div className={`absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r from-transparent via-${color.split('-')[1]}-500 to-transparent opacity-50`} />

      <div className="p-4 flex items-center gap-3">
        <div className={`
            p-2.5 rounded-lg border border-white/5 
            ${bg} ${color} shadow-inner
        `}>
            <Icon className="w-5 h-5" />
        </div>
        
        <div className="flex flex-col">
            <span className="text-xs font-bold text-neutral-100 tracking-wide">
                {data.label}
            </span>
            <span className="text-[9px] text-neutral-500 font-mono uppercase mt-0.5">
                {data.type}
            </span>
        </div>

        {statusIcon && (
             <div className="absolute -top-2 -right-2 bg-neutral-900 rounded-full p-1 border border-neutral-800 shadow-xl">
                {statusIcon}
             </div>
        )}
      </div>

      <Handle 
        type="target" 
        position={Position.Top} 
        className="!w-3 !h-3 !bg-neutral-400 !border-2 !border-neutral-900 hover:!bg-white transition-colors" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!w-3 !h-3 !bg-neutral-400 !border-2 !border-neutral-900 hover:!bg-white transition-colors" 
      />
    </div>
  );
}