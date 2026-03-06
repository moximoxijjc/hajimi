"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Loader2, Send, Sparkles, User, Bot, Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "@/i18n/compat/client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { cn } from "@/lib/utils";
import { createBackupFile } from "@/utils/fileSystem";
import ResumeTemplateComponent from "@/components/templates";
import { DEFAULT_TEMPLATES } from "@/config";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AILayoutChatProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AILayoutChat({
  open,
  onOpenChange
}: AILayoutChatProps) {
  const t = useTranslations("aiLayoutChat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<{
    globalSettings?: Record<string, unknown>;
    menuSections?: unknown[];
    basic?: { layout?: "left" | "center" | "right" };
    description?: string;
  } | null>(null);

  const {
    selectedModel,
    doubaoApiKey,
    doubaoModelId,
    deepseekApiKey,
    deepseekModelId,
    openaiApiKey,
    openaiModelId,
    openaiApiEndpoint,
    geminiApiKey,
    geminiModelId,
    nvidiaApiKey,
    nvidiaModelId,
    isConfigured
  } = useAIConfigStore();

  const { activeResume, updateResume } = useResumeStore();

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (open) {
      setMessages([]);
      setInputValue("");
      setPendingChanges(null);
    }
  }, [open]);

  const previewResume = useMemo(() => {
    if (!activeResume || !pendingChanges) return null;
    
    return {
      ...activeResume,
      globalSettings: {
        ...activeResume.globalSettings,
        ...(pendingChanges.globalSettings && Object.keys(pendingChanges.globalSettings).length > 0 
          ? pendingChanges.globalSettings 
          : {})
      },
      menuSections: (pendingChanges.menuSections && pendingChanges.menuSections.length > 0) 
        ? pendingChanges.menuSections 
        : activeResume.menuSections,
      basic: pendingChanges.basic ? {
        ...activeResume.basic,
        layout: pendingChanges.basic.layout || activeResume.basic?.layout
      } : activeResume.basic
    };
  }, [activeResume, pendingChanges]);

  const previewTemplate = useMemo(() => {
    if (!previewResume) return null;
    return DEFAULT_TEMPLATES.find(t => t.id === previewResume.templateId) || DEFAULT_TEMPLATES[0];
  }, [previewResume]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    if (!isConfigured()) {
      toast.error(t("error.configRequired"));
      return;
    }

    if (!activeResume) {
      toast.error(t("error.noResume"));
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    abortControllerRef.current = new AbortController();

    try {
      const config = AI_MODEL_CONFIGS[selectedModel];
      const apiKey =
        selectedModel === "doubao"
          ? doubaoApiKey
          : selectedModel === "openai"
            ? openaiApiKey
            : selectedModel === "gemini"
              ? geminiApiKey
              : selectedModel === "nvidia"
                ? nvidiaApiKey
                : deepseekApiKey;
      const modelId =
        selectedModel === "doubao"
          ? doubaoModelId
          : selectedModel === "openai"
            ? openaiModelId
            : selectedModel === "gemini"
              ? geminiModelId
              : selectedModel === "nvidia"
                ? nvidiaModelId
                : deepseekModelId;

      const response = await fetch("/api/layout-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userMessage: userMessage.content,
          currentSettings: {
            globalSettings: activeResume.globalSettings,
            menuSections: activeResume.menuSections,
            basic: { layout: activeResume.basic?.layout }
          },
          apiKey,
          apiEndpoint: selectedModel === "openai" ? openaiApiEndpoint : undefined,
          model: config.requiresModelId ? modelId : config.defaultModel,
          modelType: selectedModel
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `请求失败 (${response.status})`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || "请求失败");
      }

      const assistantContent = data.rawContent || "";
      const parsedResult = data.result;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: parsedResult?.description || assistantContent,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (parsedResult && (parsedResult.globalSettings || parsedResult.menuSections || parsedResult.basic)) {
        setPendingChanges({
          globalSettings: parsedResult.globalSettings,
          menuSections: parsedResult.menuSections,
          basic: parsedResult.basic,
          description: parsedResult.description
        });
      }

    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.log("Request aborted");
        return;
      }
      console.error("Layout chat error:", error);
      toast.error(t("error.requestFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    if (!activeResume || !pendingChanges) return;

    try {
      const backupFileName = await createBackupFile(activeResume);
      toast.success(t("success.backupCreated", { fileName: backupFileName }));

      // 只有当 menuSections 有实际内容时才更新
      if (pendingChanges.menuSections && pendingChanges.menuSections.length > 0) {
        updateResume(activeResume.id, {
          menuSections: pendingChanges.menuSections
        });
      }

      // 只有当 globalSettings 有实际内容时才更新
      if (pendingChanges.globalSettings && Object.keys(pendingChanges.globalSettings).length > 0) {
        updateResume(activeResume.id, {
          globalSettings: {
            ...activeResume.globalSettings,
            ...pendingChanges.globalSettings
          }
        });
      }

      // 只有当 basic.layout 有值时才更新
      if (pendingChanges.basic?.layout) {
        updateResume(activeResume.id, {
          basic: {
            ...activeResume.basic,
            layout: pendingChanges.basic.layout
          }
        });
      }

      toast.success(t("success.applied"));
      onOpenChange(false);
    } catch (error) {
      console.error("Apply error:", error);
      toast.error(t("error.applyFailed"));
    }
  };

  const handleClose = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={cn(
          "sm:max-w-[1000px] w-[95vw]",
          "bg-white dark:bg-neutral-900",
          "border-neutral-200 dark:border-neutral-800",
          "rounded-2xl shadow-2xl dark:shadow-none",
          "flex flex-col",
          "max-h-[90vh]"
        )}
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="pb-2 flex-shrink-0">
          <DialogTitle
            className={cn(
              "flex items-center gap-2 text-xl",
              "text-neutral-800 dark:text-neutral-100"
            )}
          >
            <Sparkles
              className={cn(
                "h-5 w-5 text-primary animate-pulse",
                "dark:text-primary-400"
              )}
            />
            {t("title")}
          </DialogTitle>
          <DialogDescription
            className={cn(
              "text-sm",
              "text-neutral-600 dark:text-neutral-400"
            )}
          >
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0 overflow-hidden">
          <div className="flex flex-col min-h-0">
            <div
              className={cn(
                "flex-1 rounded-xl border overflow-y-auto",
                "bg-neutral-50 dark:bg-neutral-800/50",
                "border-neutral-200 dark:border-neutral-800",
                "p-4 min-h-[200px]"
              )}
            >
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-neutral-400 dark:text-neutral-500">
                  <p className="text-sm">{t("placeholder.empty")}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex gap-3",
                        message.role === "user" ? "flex-row-reverse" : ""
                      )}
                    >
                      <div
                        className={cn(
                          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                          message.role === "user"
                            ? "bg-primary text-white"
                            : "bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300"
                        )}
                      >
                        {message.role === "user" ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={cn(
                          "flex-1 max-w-[80%] rounded-lg p-3",
                          message.role === "user"
                            ? "bg-primary/10 dark:bg-primary/20"
                            : "bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"
                        )}
                      >
                        <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                          {message.content || "..."}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="mt-3 flex gap-2 flex-shrink-0">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t("placeholder.input")}
                className={cn(
                  "flex-1 resize-none",
                  "bg-neutral-50 dark:bg-neutral-800/50",
                  "border-neutral-200 dark:border-neutral-700",
                  "focus:border-primary focus:ring-primary/20"
                )}
                rows={2}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className={cn(
                  "self-end h-[52px] px-4",
                  "bg-gradient-to-r from-[#9333EA] to-[#EC4899]",
                  "hover:opacity-90 text-white border-none"
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="flex flex-col min-h-0">
            <div className="flex items-center gap-2 px-1 mb-2 flex-shrink-0">
              <div
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  pendingChanges ? "bg-primary animate-pulse" : "bg-neutral-400"
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  pendingChanges
                    ? "text-primary dark:text-primary-400"
                    : "text-neutral-500 dark:text-neutral-400"
                )}
              >
                {t("preview.title")}
              </span>
            </div>
            <div
              className={cn(
                "flex-1 rounded-xl border overflow-hidden min-h-[300px]",
                pendingChanges
                  ? "bg-white dark:bg-neutral-800 border-primary/20 dark:border-primary/30"
                  : "bg-neutral-50 dark:bg-neutral-800/50 border-neutral-200 dark:border-neutral-800"
              )}
            >
              {previewResume && previewTemplate ? (
                <div className="h-full overflow-y-auto p-2 bg-white">
                  <div 
                    className="transform scale-[0.4] origin-top-left" 
                    style={{ width: "250%", minWidth: "794px" }}
                  >
                    <ResumeTemplateComponent data={previewResume} template={previewTemplate} />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-neutral-400 dark:text-neutral-500">
                  <p className="text-sm">{t("preview.empty")}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex-shrink-0">
          <Button
            variant="outline"
            onClick={() => {
              setMessages([]);
              setPendingChanges(null);
            }}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            {t("button.reset")}
          </Button>
          <Button
            onClick={handleApply}
            disabled={!pendingChanges || isLoading}
            className={cn(
              "gap-2",
              "bg-primary hover:bg-primary/90 text-white"
            )}
          >
            <Check className="h-4 w-4" />
            {t("button.apply")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
