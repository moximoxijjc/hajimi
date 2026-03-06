export type AIModelType = "doubao" | "deepseek" | "openai" | "gemini" | "nvidia";

export interface AIValidationContext {
  doubaoApiKey?: string;
  doubaoModelId?: string;
  deepseekApiKey?: string;
  deepseekModelId?: string;
  openaiApiKey?: string;
  openaiModelId?: string;
  openaiApiEndpoint?: string;
  geminiApiKey?: string;
  geminiModelId?: string;
  nvidiaApiKey?: string;
  nvidiaModelId?: string;
}

export interface AIModelConfig {
  url: (endpoint?: string) => string;
  requiresModelId: boolean;
  defaultModel?: string;
  headers: (apiKey: string) => Record<string, string>;
  validate: (context: AIValidationContext) => boolean;
}

export const NVIDIA_MODELS = [
  { id: "meta/llama-3.3-70b-instruct", name: "Llama 3.3 70B Instruct", description: "Meta 最新的 70B 参数模型，性能卓越" },
  { id: "meta/llama-3.1-405b-instruct", name: "Llama 3.1 405B Instruct", description: "Meta 最大的开源模型，能力最强" },
  { id: "nvidia/llama-3.1-nemotron-70b-instruct", name: "Nemotron 70B Instruct", description: "NVIDIA 自研模型，针对对话优化" },
  { id: "mistralai/mistral-large-2-instruct", name: "Mistral Large 2 Instruct", description: "Mistral 旗舰模型，多语言支持" },
  { id: "deepseek-ai/deepseek-v3", name: "DeepSeek V3", description: "DeepSeek 最新版本，推理能力强" },
  { id: "google/gemma-2-27b-it", name: "Gemma 2 27B IT", description: "Google 开源模型，轻量高效" },
  { id: "microsoft/phi-3-medium-128k-instruct", name: "Phi-3 Medium 128K", description: "微软小模型，长上下文支持" },
] as const;

export const NVIDIA_API_KEY = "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";

export const AI_MODEL_CONFIGS: Record<AIModelType, AIModelConfig> = {
  doubao: {
    url: () => "https://ark.cn-beijing.volces.com/api/v3/chat/completions",
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!(context.doubaoApiKey && context.doubaoModelId),
  },
  deepseek: {
    url: () => "https://api.deepseek.com/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "deepseek-chat",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.deepseekApiKey,
  },
  openai: {
    url: (endpoint?: string) => `${endpoint}/chat/completions`,
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!(context.openaiApiKey && context.openaiModelId && context.openaiApiEndpoint),
  },
  gemini: {
    url: () => "https://generativelanguage.googleapis.com/v1beta",
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    }),
    validate: (context: AIValidationContext) => !!(context.geminiApiKey && context.geminiModelId),
  },
  nvidia: {
    url: () => "https://integrate.api.nvidia.com/v1/chat/completions",
    requiresModelId: true,
    defaultModel: "meta/llama-3.3-70b-instruct",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!(context.nvidiaApiKey && context.nvidiaModelId),
  },
};
