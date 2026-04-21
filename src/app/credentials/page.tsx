"use client";

import { useState } from 'react';
import { useCredentials } from '@/context/CredentialsContext';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Key, Plus, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CredentialsPage() {
  const { credentials, addCredential, removeCredential } = useCredentials();
  
  const [newName, setNewName] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newType, setNewType] = useState<'discord' | 'email' | 'sheet' | 'other'>('discord');

  const handleAdd = () => {
    if (!newName || !newValue) return;
    addCredential({ name: newName, value: newValue, type: newType });
    setNewName('');
    setNewValue('');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-12">
      <Link href="/dashboard" className="flex items-center text-neutral-400 hover:text-white mb-8">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Link>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Credentials Vault</h1>
        <p className="text-neutral-400 mb-8">Save your API keys and Webhooks here. They are stored locally in your browser.</p>

        {/* ADD NEW CARD */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6 rounded-xl mb-12">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-purple-400"/> Add New Secret</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Type</label>
                    <Select value={newType} onValueChange={(v: any) => setNewType(v)}>
                        <SelectTrigger className="bg-neutral-950 border-neutral-800"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-neutral-900 border-neutral-800 text-white">
                            <SelectItem value="discord">Discord Webhook</SelectItem>
                            <SelectItem value="email">Email Address</SelectItem>
                            <SelectItem value="sheet">Google Sheet ID</SelectItem>
                            <SelectItem value="other">Other Key</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Friendly Name</label>
                    <Input placeholder="e.g. My Gaming Server" value={newName} onChange={e => setNewName(e.target.value)} className="bg-neutral-950 border-neutral-800" />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Value (URL / ID)</label>
                    <div className="flex gap-2">
                        <Input placeholder="https://..." value={newValue} onChange={e => setNewValue(e.target.value)} className="bg-neutral-950 border-neutral-800" />
                        <Button onClick={handleAdd} className="bg-purple-600 hover:bg-purple-700"><Plus className="w-4 h-4" /></Button>
                    </div>
                </div>
            </div>
        </div>

        {/* LIST */}
        <div className="space-y-4">
            {credentials.length === 0 && <div className="text-center text-neutral-600 py-10">No credentials saved yet.</div>}
            
            {credentials.map((cred) => (
                <div key={cred.id} className="flex items-center justify-between p-4 bg-neutral-900 border border-neutral-800 rounded-lg group">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-neutral-800 rounded-lg"><Key className="w-4 h-4 text-purple-400"/></div>
                        <div>
                            <div className="font-bold text-neutral-200">{cred.name}</div>
                            <div className="text-xs text-neutral-500 uppercase tracking-wider">{cred.type}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="font-mono text-xs text-neutral-600 bg-neutral-950 px-3 py-1 rounded max-w-[200px] truncate">
                            {cred.value}
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => removeCredential(cred.id)} className="text-neutral-500 hover:text-red-500">
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}