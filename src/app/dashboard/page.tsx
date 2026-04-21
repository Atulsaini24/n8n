"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Plus, Play, Activity, CheckCircle, AlertCircle, BarChart3, 
  Loader2, ArrowRight, Trash2, Coins, Home, LayoutDashboard, 
  Settings, Key, Zap, Search 
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { UserButton } from "@clerk/nextjs"; 

export default function Dashboard() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- DATA LOADING LOGIC ---
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    fetch('/api/workflows').then(res => res.json()).then(data => setWorkflows(data));
    fetch('/api/analytics').then(res => res.json()).then(data => {
        setStats(data);
        setIsLoading(false);
    });
  }

  const createWorkflow = async () => {
    const res = await fetch('/api/workflows', {
        method: 'POST', 
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name: "Untitled Workflow", nodes: [], edges: [] })
    });
    const data = await res.json();
    if (data.success) router.push(`/editor/${data.workflowId}`);
  };

  const deleteWorkflow = async (e: React.MouseEvent, id: string) => {
    e.preventDefault(); 
    e.stopPropagation(); 
    if(!confirm("Are you sure you want to delete this workflow?")) return;
    setWorkflows(prev => prev.filter(w => w.id !== id));
    await fetch(`/api/workflows?id=${id}`, { method: 'DELETE' });
    loadData(); 
  };

  const handleBuyCredits = async () => {
      try {
        const res = await fetch('/api/billing/checkout', { method: 'POST' });
        const data = await res.json();
        if(data.url) window.location.href = data.url;
      } catch (error) {
        console.error("Billing Error:", error);
      }
  };

  if (isLoading) return (
    <div className="h-screen w-full bg-neutral-950 flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white selection:bg-purple-500/30 flex">
      
      {/* --- SIDEBAR NAVIGATION --- */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-neutral-800 bg-neutral-900/50 backdrop-blur-xl p-6 flex flex-col z-50">
        <div className="flex items-center gap-2 mb-10">
          <div className="h-8 w-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Nodebase</span>
        </div>

        <nav className="space-y-2 flex-1">
          {/* --- NEW: HOME BUTTON ADDED HERE --- */}
          <Link href="/">
             <div className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all">
                <Home className="h-5 w-5" />
                <span className="font-medium">Home Page</span>
             </div>
          </Link>

          <Link href="/dashboard">
             <div className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer bg-purple-500/10 text-purple-400 border border-purple-500/20 transition-all">
                <LayoutDashboard className="h-5 w-5" />
                <span className="font-medium">Dashboard</span>
             </div>
          </Link>
          
          <Link href="/credentials">
             <div className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all">
                <Key className="h-5 w-5" />
                <span className="font-medium">Credentials Vault</span>
             </div>
          </Link>

          <div className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all">
            <Activity className="h-5 w-5" />
            <span className="font-medium">Activity Logs</span>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all">
            <Settings className="h-5 w-5" />
            <span className="font-medium">Settings</span>
          </div>
        </nav>

        {/* User Profile in Sidebar Bottom */}
        <div className="mt-auto pt-6 border-t border-neutral-800 flex items-center gap-3">
             <div className="h-9 w-9 flex items-center justify-center bg-neutral-900 rounded-full border border-neutral-800">
                <UserButton afterSignOutUrl="/"/>
             </div>
             <div className="flex flex-col">
                 <span className="text-sm font-medium text-neutral-200">My Account</span>
                 <span className="text-xs text-neutral-500">Free Plan</span>
             </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 ml-64 p-8 md:p-12">
        <div className="max-w-7xl mx-auto">
            
            {/* Header */}
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">Dashboard</h1>
                    <p className="text-neutral-400 mt-2">Manage your automation empire.</p>
                </div>
                <Button onClick={createWorkflow} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-105 h-12 px-6 rounded-xl text-md font-medium">
                    <Plus className="mr-2 h-5 w-5" />
                    New Workflow
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Credits Card */}
                <div 
                    onClick={handleBuyCredits}
                    className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden group cursor-pointer hover:border-emerald-500/50 transition-all shadow-lg hover:shadow-emerald-900/10"
                >
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <p className="text-neutral-400 text-sm font-medium">Available Credits</p>
                                <span className="bg-emerald-500/10 text-emerald-500 text-[10px] px-2 py-0.5 rounded border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                    + Buy More
                                </span>
                            </div>
                            <h3 className="text-3xl font-bold text-white">{stats?.credits ?? 0}</h3>
                        </div>
                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 group-hover:scale-110 transition-transform">
                            <Coins className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
                </div>

                {/* Total Workflows */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden">
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-neutral-400 text-sm font-medium">Total Workflows</p>
                            <h3 className="text-3xl font-bold mt-2 text-white">{stats?.totalWorkflows || 0}</h3>
                        </div>
                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><LayoutDashboard className="w-5 h-5"/></div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl" />
                </div>

                {/* Total Executions */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden">
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-neutral-400 text-sm font-medium">Total Executions</p>
                            <h3 className="text-3xl font-bold mt-2 text-white">{stats?.totalExecutions || 0}</h3>
                        </div>
                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500"><Play className="w-5 h-5"/></div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl" />
                </div>

                {/* Success Rate */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden">
                      <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-neutral-400 text-sm font-medium">Success Rate</p>
                            <h3 className="text-3xl font-bold mt-2 text-white">
                                {stats?.recentExecutions?.length > 0 ? '100%' : 'N/A'}
                            </h3>
                        </div>
                        <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500"><CheckCircle className="w-5 h-5"/></div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl" />
                </div>
            </div>

            {/* Charts & Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                
                {/* Bar Chart */}
                <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 p-6 rounded-2xl">
                    <div className="flex items-center gap-2 mb-6">
                        <BarChart3 className="w-5 h-5 text-neutral-400" />
                        <h3 className="text-lg font-semibold text-white">Activity (Last 7 Days)</h3>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats?.chartData || []}>
                                <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                    cursor={{ fill: '#262626' }}
                                />
                                <Bar dataKey="success" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
                                <Bar dataKey="failed" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Runs List */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl flex flex-col">
                    <h3 className="text-lg font-semibold text-white mb-4">Recent Runs</h3>
                    <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                        {stats?.recentExecutions?.length === 0 && (
                            <p className="text-neutral-500 text-sm">No activity yet.</p>
                        )}
                        {stats?.recentExecutions?.map((exec: any) => (
                            <div key={exec.id} className="flex items-center justify-between p-3 bg-neutral-950/50 rounded-lg border border-neutral-800/50 hover:border-neutral-700 transition-colors">
                                <div className="flex items-center gap-3">
                                    {exec.status === 'COMPLETED' 
                                        ? <CheckCircle className="w-4 h-4 text-emerald-500" /> 
                                        : <AlertCircle className="w-4 h-4 text-red-500" />
                                    }
                                    <div>
                                        <p className="text-sm font-medium text-white">{exec.workflow?.name || "Unknown"}</p>
                                        <p className="text-xs text-neutral-500">
                                            {new Date(exec.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </p>
                                    </div>
                                </div>
                                <span className={`text-[10px] px-2 py-1 rounded-full border ${
                                    exec.status === 'COMPLETED' 
                                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                                    : 'bg-red-500/10 text-red-500 border-red-500/20'
                                }`}>
                                    {exec.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* My Workflows Grid */}
            <div>
                <h2 className="text-xl font-bold text-white mb-6">My Workflows</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workflows.map((wf: any) => (
                        <Link key={wf.id} href={`/editor/${wf.id}`}>
                            <div className="group bg-neutral-900 border border-neutral-800 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 p-5 rounded-xl transition-all cursor-pointer relative">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-lg flex items-center justify-center border border-neutral-800 group-hover:border-emerald-500/20">
                                        <span className="text-lg font-bold text-neutral-300 group-hover:text-emerald-400 transition-colors">
                                            {wf.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                                            wf.status === 'PUBLISHED' 
                                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                                            : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                                        }`}>
                                            {wf.status}
                                        </div>
                                        <button 
                                            onClick={(e) => deleteWorkflow(e, wf.id)}
                                            className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                                            title="Delete Workflow"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <h3 className="font-semibold text-white mb-1 group-hover:text-emerald-400 transition-colors">{wf.name}</h3>
                                <p className="text-xs text-neutral-500 mb-4 line-clamp-2">
                                    Last updated: {new Date(wf.updatedAt).toLocaleDateString()}
                                </p>
                                <div className="flex items-center text-xs text-neutral-400 group-hover:text-white transition-colors">
                                    Open Editor <ArrowRight className="w-3 h-3 ml-1" />
                                </div>
                            </div>
                        </Link>
                    ))}
                    
                    {/* Create New Card */}
                    <div onClick={createWorkflow} className="border border-dashed border-neutral-800 hover:border-neutral-700 bg-neutral-900/30 hover:bg-neutral-900/50 p-5 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px] group">
                        <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Plus className="w-5 h-5 text-neutral-400" />
                        </div>
                        <span className="text-sm font-medium text-neutral-400">Create New Workflow</span>
                    </div>
                </div>
            </div>

        </div>
      </main>
    </div>
  );
}