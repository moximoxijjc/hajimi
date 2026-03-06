import { useEffect, useState } from "react";
import { Check, ExternalLink, Sparkles, Loader2, Play, Image, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "@/i18n/compat/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DeepSeekLogo from "@/components/ai/icon/IconDeepseek";
import IconDoubao from "@/components/ai/icon/IconDoubao";
import IconNvidia from "@/components/ai/icon/IconNvidia";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { NVIDIA_MODELS, NVIDIA_API_KEY } from "@/config/ai";
import { cn } from "@/lib/utils";
import IconOpenAi from "@/components/ai/icon/IconOpenAi";

interface TestResult {
  success: boolean;
  response?: string;
  error?: string;
  logs: string[];
  duration?: number;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  note?: string;
}

const AISettingsPage = () => {
  const {
    doubaoApiKey,
    doubaoModelId,
    deepseekApiKey,
    openaiApiKey,
    openaiModelId,
    openaiApiEndpoint,
    geminiApiKey,
    geminiModelId,
    nvidiaApiKey,
    nvidiaModelId,
    setDoubaoApiKey,
    setDoubaoModelId,
    setDeepseekApiKey,
    setOpenaiApiKey,
    setOpenaiModelId,
    setOpenaiApiEndpoint,
    setGeminiApiKey,
    setGeminiModelId,
    setNvidiaApiKey,
    setNvidiaModelId,
    selectedModel,
    setSelectedModel,
  } = useAIConfigStore();
  const [currentModel, setCurrentModel] = useState(selectedModel);
  const [isTestingText, setIsTestingText] = useState(false);
  const [isTestingImage, setIsTestingImage] = useState(false);
  const [textTestResult, setTextTestResult] = useState<TestResult | null>(null);
  const [imageTestResult, setImageTestResult] = useState<TestResult | null>(null);
  const [showTextLogs, setShowTextLogs] = useState(true);
  const [showImageLogs, setShowImageLogs] = useState(true);

  const t = useTranslations();

  useEffect(() => {
    setCurrentModel(selectedModel);
  }, [selectedModel]);

  const handleApiKeyChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "doubao" | "deepseek" | "openai" | "gemini" | "nvidia"
  ) => {
    const newApiKey = e.target.value;
    if (type === "doubao") {
      setDoubaoApiKey(newApiKey);
    } else if (type === "deepseek") {
      setDeepseekApiKey(newApiKey);
    } else if (type === "gemini") {
      setGeminiApiKey(newApiKey);
    } else if (type === "nvidia") {
      setNvidiaApiKey(newApiKey);
    } else {
      setOpenaiApiKey(newApiKey);
    }
  };

  const handleModelIdChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "doubao" | "deepseek" | "openai" | "gemini" | "nvidia"
  ) => {
    const newModelId = e.target.value;
    if (type === "doubao") {
      setDoubaoModelId(newModelId);
    } else if (type === "openai") {
      setOpenaiModelId(newModelId);
    } else if (type === "gemini") {
      setGeminiModelId(newModelId);
    } else if (type === "nvidia") {
      setNvidiaModelId(newModelId);
    }
  };

  const handleApiEndpointChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "openai"
  ) => {
    const newApiEndpoint = e.target.value;
    if (type === "openai") {
      setOpenaiApiEndpoint(newApiEndpoint);
    }
  };

  const getApiKey = (modelId: string) => {
    switch (modelId) {
      case "doubao": return doubaoApiKey;
      case "deepseek": return deepseekApiKey;
      case "openai": return openaiApiKey;
      case "gemini": return geminiApiKey;
      case "nvidia": return nvidiaApiKey || NVIDIA_API_KEY;
      default: return "";
    }
  };

  const getModelId = (modelId: string) => {
    switch (modelId) {
      case "doubao": return doubaoModelId;
      case "openai": return openaiModelId;
      case "gemini": return geminiModelId;
      case "nvidia": return nvidiaModelId;
      default: return "";
    }
  };

  const runTest = async (testType: "text" | "image") => {
    const apiKey = getApiKey(currentModel);
    const modelId = getModelId(currentModel);

    if (testType === "text") {
      setIsTestingText(true);
      setTextTestResult(null);
    } else {
      setIsTestingImage(true);
      setImageTestResult(null);
    }

    try {
      const response = await fetch("/api/ai-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          model: modelId,
          modelType: currentModel,
          apiEndpoint: currentModel === "openai" ? openaiApiEndpoint : undefined,
          testType,
        }),
      });

      const result: TestResult = await response.json();

      if (testType === "text") {
        setTextTestResult(result);
      } else {
        setImageTestResult(result);
      }
    } catch (error) {
      const errorResult: TestResult = {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        logs: [`请求失败: ${error}`]
      };
      if (testType === "text") {
        setTextTestResult(errorResult);
      } else {
        setImageTestResult(errorResult);
      }
    } finally {
      if (testType === "text") {
        setIsTestingText(false);
      } else {
        setIsTestingImage(false);
      }
    }
  };

  const models = [
    {
      id: "nvidia",
      name: t("dashboard.settings.ai.nvidia.title"),
      description: t("dashboard.settings.ai.nvidia.description"),
      icon: IconNvidia,
      link: "https://build.nvidia.com",
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950/50",
      isConfigured: !!((nvidiaApiKey || NVIDIA_API_KEY) && nvidiaModelId),
    },
    {
      id: "deepseek",
      name: t("dashboard.settings.ai.deepseek.title"),
      description: t("dashboard.settings.ai.deepseek.description"),
      icon: DeepSeekLogo,
      link: "https://platform.deepseek.com",
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950/50",
      isConfigured: !!deepseekApiKey,
    },
    {
      id: "doubao",
      name: t("dashboard.settings.ai.doubao.title"),
      description: t("dashboard.settings.ai.doubao.description"),
      icon: IconDoubao,
      link: "https://console.volcengine.com/ark",
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/50",
      isConfigured: !!(doubaoApiKey && doubaoModelId),
    },
    {
      id: "openai",
      name: t("dashboard.settings.ai.openai.title"),
      description: t("dashboard.settings.ai.openai.description"),
      icon: IconOpenAi,
      link: "https://platform.openai.com/api-keys",
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/50",
      isConfigured: !!(openaiApiKey && openaiModelId && openaiApiEndpoint),
    },
    {
      id: "gemini",
      name: t("dashboard.settings.ai.gemini.title"),
      description: t("dashboard.settings.ai.gemini.description"),
      icon: Sparkles,
      link: "https://aistudio.google.com/app/apikey",
      color: "text-amber-500",
      bgColor: "bg-amber-50 dark:bg-amber-950/50",
      isConfigured: !!(geminiApiKey && geminiModelId),
    },
  ];

  const TestResultPanel = ({ 
    result, 
    isText,
    showLogs,
    onToggleLogs 
  }: { 
    result: TestResult | null; 
    isText: boolean;
    showLogs: boolean;
    onToggleLogs: () => void;
  }) => {
    if (!result) return null;

    return (
      <div className={cn(
        "mt-4 rounded-lg border p-4",
        result.success 
          ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800" 
          : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800"
      )}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-sm font-medium",
              result.success ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
            )}>
              {result.success ? "✓ 测试成功" : "✗ 测试失败"}
            </span>
            {result.duration && (
              <span className="text-xs text-muted-foreground">
                耗时: {result.duration}ms
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleLogs}
            className="h-6 px-2 text-xs"
          >
            {showLogs ? "收起日志" : "展开日志"}
            {showLogs ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
          </Button>
        </div>

        {result.response && (
          <div className="mb-2 p-2 bg-white/50 dark:bg-black/20 rounded text-sm">
            <span className="text-muted-foreground">响应: </span>
            <span>{result.response}</span>
          </div>
        )}

        {result.error && (
          <div className="mb-2 p-2 bg-red-100/50 dark:bg-red-900/20 rounded text-sm text-red-700 dark:text-red-400">
            <span className="font-medium">错误: </span>
            <span>{result.error}</span>
          </div>
        )}

        {result.note && (
          <div className="mb-2 p-2 bg-yellow-100/50 dark:bg-yellow-900/20 rounded text-sm text-yellow-700 dark:text-yellow-400">
            <span className="font-medium">提示: </span>
            <span>{result.note}</span>
          </div>
        )}

        {result.usage && (
          <div className="mb-2 text-xs text-muted-foreground">
            Token 使用: prompt={result.usage.prompt_tokens}, completion={result.usage.completion_tokens}
          </div>
        )}

        {showLogs && result.logs.length > 0 && (
          <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs font-mono max-h-48 overflow-auto">
            {result.logs.map((log, i) => (
              <div key={i} className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{log}</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto py-4 px-4">
      <div className="flex gap-8">
        <div className="w-64 space-y-6">
          <div className="flex flex-col space-y-1">
            {models.map((model) => {
              const Icon = model.icon;
              const isChecked = selectedModel === model.id;
              const isViewing = currentModel === model.id;
              return (
                <div
                  key={model.id}
                  onClick={() => {
                    setCurrentModel(model.id as typeof currentModel);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left border",
                    "transition-all duration-200 cursor-pointer",
                    "hover:bg-primary/10 hover:border-primary/30",
                    isViewing
                      ? "bg-primary/10 border-primary/40"
                      : "border-transparent"
                  )}
                >
                  <div
                    className={cn(
                      "shrink-0",
                      isViewing ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col items-start">
                    <span
                      className={cn(
                        "font-medium text-sm",
                        isViewing && "text-primary"
                      )}
                    >
                      {model.name}
                    </span>
                    <span className="text-xs text-muted-foreground truncate w-full">
                      {model.isConfigured
                        ? t("common.configured")
                        : t("common.notConfigured")}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Select ${model.name}`}
                    onClick={() => {
                      setSelectedModel(
                        model.id as "doubao" | "deepseek" | "openai" | "gemini" | "nvidia"
                      );
                      setCurrentModel(
                        model.id as "doubao" | "deepseek" | "openai" | "gemini" | "nvidia"
                      );
                    }}
                    className={cn(
                      "h-6 w-6 rounded-md flex items-center justify-center border transition-all",
                      "shrink-0",
                      isChecked
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-transparent border-muted-foreground/40 text-transparent hover:border-primary/40"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 max-w-2xl">
          {models.map(
            (model) =>
              model.id === currentModel && (
                <div key={model.id} className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-semibold flex items-center gap-2">
                      <div className={cn("shrink-0", model.color)}>
                        <model.icon className="h-6 w-6" />
                      </div>
                      {model.name}
                    </h2>
                    <p className="mt-2 text-muted-foreground">
                      {model.description}
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-medium">
                          {t(`dashboard.settings.ai.${model.id}.apiKey`)}
                        </Label>
                        <a
                          href={model.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                        >
                          {t("dashboard.settings.ai.getApiKey")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <Input
                        value={
                          model.id === "doubao"
                            ? doubaoApiKey
                            : model.id === "openai"
                            ? openaiApiKey
                            : model.id === "gemini"
                            ? geminiApiKey
                            : model.id === "nvidia"
                            ? nvidiaApiKey
                            : deepseekApiKey
                        }
                        onChange={(e) =>
                          handleApiKeyChange(
                            e,
                            model.id as "doubao" | "deepseek" | "openai" | "gemini" | "nvidia"
                          )
                        }
                        type="password"
                        placeholder={t(
                          `dashboard.settings.ai.${model.id}.apiKey`
                        )}
                        className={cn(
                          "h-11",
                          "bg-white dark:bg-gray-900",
                          "border-gray-200 dark:border-gray-800",
                          "focus:ring-2 focus:ring-primary/20"
                        )}
                      />
                    </div>

                    {model.id === "doubao" && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {t("dashboard.settings.ai.doubao.modelId")}
                        </Label>
                        <Input
                          value={doubaoModelId}
                          onChange={(e) => handleModelIdChange(e, "doubao")}
                          placeholder={t(
                            "dashboard.settings.ai.doubao.modelId"
                          )}
                          className={cn(
                            "h-11",
                            "bg-white dark:bg-gray-900",
                            "border-gray-200 dark:border-gray-800",
                            "focus:ring-2 focus:ring-primary/20"
                          )}
                        />
                      </div>
                    )}

                    {model.id === "openai" && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {t("dashboard.settings.ai.openai.modelId")}
                        </Label>
                        <Input
                          value={openaiModelId}
                          onChange={(e) => handleModelIdChange(e, "openai")}
                          placeholder={t(
                            "dashboard.settings.ai.openai.modelId"
                          )}
                          className={cn(
                            "h-11",
                            "bg-white dark:bg-gray-900",
                            "border-gray-200 dark:border-gray-800",
                            "focus:ring-2 focus:ring-primary/20"
                          )}
                        />
                      </div>
                    )}

                    {model.id === "gemini" && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {t("dashboard.settings.ai.gemini.modelId")}
                        </Label>
                        <Input
                          value={geminiModelId}
                          onChange={(e) => handleModelIdChange(e, "gemini")}
                          placeholder={t("dashboard.settings.ai.gemini.modelId")}
                          className={cn(
                            "h-11",
                            "bg-white dark:bg-gray-900",
                            "border-gray-200 dark:border-gray-800",
                            "focus:ring-2 focus:ring-primary/20"
                          )}
                        />
                      </div>
                    )}

                    {model.id === "nvidia" && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {t("dashboard.settings.ai.nvidia.modelId")}
                        </Label>
                        <Select
                          value={nvidiaModelId}
                          onValueChange={(value) => setNvidiaModelId(value)}
                        >
                          <SelectTrigger
                            className={cn(
                              "h-11",
                              "bg-white dark:bg-gray-900",
                              "border-gray-200 dark:border-gray-800"
                            )}
                          >
                            <SelectValue placeholder={t("dashboard.settings.ai.nvidia.selectModel")} />
                          </SelectTrigger>
                          <SelectContent>
                            {NVIDIA_MODELS.map((m) => (
                              <SelectItem key={m.id} value={m.id}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{m.name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {m.description}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {model.id === "openai" && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {t("dashboard.settings.ai.openai.apiEndpoint")}
                        </Label>
                        <Input
                          value={openaiApiEndpoint}
                          onChange={(e) => handleApiEndpointChange(e, "openai")}
                          placeholder={t(
                            "dashboard.settings.ai.openai.apiEndpoint"
                          )}
                          className={cn(
                            "h-11",
                            "bg-white dark:bg-gray-900",
                            "border-gray-200 dark:border-gray-800",
                            "focus:ring-2 focus:ring-primary/20"
                          )}
                        />
                      </div>
                    )}

                    <div className="pt-4 border-t">
                      <Label className="text-base font-medium mb-4 block">
                        {t("dashboard.settings.ai.test.title")}
                      </Label>
                      <p className="text-sm text-muted-foreground mb-4">
                        {t("dashboard.settings.ai.test.description")}
                      </p>
                      
                      <div className="flex gap-3">
                        <Button
                          onClick={() => runTest("text")}
                          disabled={isTestingText || !model.isConfigured}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          {isTestingText ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                          {t("dashboard.settings.ai.test.textButton")}
                        </Button>
                        
                        <Button
                          onClick={() => runTest("image")}
                          disabled={isTestingImage || !model.isConfigured}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          {isTestingImage ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Image className="h-4 w-4" />
                          )}
                          {t("dashboard.settings.ai.test.imageButton")}
                        </Button>
                      </div>

                      <TestResultPanel 
                        result={textTestResult} 
                        isText={true}
                        showLogs={showTextLogs}
                        onToggleLogs={() => setShowTextLogs(!showTextLogs)}
                      />
                      
                      <TestResultPanel 
                        result={imageTestResult} 
                        isText={false}
                        showLogs={showImageLogs}
                        onToggleLogs={() => setShowImageLogs(!showImageLogs)}
                      />
                    </div>
                  </div>
                </div>
              )
          )}
        </div>
      </div>
    </div>
  );
};
export const runtime = "edge";

export default AISettingsPage;
