import Editor from '@/components/workflow/Editor';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Server Component fetching data
export default async function EditorPage({ params }: { params: { workflowId: string } }) {
  const { workflowId } = await params;
  
  // Fetch existing workflow if editing
  const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId }
  });

  return (
    <Editor 
        initialData={workflow ? JSON.parse(workflow.definition) : null} 
        workflowId={workflowId} 
    />
  );
}