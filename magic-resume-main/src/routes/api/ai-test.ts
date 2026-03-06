import { createFileRoute } from "@tanstack/react-router";
import { AIModelType, AI_MODEL_CONFIGS, NVIDIA_API_KEY } from "@/config/ai";
import { formatGeminiErrorMessage, getGeminiModelInstance } from "@/lib/server/gemini";

export const Route = createFileRoute("/api/ai-test")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { apiKey, model, modelType, apiEndpoint, testType, imageData } = body as {
            apiKey: string;
            model: string;
            modelType: AIModelType;
            apiEndpoint?: string;
            testType: "text" | "image";
            imageData?: string;
          };

          const modelConfig = AI_MODEL_CONFIGS[modelType as AIModelType];
          if (!modelConfig) {
            throw new Error("Invalid model type");
          }

          const effectiveApiKey = apiKey || (modelType === "nvidia" ? NVIDIA_API_KEY : "");

          if (!effectiveApiKey) {
            return Response.json({
              success: false,
              error: "API Key 未配置",
              logs: []
            });
          }

          const logs: string[] = [];
          const startTime = Date.now();

          logs.push(`[${new Date().toISOString()}] 开始测试 ${modelType} 模型`);
          logs.push(`[${new Date().toISOString()}] 模型: ${model}`);
          logs.push(`[${new Date().toISOString()}] 测试类型: ${testType}`);

          if (testType === "text") {
            const testMessage = "请回复：测试成功！";
            
            logs.push(`[${new Date().toISOString()}] 发送文本测试请求...`);

            if (modelType === "gemini") {
              try {
                const geminiModel = model || "gemini-flash-latest";
                const modelInstance = getGeminiModelInstance({
                  apiKey: effectiveApiKey,
                  model: geminiModel,
                  generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 100,
                  },
                });

                const result = await modelInstance.generateContent(testMessage);
                const response = result.response.text();
                
                logs.push(`[${new Date().toISOString()}] 响应成功`);
                logs.push(`[${new Date().toISOString()}] 响应内容: ${response}`);
                logs.push(`[${new Date().toISOString()}] 耗时: ${Date.now() - startTime}ms`);

                return Response.json({
                  success: true,
                  response,
                  logs,
                  duration: Date.now() - startTime
                });
              } catch (error) {
                logs.push(`[${new Date().toISOString()}] 错误: ${formatGeminiErrorMessage(error)}`);
                return Response.json({
                  success: false,
                  error: formatGeminiErrorMessage(error),
                  logs
                });
              }
            }

            try {
              const response = await fetch(modelConfig.url(apiEndpoint), {
                method: "POST",
                headers: modelConfig.headers(effectiveApiKey),
                body: JSON.stringify({
                  model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
                  messages: [
                    {
                      role: "user",
                      content: testMessage
                    }
                  ],
                  max_tokens: 100,
                  temperature: 0.1
                })
              });

              if (!response.ok) {
                const errorText = await response.text();
                logs.push(`[${new Date().toISOString()}] HTTP 错误: ${response.status}`);
                logs.push(`[${new Date().toISOString()}] 错误详情: ${errorText}`);
                return Response.json({
                  success: false,
                  error: `HTTP ${response.status}: ${errorText}`,
                  logs
                });
              }

              const data = await response.json();
              const content = data.choices?.[0]?.message?.content || "";
              
              logs.push(`[${new Date().toISOString()}] 响应成功`);
              logs.push(`[${new Date().toISOString()}] 响应内容: ${content}`);
              logs.push(`[${new Date().toISOString()}] Token 使用: prompt=${data.usage?.prompt_tokens}, completion=${data.usage?.completion_tokens}`);
              logs.push(`[${new Date().toISOString()}] 耗时: ${Date.now() - startTime}ms`);

              return Response.json({
                success: true,
                response: content,
                logs,
                duration: Date.now() - startTime,
                usage: data.usage
              });
            } catch (error) {
              logs.push(`[${new Date().toISOString()}] 请求错误: ${error instanceof Error ? error.message : String(error)}`);
              return Response.json({
                success: false,
                error: error instanceof Error ? error.message : String(error),
                logs
              });
            }
          }

          if (testType === "image") {
            const testPrompt = "请描述这张图片的内容。";
            
            logs.push(`[${new Date().toISOString()}] 发送图片测试请求...`);

            if (!imageData) {
              logs.push(`[${new Date().toISOString()}] 使用测试图片 (1x1 红色像素)`);
            }

            const base64Image = imageData || "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

            if (modelType === "gemini") {
              try {
                const geminiModel = model || "gemini-flash-latest";
                const modelInstance = getGeminiModelInstance({
                  apiKey: effectiveApiKey,
                  model: geminiModel,
                  generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 200,
                  },
                });

                const result = await modelInstance.generateContent([
                  { text: testPrompt },
                  {
                    inlineData: {
                      mimeType: "image/png",
                      data: base64Image
                    }
                  }
                ]);
                const response = result.response.text();
                
                logs.push(`[${new Date().toISOString()}] 图片识别成功`);
                logs.push(`[${new Date().toISOString()}] 响应内容: ${response}`);
                logs.push(`[${new Date().toISOString()}] 耗时: ${Date.now() - startTime}ms`);

                return Response.json({
                  success: true,
                  response,
                  logs,
                  duration: Date.now() - startTime
                });
              } catch (error) {
                logs.push(`[${new Date().toISOString()}] 错误: ${formatGeminiErrorMessage(error)}`);
                return Response.json({
                  success: false,
                  error: formatGeminiErrorMessage(error),
                  logs
                });
              }
            }

            try {
              const response = await fetch(modelConfig.url(apiEndpoint), {
                method: "POST",
                headers: modelConfig.headers(effectiveApiKey),
                body: JSON.stringify({
                  model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
                  messages: [
                    {
                      role: "user",
                      content: [
                        { type: "text", text: testPrompt },
                        {
                          type: "image_url",
                          image_url: {
                            url: `data:image/png;base64,${base64Image}`
                          }
                        }
                      ]
                    }
                  ],
                  max_tokens: 200,
                  temperature: 0.1
                })
              });

              if (!response.ok) {
                const errorText = await response.text();
                logs.push(`[${new Date().toISOString()}] HTTP 错误: ${response.status}`);
                logs.push(`[${new Date().toISOString()}] 错误详情: ${errorText}`);
                logs.push(`[${new Date().toISOString()}] 提示: 该模型可能不支持图片输入`);
                return Response.json({
                  success: false,
                  error: `HTTP ${response.status}: ${errorText}`,
                  logs,
                  note: "该模型可能不支持图片输入，请检查模型文档"
                });
              }

              const data = await response.json();
              const content = data.choices?.[0]?.message?.content || "";
              
              logs.push(`[${new Date().toISOString()}] 图片识别成功`);
              logs.push(`[${new Date().toISOString()}] 响应内容: ${content}`);
              logs.push(`[${new Date().toISOString()}] Token 使用: prompt=${data.usage?.prompt_tokens}, completion=${data.usage?.completion_tokens}`);
              logs.push(`[${new Date().toISOString()}] 耗时: ${Date.now() - startTime}ms`);

              return Response.json({
                success: true,
                response: content,
                logs,
                duration: Date.now() - startTime,
                usage: data.usage
              });
            } catch (error) {
              logs.push(`[${new Date().toISOString()}] 请求错误: ${error instanceof Error ? error.message : String(error)}`);
              return Response.json({
                success: false,
                error: error instanceof Error ? error.message : String(error),
                logs
              });
            }
          }

          return Response.json({
            success: false,
            error: "未知的测试类型",
            logs
          });
        } catch (error) {
          console.error("AI test error:", error);
          return Response.json(
            { success: false, error: formatGeminiErrorMessage(error), logs: [`错误: ${formatGeminiErrorMessage(error)}`] },
            { status: 500 }
          );
        }
      }
    }
  }
});
