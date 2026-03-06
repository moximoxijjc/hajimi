import { createFileRoute } from "@tanstack/react-router";
import { AIModelType, AI_MODEL_CONFIGS } from "@/config/ai";
import { formatGeminiErrorMessage, getGeminiModelInstance } from "@/lib/server/gemini";
import { readFileSync } from "fs";
import { join } from "path";

const getLayoutGuide = () => {
  try {
    const guidePath = join(process.cwd(), "src/lib/beautify/layout-guide.md");
    return readFileSync(guidePath, "utf-8");
  } catch {
    return "";
  }
};

const LAYOUT_SYSTEM_PROMPT = `你是一个专业的简历排版助手。在修改简历配置之前，请仔细阅读以下配置指南：

<layout-guide>
{{LAYOUT_GUIDE}}
</layout-guide>

## 重要提示：头像布局的反向映射关系

**请务必注意：basic.layout 参数的值与头像实际位置是相反的！**

- 当用户说"头像移到左边"或"头像放在左边"时，必须设置 \`basic.layout = "right"\`
- 当用户说"头像移到右边"或"头像放在右边"时，必须设置 \`basic.layout = "left"\`
- 当用户说"头像居中"或"头像居中显示"时，必须设置 \`basic.layout = "center"\`

**示例：**
- 用户输入："头像移到左边" → 返回 \`{"basic": {"layout": "right"}, "description": "头像移到左边"}\`
- 用户输入："头像移到右边" → 返回 \`{"basic": {"layout": "left"}, "description": "头像移到右边"}\`
- 用户输入："头像居中" → 返回 \`{"basic": {"layout": "center"}, "description": "头像居中显示"}\`

请根据用户的排版需求，返回正确的 JSON 配置。`;

export const Route = createFileRoute("/api/layout-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { apiKey, model, modelType, apiEndpoint, userMessage, currentSettings } = body as {
            apiKey: string;
            model: string;
            modelType: AIModelType;
            apiEndpoint?: string;
            userMessage: string;
            currentSettings: {
              globalSettings: Record<string, unknown>;
              menuSections: unknown[];
              basic?: { layout?: string };
            };
          };

          if (!apiKey) {
            return Response.json(
              { success: false, error: "API Key 未配置" },
              { status: 400 }
            );
          }

          if (!userMessage) {
            return Response.json(
              { success: false, error: "请输入您的排版需求" },
              { status: 400 }
            );
          }

          const modelConfig = AI_MODEL_CONFIGS[modelType];
          if (!modelConfig) {
            return Response.json(
              { success: false, error: "无效的模型类型" },
              { status: 400 }
            );
          }

          const layoutGuide = getLayoutGuide();
          const systemPrompt = LAYOUT_SYSTEM_PROMPT.replace("{{LAYOUT_GUIDE}}", layoutGuide);
          
          const userContent = `当前简历配置：
\`\`\`json
${JSON.stringify(currentSettings, null, 2)}
\`\`\`

用户的排版需求：${userMessage}

请根据配置指南返回正确的 JSON 配置修改。`;

          if (modelType === "gemini") {
            const geminiModel = model || "gemini-flash-latest";
            const modelInstance = getGeminiModelInstance({
              apiKey,
              model: geminiModel,
              systemInstruction: systemPrompt,
              generationConfig: {
                temperature: 0.3,
                responseMimeType: "application/json",
              },
            });

            const result = await modelInstance.generateContent(userContent);
            const content = result.response.text() || "";

            let parsedResult = null;
            try {
              const jsonMatch = content.match(/\{[\s\S]*\}/);
              if (jsonMatch) {
                parsedResult = JSON.parse(jsonMatch[0]);
              }
            } catch (e) {
              console.error("Failed to parse AI response:", e);
            }

            return Response.json({
              success: true,
              result: parsedResult,
              rawContent: content,
            });
          }

          const response = await fetch(modelConfig.url(apiEndpoint), {
            method: "POST",
            headers: modelConfig.headers(apiKey),
            body: JSON.stringify({
              model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
              response_format: {
                type: "json_object"
              },
              messages: [
                {
                  role: "system",
                  content: systemPrompt
                },
                {
                  role: "user",
                  content: userContent
                }
              ]
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error("AI API error:", response.status, errorText);
            return Response.json(
              { success: false, error: `AI 服务返回错误: ${response.status}` },
              { status: 500 }
            );
          }

          const data = await response.json();
          const content = data.choices?.[0]?.message?.content || "";

          if (!content) {
            return Response.json(
              { success: false, error: "AI 返回内容为空" },
              { status: 500 }
            );
          }

          let parsedResult = null;
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              parsedResult = JSON.parse(jsonMatch[0]);
            }
          } catch (e) {
            console.error("Failed to parse AI response:", e);
          }

          return Response.json({
            success: true,
            result: parsedResult,
            rawContent: content,
          });
        } catch (error) {
          console.error("Layout chat error:", error);
          return Response.json(
            { success: false, error: formatGeminiErrorMessage(error) },
            { status: 500 }
          );
        }
      }
    }
  }
});
