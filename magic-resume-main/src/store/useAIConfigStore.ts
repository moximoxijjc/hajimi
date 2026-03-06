import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AI_MODEL_CONFIGS, AIModelType, NVIDIA_API_KEY } from "@/config/ai";

interface AIConfigState {
  selectedModel: AIModelType;
  doubaoApiKey: string;
  doubaoModelId: string;
  deepseekApiKey: string;
  deepseekModelId: string;
  openaiApiKey: string;
  openaiModelId: string;
  openaiApiEndpoint: string;
  geminiApiKey: string;
  geminiModelId: string;
  nvidiaApiKey: string;
  nvidiaModelId: string;
  setSelectedModel: (model: AIModelType) => void;
  setDoubaoApiKey: (apiKey: string) => void;
  setDoubaoModelId: (modelId: string) => void;
  setDeepseekApiKey: (apiKey: string) => void;
  setDeepseekModelId: (modelId: string) => void;
  setOpenaiApiKey: (apiKey: string) => void;
  setOpenaiModelId: (modelId: string) => void;
  setOpenaiApiEndpoint: (endpoint: string) => void;
  setGeminiApiKey: (apiKey: string) => void;
  setGeminiModelId: (modelId: string) => void;
  setNvidiaApiKey: (apiKey: string) => void;
  setNvidiaModelId: (modelId: string) => void;
  isConfigured: () => boolean;
  getApiKey: () => string;
  getModelId: () => string;
}

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set, get) => ({
      selectedModel: "nvidia",
      doubaoApiKey: "",
      doubaoModelId: "",
      deepseekApiKey: "",
      deepseekModelId: "",
      openaiApiKey: "",
      openaiModelId: "",
      openaiApiEndpoint: "",
      geminiApiKey: "",
      geminiModelId: "gemini-flash-latest",
      nvidiaApiKey: NVIDIA_API_KEY,
      nvidiaModelId: "meta/llama-3.3-70b-instruct",
      setSelectedModel: (model: AIModelType) => set({ selectedModel: model }),
      setDoubaoApiKey: (apiKey: string) => set({ doubaoApiKey: apiKey }),
      setDoubaoModelId: (modelId: string) => set({ doubaoModelId: modelId }),
      setDeepseekApiKey: (apiKey: string) => set({ deepseekApiKey: apiKey }),
      setDeepseekModelId: (modelId: string) => set({ deepseekModelId: modelId }),
      setOpenaiApiKey: (apiKey: string) => set({ openaiApiKey: apiKey }),
      setOpenaiModelId: (modelId: string) => set({ openaiModelId: modelId }),
      setOpenaiApiEndpoint: (endpoint: string) => set({ openaiApiEndpoint: endpoint }),
      setGeminiApiKey: (apiKey: string) => set({ geminiApiKey: apiKey }),
      setGeminiModelId: (modelId: string) => set({ geminiModelId: modelId }),
      setNvidiaApiKey: (apiKey: string) => set({ nvidiaApiKey: apiKey }),
      setNvidiaModelId: (modelId: string) => set({ nvidiaModelId: modelId }),
      isConfigured: () => {
        const state = get();
        const config = AI_MODEL_CONFIGS[state.selectedModel];
        return config.validate(state);
      },
      getApiKey: () => {
        const state = get();
        switch (state.selectedModel) {
          case "doubao":
            return state.doubaoApiKey;
          case "deepseek":
            return state.deepseekApiKey;
          case "openai":
            return state.openaiApiKey;
          case "gemini":
            return state.geminiApiKey;
          case "nvidia":
            return state.nvidiaApiKey || NVIDIA_API_KEY;
          default:
            return "";
        }
      },
      getModelId: () => {
        const state = get();
        switch (state.selectedModel) {
          case "doubao":
            return state.doubaoModelId;
          case "deepseek":
            return state.deepseekModelId || "deepseek-chat";
          case "openai":
            return state.openaiModelId;
          case "gemini":
            return state.geminiModelId;
          case "nvidia":
            return state.nvidiaModelId || "meta/llama-3.3-70b-instruct";
          default:
            return "";
        }
      }
    }),
    {
      name: "ai-config-storage"
    }
  )
);
