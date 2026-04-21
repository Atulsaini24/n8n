"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, ArrowRight, Activity, Calendar, Trash2, X, Loader2 } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  status: string;
  updatedAt: Date | string;
}

export default function DashboardClient({ initialWorkflows }: { initialWorkflows: any[] }) {
  const router = useRouter();
  const [workflows, setWorkflows] = useState(initialWorkflows);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form State
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleCreate = async () => {
    if (!newName) return;
    setIsCreating(true);

    try {
        const res = await fetch('/api/workflows', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, description: newDesc }) // Sending name/desc
        });
        const data = await res.json();
        
        if (data.success) {
            router.push(`/editor/${data.workflowId}`); // Go to editor
        }
    } catch (err) {
        alert("Failed to create");
        setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this workflow?")) return;

    // Optimistic Update (Remove from UI immediately)
    setWorkflows(prev => prev.filter(w => w.id !== id));

    try {
        await fetch(`/api/workflows?id=${id}`, { method: 'DELETE' });
        router.refresh(); // Sync with server
    } catch (err) {
        alert("Failed to delete");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8 font-sans">
      
      {/* --- HEADER --- */}
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-12">
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Your Workflows</h1>
           <p className="text-neutral-400 mt-2">Manage and monitor your automations.</p>
        </div>
        
        {/* Open Modal Button */}
        <Button onClick={() => setIsCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
            <Plus className="w-4 h-4" /> New Workflow
        </Button>
      </div>

      {/* --- GRID --- */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workflows.length === 0 && (
            <div className="col-span-full text-center py-20 bg-neutral-900 rounded-xl border border-dashed border-neutral-800">
                <h3 className="text-xl font-semibold text-neutral-400">No workflows yet</h3>
                <p className="text-neutral-500 mt-2">Create your first automation to get started.</p>
            </div>
        )}

        {workflows.map((wf) => (
          <div key={wf.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-emerald-500/50 transition-colors group relative overflow-hidden flex flex-col justify-between">
            
            <div>
                <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-neutral-800 rounded-lg group-hover:bg-emerald-500/10 transition-colors">
                    <Activity className="w-6 h-6 text-emerald-500" />
                </div>
                <div className="flex gap-2">
                     <span className={`text-xs px-2 py-1 rounded-full ${wf.status === 'PUBLISHED' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                        {wf.status || 'DRAFT'}
                    </span>
                    {/* Delete Button */}
                    <button 
                        onClick={() => handleDelete(wf.id)}
                        className="text-neutral-600 hover:text-red-500 transition-colors"
                        title="Delete Workflow"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
                </div>

                <h3 className="text-lg font-semibold mb-2">{wf.name || "Untitled Workflow"}</h3>
                <p className="text-sm text-neutral-400 line-clamp-2 mb-6 h-10">
                    {wf.description || "No description provided."}
                </p>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-500 border-t border-neutral-800 pt-4">
                <div className="flex items-center gap-1">
                   <Calendar className="w-3 h-3" />
                   {new Date(wf.updatedAt).toLocaleDateString()}
                </div>
                <Link href={`/editor/${wf.id}`}>
                    <Button variant="ghost" size="sm" className="hover:text-emerald-400 p-0 h-auto">
                        Open Editor <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                </Link>
            </div>
          </div>
        ))}
      </div>

      {/* --- CREATE MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-neutral-900 border border-neutral-800 w-full max-w-md p-6 rounded-xl shadow-2xl relative">
                
                <button onClick={() => setIsCreateOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white">
                    <X className="w-5 h-5" />
                </button>
                
                <h2 className="text-xl font-bold mb-4">Create New Workflow</h2>
                
                <div className="flex flex-col gap-4">
                    <div className="space-y-1">
                        <Label>Name</Label>
                        <Input 
                            placeholder="My Awesome Automation" 
                            className="bg-neutral-950 border-neutral-800"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                        />
                    </div>
                    <div className="space-y-1">
                        <Label>Description</Label>
                        <Input 
                            placeholder="What does this workflow do?" 
                            className="bg-neutral-950 border-neutral-800"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate} disabled={!newName || isCreating} className="bg-emerald-600 hover:bg-emerald-700 min-w-[100px]">
                        {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
                    </Button>
                </div>

            </div>
        </div>
      )}

    </div>
  );
}