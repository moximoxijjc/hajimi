import { createFileRoute } from "@tanstack/react-router";
import { ResumeData } from "@/types/resume";
import { generateUUID } from "@/utils/uuid";

export const Route = createFileRoute("/api/import-resume")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const resumeData = await request.json() as ResumeData;
          
          if (!resumeData.basic || !resumeData.basic.name) {
            return Response.json({ 
              success: false, 
              error: "Invalid resume data: missing basic info" 
            }, { status: 400 });
          }

          const id = resumeData.id || generateUUID();
          const now = new Date().toISOString();
          
          const completeResume: ResumeData = {
            ...resumeData,
            id,
            createdAt: resumeData.createdAt || now,
            updatedAt: now,
            title: resumeData.title || `简历-${resumeData.basic.name}`,
          };

          return Response.json({ 
            success: true, 
            resume: completeResume,
            message: "简历数据已准备好，请在浏览器中访问页面后刷新查看"
          });
        } catch (error) {
          console.error("Import resume error:", error);
          return Response.json({ 
            success: false, 
            error: error instanceof Error ? error.message : "Unknown error" 
          }, { status: 500 });
        }
      }
    }
  }
});
