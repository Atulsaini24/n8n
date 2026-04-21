import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';

const prisma = new PrismaClient();

// Initialize OpenAI
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) 
  : null;

/**
 * Helper: Replaces {{ variable }} with actual data from context.
 * Supports dot notation like {{ trigger.body.email }} or {{ node-id.output }}
 */
function replaceVariables(template: string, context: any): string {
  return template.replace(/{{(.*?)}}/g, (_, path) => {
    const keys = path.trim().split('.');
    
    // Check Trigger Data first
    if (keys[0] === 'trigger') {
        let value = context.trigger;
        for (let i = 1; i < keys.length; i++) {
            value = value ? value[keys[i]] : undefined;
        }
        return value !== undefined ? String(value) : '';
    }
    
    // Check Steps Data (Node IDs)
    // Example: {{ ai-123.output }} looks for context.steps['ai-123']['output']
    let value = context.steps;
    for (let key of keys) {
        value = value ? value[key] : undefined;
    }
    return value !== undefined ? String(value) : '';
  });
}

export async function executeWorkflow(executionId: string, workflowDefinition: any, triggerData: any = {}) {
  const { nodes, edges } = JSON.parse(workflowDefinition);
  const logs: any[] = [];
  
  const startNode = nodes.find((n: any) => n.data.type === 'trigger');
  if (!startNode) throw new Error("No trigger node found!");

  const queue = [startNode];
  const executed = new Set();
  
  // Context initialization
  let context: any = {
    trigger: { 
        date: new Date().toISOString(),
        body: triggerData.body || {},       
        headers: triggerData.headers || {}, 
        query: triggerData.query || {}      
    },
    steps: {} 
  };

  try {
    while (queue.length > 0) {
      const currentNode = queue.shift();
      if (executed.has(currentNode.id)) continue;

      console.log(`🚀 Executing Node: [${currentNode.data.type}] ${currentNode.data.label}`);
      logs.push({ nodeId: currentNode.id, status: 'RUNNING', label: currentNode.data.label });

      // --- NODE EXECUTION LOGIC ---
      switch (currentNode.data.type) {
        
        case 'trigger':
            logs.push({ 
                nodeId: currentNode.id, 
                status: 'LOG', 
                message: "Workflow started"
            });
            break;

        case 'http':
            const { url, method } = currentNode.data.config;
            if (url) {
                try {
                    // Replace variables in URL (advanced feature)
                    const finalUrl = replaceVariables(url, context);
                    const res = await fetch(finalUrl, { method: method || 'GET' });
                    const data = await res.json();
                    
                    context.steps[currentNode.id] = data;
                    logs.push({ nodeId: currentNode.id, status: 'LOG', message: `Request to ${finalUrl} success` });
                } catch (err: any) {
                    throw new Error(`HTTP Request failed: ${err.message}`);
                }
            }
            break;

        case 'ai':
            if (!openai) throw new Error("OpenAI API Key is missing");
            
            // 1. Get Prompt
            const rawPrompt = currentNode.data.config.prompt || "Hello world";
            
            // 2. Replace Variables
            const finalPrompt = replaceVariables(rawPrompt, context);
            logs.push({ nodeId: currentNode.id, status: 'LOG', message: `Prompt: "${finalPrompt}"` });

            // 3. Call AI
            const completion = await openai.chat.completions.create({
                messages: [{ role: "system", content: finalPrompt }],
                model: "gpt-4o",
            });
            const aiOutput = completion.choices[0].message.content;
            
            context.steps[currentNode.id] = { output: aiOutput };
            break;

        case 'discord':
        case 'slack': 
            const discordUrl = currentNode.data.config.url;
            
            // 1. Get Message
            const rawMessage = currentNode.data.config.message || "Hello from Nodebase!";
            
            // 2. Replace Variables
            const finalMessage = replaceVariables(rawMessage, context);

            if (!discordUrl) throw new Error("Discord Webhook URL is missing!");

            try {
                const res = await fetch(discordUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        content: finalMessage,
                        username: "Nodebase Bot" 
                    })
                });
                
                if (!res.ok) throw new Error(`Discord API Error: ${res.statusText}`);
                logs.push({ nodeId: currentNode.id, status: 'LOG', message: "Message sent to Discord" });
            } catch (error: any) {
                throw new Error(`Failed to send to Discord: ${error.message}`);
            }
            break;
            
        default:
            console.log("Unknown node type:", currentNode.data.type);
      }
      // ----------------------------

      executed.add(currentNode.id);
      logs.push({ nodeId: currentNode.id, status: 'COMPLETED' });

      // Find next nodes
      const nextEdges = edges.filter((edge: any) => edge.source === currentNode.id);
      const nextNodes = nextEdges.map((edge: any) => 
        nodes.find((n: any) => n.id === edge.target)
      );

      queue.push(...nextNodes);
    }

    await prisma.execution.update({
      where: { id: executionId },
      data: { status: 'COMPLETED', logs: JSON.stringify(logs) }
    });

    return { success: true, context, logs };

  } catch (error: any) {
    console.error("❌ Execution Failed:", error.message);
    await prisma.execution.update({
      where: { id: executionId },
      data: { 
        status: 'FAILED',
        logs: JSON.stringify([...logs, { nodeId: "SYSTEM", status: 'ERROR', message: error.message }])
      }
    });
    return { success: false, error: error.message };
  }
}