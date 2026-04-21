import React from 'react';

export default function TaskMenu() {
  
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 bg-neutral-900 border-r border-neutral-800 p-4 flex flex-col gap-4 overflow-y-auto">
      <div className="text-sm font-semibold text-neutral-400 mb-2">Triggers</div>
      
      {/* SCHEDULE */}
      <div 
        onDragStart={(event) => onDragStart(event, 'schedule')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-emerald-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-emerald-600/20 text-emerald-500 rounded-full flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Schedule</span>
      </div>

      {/* WEBHOOK */}
      <div 
        onDragStart={(event) => onDragStart(event, 'webhook')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-pink-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-pink-600/20 text-pink-500 rounded-full flex items-center justify-center group-hover:bg-pink-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 12h-5"/><path d="M13 12h-5"/><path d="M8 12H3"/><path d="M5.6 5.6l1.4 1.4"/><path d="M18.4 5.6l-1.4 1.4"/><path d="M12 2v20"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Webhook</span>
      </div>

      <div className="h-px bg-neutral-800 my-2" />
      <div className="text-sm font-semibold text-neutral-400 mb-2">Actions</div>

      {/* SCRAPER */}
      <div 
        onDragStart={(event) => onDragStart(event, 'scraper')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-orange-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-orange-600/20 text-orange-500 rounded-full flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20"/><path d="M12 2v20"/><path d="m2 2 20 20"/><path d="m22 2-20 20"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Web Scraper</span>
      </div>

      {/* AI */}
      <div 
        onDragStart={(event) => onDragStart(event, 'ai')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-indigo-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-indigo-600/20 text-indigo-500 rounded-full flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="m19 12-1.5 3"/><path d="M2 12h20"/><path d="m5 12 1.5 3"/><path d="M12 12v6"/><path d="m15.5 16.5-1 1"/><path d="m8.5 16.5 1 1"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">AI Agent</span>
      </div>

      {/* SOCIAL POST */}
      <div 
        onDragStart={(event) => onDragStart(event, 'social')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-pink-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-pink-600/20 text-pink-500 rounded-full flex items-center justify-center group-hover:bg-pink-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Social Post</span>
      </div>

      {/* TRANSFORM (NEW) */}
      <div 
        onDragStart={(event) => onDragStart(event, 'transform')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-rose-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-rose-600/20 text-rose-500 rounded-full flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Transformer</span>
      </div>

      {/* EMAIL (NEW) */}
      <div 
        onDragStart={(event) => onDragStart(event, 'email')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-purple-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-purple-600/20 text-purple-500 rounded-full flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Send Email</span>
      </div>

      {/* SHEETS */}
      <div 
        onDragStart={(event) => onDragStart(event, 'sheets')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-green-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-green-600/20 text-green-500 rounded-full flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h18v18H3zM21 9H3M21 15H3M12 3v18"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Sheets</span>
      </div>

      {/* DISCORD */}
      <div 
        onDragStart={(event) => onDragStart(event, 'discord')} 
        draggable 
        className="flex flex-col items-center gap-2 p-4 bg-neutral-900 border border-neutral-800 rounded-xl cursor-grab active:cursor-grabbing hover:border-blue-500 hover:bg-neutral-800 transition-all group"
      >
        <div className="w-10 h-10 bg-blue-600/20 text-blue-500 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M7.5 17c0 .5-.5 1-1 1S5.5 17.5 5.5 17s.5-1 1-1 1 .5 1 1"/><path d="M18.5 17c0 .5-.5 1-1 1s-1-.5-1-1 .5-1 1-1 1 .5 1 1"/><path d="M8.5 2h7a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/></svg>
        </div>
        <span className="text-xs font-medium text-neutral-400 group-hover:text-white">Discord Bot</span>
      </div>

    </div>
  );
}