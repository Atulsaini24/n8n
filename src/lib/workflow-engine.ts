type Node = { id: string; type: string; data: any };
type Edge = { source: string; target: string };

export async function runWorkflow(nodes: Node[], edges: Edge[]) {
  // 1. Find the start node (Trigger)
  const startNode = nodes.find((n) => n.data.type === 'trigger');
  if (!startNode) throw new Error("No trigger found!");

  const queue = [startNode];
  const executed = new Set();
  const context = {}; // Store data passed between nodes

  while (queue.length > 0) {
    const currentNode = queue.shift();
    if (!currentNode || executed.has(currentNode.id)) continue;

    // 2. Execute the current node
    console.log(`Running node: ${currentNode.data.label}`);
    
    // EXECUTION LOGIC SWITCH
    try {
      if (currentNode.data.type === 'ai') {
        // await callOpenAI(context)
      } else if (currentNode.data.type === 'slack') {
        // await sendSlackMessage(context)
      }
      
      // Mark as done
      executed.add(currentNode.id);

      // 3. Find next nodes
      const nextEdges = edges.filter((edge) => edge.source === currentNode.id);
      const nextNodes = nextEdges.map((edge) => 
        nodes.find((n) => n.id === edge.target)
      ).filter(Boolean) as Node[];

      queue.push(...nextNodes);

    } catch (error) {
      console.error(`Node ${currentNode.id} failed:`, error);
      break; // Stop workflow on error
    }
  }
}