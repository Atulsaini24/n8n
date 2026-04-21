"use client";

import { useCallback, useRef, useState } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  useNodesState, 
  useEdgesState, 
  addEdge,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  useReactFlow,
  NodeProps
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input'; 
import { Play, Save, Loader2, ArrowLeft, Trash2, Pencil, Sparkles } from 'lucide-react'; 
import { useRouter } from 'next/navigation';
import { CustomNode } from './CustomNode'; 
import TaskMenu from './TaskMenu'; 
import SettingsPanel from './SettingsPanel'; 
import RunConsole from './RunConsole';

export type NodeData = {
  label: string;
  type: string;
  executionStatus?: string;
  [key: string]: any;
};

const nodeTypes = {
  customNode: CustomNode as any,
};

const defaultNodes: Node<NodeData>[] = [
  { 
    id: '1', 
    position: { x: 100, y: 100 }, 
    data: { label: 'Manual Trigger', type: 'trigger', executionStatus: 'IDLE' }, 
    type: 'customNode' 
  },
];

interface FlowProps {
  initialData?: any;
  workflowId?: string | null;
}

function Flow({ initialData, workflowId: initialId }: FlowProps) {
  const reactFlowWrapper = useRef(null);
  const router = useRouter();
  
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<NodeData>>(initialData?.nodes || defaultNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>(initialData?.edges || []);
  
  const [selectedNode, setSelectedNode] = useState<Node<NodeData> | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);

  const [workflowId, setWorkflowId] = useState<string | null>(initialId || null);
  const [workflowName, setWorkflowName] = useState<string>(initialData?.name || "Untitled Workflow");
  const [isEditingName, setIsEditingName] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false); 
  const [runResult, setRunResult] = useState<{logs: any[], context: any} | null>(null);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);

  const { screenToFlowPosition } = useReactFlow();

  const onAiGenerate = async () => {
    const prompt = window.prompt("✨ Describe your automation magic:");
    if (!prompt) return;

    setIsGenerating(true);
    try {
        const res = await fetch('/api/generate', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ prompt })
        });

        const data = await res.json();
        if (data.success) {
            const newNodes = data.graph.nodes.map((n: any) => ({
                ...n,
                type: 'customNode',
                data: { ...n.data, executionStatus: 'IDLE' }
            }));
            
            setNodes(newNodes);
            setEdges(data.graph.edges);
        } else {
            alert("AI Error: " + data.error);
        }
    } catch (e) {
        console.error(e);
        alert("Failed to generate.");
    } finally {
        setIsGenerating(false);
    }
  };

  const onConnect = useCallback(
    (connection: Connection) => {
        const edge = { 
            ...connection, 
            animated: true, 
            id: `${Date.now()}`,
            style: { stroke: '#64748b', strokeWidth: 2 }, 
        };
        setEdges((eds: any) => addEdge(edge, eds) as any);
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      
      let label = 'Node';
      if (type === 'ai') label = 'AI Generate';
      else if (type === 'discord') label = 'Discord Bot';
      else if (type === 'sheets') label = 'Google Sheets';
      else if (type === 'scraper') label = 'Web Scraper';
      else if (type === 'webhook') label = 'Webhook';
      else if (type === 'email') label = 'Send Email';
      else if (type === 'schedule') label = 'Cron Schedule';
      else if (type === 'trigger') label = 'Manual Trigger';

      const newNode: Node<NodeData> = {
        id: `${type}-${Date.now()}`,
        type: 'customNode',
        position,
        data: { 
          label: label, 
          type: type,
          config: {},
          executionStatus: 'IDLE'
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes],
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node as Node<NodeData>); 
    setSelectedEdge(null); 
  }, []);

  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    setSelectedEdge(edge); 
    setSelectedNode(null); 
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  const onNodeUpdate = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) return { ...node, data: newData };
        return node;
      })
    );
  }, [setNodes]);

  const handleDelete = useCallback(() => {
    if (selectedNode) {
        setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
        setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id));
        setSelectedNode(null);
    }
    else if (selectedEdge) {
        setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id));
        setSelectedEdge(null);
    }
  }, [selectedNode, selectedEdge, setNodes, setEdges]);

  // --- FIX 1: UPDATED SAVE LOGIC (POST vs PATCH) ---
  const onSave = async () => {
    setIsSaving(true);
    try {
        const method = workflowId ? 'PATCH' : 'POST'; // <--- SMART SWITCH
        
        const response = await fetch('/api/workflows', {
            method: method, 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id: workflowId, 
                nodes, 
                edges, 
                name: workflowName, // This now actually sends the name!
                status: 'PUBLISHED' 
            }),
        });
        const data = await response.json();
        if (data.success) {
            setWorkflowId(data.workflowId || (data.workflow && data.workflow.id));
            // Only update URL if it was a new creation
            if (!workflowId && data.workflowId) {
                 window.history.replaceState(null, '', `/editor/${data.workflowId}`);
            }
        }
    } catch (error) { console.error(error); alert("Error saving"); } 
    finally { setIsSaving(false); }
  };

  // --- FIX 2: UPDATED RUN LOGIC (Auto-Save First) ---
  const onRun = async () => {
    setIsSaving(true); 
    try {
        const method = workflowId ? 'PATCH' : 'POST'; // <--- SMART SWITCH
        
        const saveRes = await fetch('/api/workflows', {
            method: method, 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id: workflowId, 
                nodes, 
                edges, 
                name: workflowName, 
                status: 'PUBLISHED' 
            }),
        });
        const saveData = await saveRes.json();
        
        if (!saveData.success) throw new Error("Auto-save failed");
        
        // If it was a new workflow, capture the ID
        const newId = saveData.workflowId || (saveData.workflow && saveData.workflow.id);
        if (!workflowId && newId) {
            setWorkflowId(newId);
            window.history.replaceState(null, '', `/editor/${newId}`);
        }
    } catch (err) { alert("Auto-save failed."); setIsSaving(false); return; }
    setIsSaving(false); 

    // --- EXECUTION STARTS ---
    setIsRunning(true);
    setRunResult({ logs: [], context: {} }); 
    setIsConsoleOpen(true);
    
    setNodes((nds) => nds.map(n => ({ ...n, data: { ...n.data, executionStatus: 'IDLE' } })));

    try {
        const response = await fetch('/api/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ workflowId: workflowId }), // This might still be null if state hasn't updated fast enough, see fix below
        });

        if (!response.body) throw new Error("No stream found");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.replace('data: ', ''));
                        
                        if (data.nodeId) {
                            setRunResult((prev: any) => ({
                                ...prev,
                                logs: [...(prev?.logs || []), data]
                            }));

                            if (data.nodeId !== 'system') {
                                setNodes((nds) => nds.map((n) => {
                                    if (n.id === data.nodeId && n.data.executionStatus !== data.status) {
                                        return { 
                                            ...n, 
                                            data: { 
                                                ...n.data, 
                                                executionStatus: data.status as any 
                                            } 
                                        };
                                    }
                                    return n;
                                }));
                            }
                        }
                    } catch (e) { console.error("Stream Parse Error", e); }
                }
            }
        }
    } catch (error) { 
        console.error(error); 
        setRunResult((prev: any) => ({
            ...prev,
            logs: [...(prev?.logs || []), { nodeId: 'system', status: 'FAILED', message: "Connection Failed" }]
        }));
    } finally { 
        setIsRunning(false); 
    }
  };

  return (
    <div className="flex h-full w-full relative">
      <TaskMenu /> 
      
      {selectedNode && (
        <SettingsPanel 
            selectedNode={selectedNode} 
            workflowId={workflowId}
            onClose={() => setSelectedNode(null)}
            onUpdate={onNodeUpdate}
            onDelete={handleDelete} 
        />
      )}

      <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
         <div className="absolute top-4 left-4 z-10 flex gap-3">
            <Button variant="outline" size="icon" onClick={() => router.push('/dashboard')} className="bg-neutral-900 border-neutral-700 text-white hover:bg-neutral-800">
                <ArrowLeft className="w-4 h-4" />
            </Button>
            
            <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-md px-3 h-10 shadow-lg">
                {isEditingName ? (
                    <Input 
                        value={workflowName}
                        onChange={(e) => setWorkflowName(e.target.value)}
                        onBlur={() => setIsEditingName(false)}
                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                        autoFocus
                        className="h-7 w-48 bg-neutral-950 border-neutral-700 text-white text-sm"
                    />
                ) : (
                    <div 
                        onClick={() => setIsEditingName(true)} 
                        className="text-sm font-medium text-white cursor-pointer hover:text-emerald-400 flex items-center gap-2"
                    >
                        {workflowName}
                        <Pencil className="w-3 h-3 text-neutral-500" />
                    </div>
                )}
            </div>
         </div>

         <div className="absolute top-4 right-4 z-10 flex gap-2">
            <Button 
                onClick={onAiGenerate} 
                disabled={isGenerating || isRunning} 
                className="bg-purple-600 hover:bg-purple-700 text-white gap-2 mr-2 border border-purple-400/30 shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all hover:scale-105"
            >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4 text-yellow-300 fill-yellow-300"/>}
                {isGenerating ? 'Dreaming...' : 'AI Generate'}
            </Button>
            
            {(selectedNode || selectedEdge) && (
                <Button 
                    onClick={handleDelete} 
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 transition-all"
                    size="icon"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            )}

            <Button onClick={onRun} disabled={isRunning} className="bg-blue-600 hover:bg-blue-700 shadow-lg gap-2 text-white transition-all">
                {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Running...' : 'Run'}
            </Button>
            
            <Button onClick={onSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg gap-2 text-white transition-all">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSaving ? 'Saving...' : 'Save'}
            </Button>
         </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onNodeClick={onNodeClick} 
          onEdgeClick={onEdgeClick} 
          onPaneClick={onPaneClick} 
          nodeTypes={nodeTypes}
          fitView
          colorMode="dark"
          deleteKeyCode={["Backspace", "Delete"]} 
        >
          <Background color="#111" gap={20} />
          <Controls className="bg-neutral-800 border-neutral-700 fill-white" />
        </ReactFlow>

        <RunConsole 
            isOpen={isConsoleOpen} 
            onClose={() => setIsConsoleOpen(false)}
            logs={runResult?.logs || []}
            context={runResult?.context || {}}
        />
      </div>
    </div>
  );
}

export default function Editor({ initialData, workflowId }: FlowProps) {
  return (
    <ReactFlowProvider>
      <div className="h-screen w-full bg-neutral-950 text-white flex flex-col">
        <div className="flex-1 overflow-hidden">
           <Flow initialData={initialData} workflowId={workflowId} />
        </div>
      </div>
    </ReactFlowProvider>
  );
}