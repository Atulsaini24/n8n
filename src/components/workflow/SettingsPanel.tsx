import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, Trash2, Key } from 'lucide-react'; // Added Key icon
import { useEffect, useState } from 'react';
import { useCredentials } from '@/context/CredentialsContext'; // Import the Vault context

interface SettingsPanelProps {
  selectedNode: any;
  workflowId: string | null;
  onClose: () => void;
  onUpdate: (nodeId: string, newData: any) => void;
  onDelete: () => void; 
}

export default function SettingsPanel({ selectedNode, workflowId, onClose, onUpdate, onDelete }: SettingsPanelProps) {
  
  const [label, setLabel] = useState(selectedNode.data.label);
  const [config, setConfig] = useState(selectedNode.data.config || {});

  // 1. Get Credentials from the Vault
  const { getCredentialsByType } = useCredentials();
  const savedCredentials = getCredentialsByType(selectedNode.data.type);

  useEffect(() => {
    setLabel(selectedNode.data.label);
    setConfig(selectedNode.data.config || {});
  }, [selectedNode]);

  const handleSave = () => {
    onUpdate(selectedNode.id, { 
        ...selectedNode.data, 
        label, 
        config 
    });
  };

  // 2. Helper to auto-fill input fields when a credential is selected
  const handleCredentialSelect = (value: string) => {
    if (!value) return;

    // Detect which field to fill based on the node type
    const type = selectedNode.data.type;
    let newConfig = { ...config };

    if (type.includes('discord') || type.includes('slack')) newConfig.webhook = value;
    else if (type.includes('email')) newConfig.toEmail = value;
    else if (type.includes('sheet')) newConfig.sheetId = value;
    else if (type.includes('scraper')) newConfig.url = value;
    else if (type.includes('ai')) newConfig.apiKey = value; // Example for custom keys

    setConfig(newConfig);
  };

  return (
    <div className="w-80 bg-neutral-900 border-l border-neutral-800 p-6 flex flex-col h-full absolute right-0 top-0 z-20 shadow-2xl animate-in slide-in-from-right duration-300">
      
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-white">Settings</h2>
        <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto">
        
        {/* 3. NEW: Quick Fill Dropdown (Only shows if you have saved secrets for this node type) */}
        {savedCredentials.length > 0 && (
            <div className="bg-purple-900/20 border border-purple-500/30 p-3 rounded-lg space-y-2">
                <Label className="text-xs font-bold text-purple-300 flex items-center gap-2">
                    <Key className="w-3 h-3" /> Quick Fill from Vault
                </Label>
                <select 
                    className="w-full bg-neutral-950 border border-neutral-700 text-xs text-white rounded px-2 py-2 focus:ring-1 focus:ring-purple-500 outline-none"
                    onChange={(e) => handleCredentialSelect(e.target.value)}
                    defaultValue=""
                >
                    <option value="" disabled>Select a saved secret...</option>
                    {savedCredentials.map((c) => (
                        <option key={c.id} value={c.value}>{c.name}</option>
                    ))}
                </select>
            </div>
        )}

        <div className="space-y-2">
            <Label className="text-neutral-400">Node Name</Label>
            <Input 
                value={label} 
                onChange={(e) => setLabel(e.target.value)}
                className="bg-neutral-800 border-neutral-700 text-white"
            />
        </div>

        <div className="space-y-2">
            <Label className="text-neutral-400">Configuration</Label>
            
            {selectedNode.data.type === 'ai' && (
                <div className="space-y-2">
                    <Label className="text-xs text-neutral-500">Prompt</Label>
                    <Textarea 
                        value={config.prompt || ''}
                        onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                        placeholder="Tell the AI what to do..."
                        className="bg-neutral-800 border-neutral-700 text-white min-h-[100px]"
                    />
                    <p className="text-[10px] text-neutral-500">Data from the previous node is automatically added as context.</p>
                </div>
            )}
            
            {selectedNode.data.type === 'scraper' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Website URL to Scrape</Label>
                    <Input 
                        value={config.url || ''}
                        onChange={(e) => setConfig({ ...config, url: e.target.value })}
                        placeholder="https://en.wikipedia.org/wiki/Artificial_intelligence"
                        className="bg-neutral-800 border-neutral-700 text-white"
                    />
                </div>
            )}

            {selectedNode.data.type === 'email' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Recipient Email</Label>
                    <Input 
                        value={config.toEmail || ''}
                        onChange={(e) => setConfig({ ...config, toEmail: e.target.value })}
                        placeholder="you@example.com"
                        className="bg-neutral-800 border-neutral-700 text-white"
                    />
                    <Label className="text-xs text-neutral-500">Subject Line</Label>
                    <Input 
                        value={config.subject || ''}
                        onChange={(e) => setConfig({ ...config, subject: e.target.value })}
                        placeholder="Weekly Report"
                        className="bg-neutral-800 border-neutral-700 text-white"
                    />
                    <p className="text-[10px] text-neutral-500">
                        Note: On the free tier, you can only send emails to the address you signed up with.
                    </p>
                </div>
            )}

            {selectedNode.data.type === 'sheets' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Sheet ID</Label>
                    <Input 
                        value={config.sheetId || ''}
                        onChange={(e) => setConfig({ ...config, sheetId: e.target.value })}
                        placeholder="1BxiMVs0XRA5nFMdKvBd..."
                        className="bg-neutral-800 border-neutral-700 text-white font-mono text-xs"
                    />
                </div>
            )}

            {selectedNode.data.type === 'discord' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Webhook URL</Label>
                    <Input 
                        value={config.webhook || ''}
                        onChange={(e) => setConfig({ ...config, webhook: e.target.value })}
                        placeholder="https://discord.com/api/webhooks/..."
                        className="bg-neutral-800 border-neutral-700 text-white font-mono text-xs"
                    />
                </div>
            )}

             {selectedNode.data.type === 'schedule' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Cron Expression</Label>
                    <Input 
                        value={config.cron || '* * * * *'}
                        onChange={(e) => setConfig({ ...config, cron: e.target.value })}
                        placeholder="* * * * *"
                        className="bg-neutral-800 border-neutral-700 text-white font-mono"
                    />
                </div>
            )}

            {selectedNode.data.type === 'webhook' && (
                <div className="space-y-3">
                    <Label className="text-xs text-neutral-500">Your Webhook URL</Label>
                    <div className="bg-neutral-950 p-3 rounded-md border border-neutral-800 break-all">
                        <code className="text-xs text-pink-400 font-mono select-all">
                            {typeof window !== 'undefined' 
                                ? `${window.location.origin}/api/webhook/${workflowId}` 
                                : 'Save workflow to generate URL'}
                        </code>
                    </div>
                </div>
            )}
        </div>

        <Button onClick={handleSave} className="w-full bg-emerald-600 hover:bg-emerald-700">
            Save Changes
        </Button>
      </div>

      <div className="pt-6 border-t border-neutral-800 mt-auto">
        <Button onClick={onDelete} variant="destructive" className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 gap-2">
            <Trash2 className="w-4 h-4" /> Delete Node
        </Button>
      </div>

    </div>
  );
}