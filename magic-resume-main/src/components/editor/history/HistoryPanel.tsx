"use client";

import { motion } from "framer-motion";
import { Undo2, Redo2, Clock, Sparkles, Bot, User, Trash2 } from "lucide-react";
import { useResumeStore } from "@/store/useResumeStore";
import { HistoryEntry, HistoryEntryType } from "@/types/resume";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface HistoryPanelProps {
  className?: string;
}

const typeIcons: Record<HistoryEntryType, React.ElementType> = {
  "auto-beautify": Sparkles,
  "ai-layout": Bot,
  manual: User,
};

const typeLabels: Record<HistoryEntryType, string> = {
  "auto-beautify": "自动美化",
  "ai-layout": "AI布局",
  manual: "手动修改",
};

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;

  return date.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryPanel({ className }: HistoryPanelProps) {
  const { activeResume, historyIndex, undo, redo, restoreToHistory } = useResumeStore();

  const history = activeResume?.history || [];
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleClearHistory = () => {
    if (!activeResume) return;

    const { updateResume, activeResumeId } = useResumeStore.getState();
    if (activeResumeId) {
      updateResume(activeResumeId, {
        history: [],
      });
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">历史记录</span>
        </div>
        <div className="flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={!canUndo}
                  onClick={undo}
                >
                  <Undo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>撤销 (Ctrl+Z)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={!canRedo}
                  onClick={redo}
                >
                  <Redo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>重做 (Ctrl+Y)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Clock className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">暂无历史记录</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {history.map((entry, index) => {
              const Icon = typeIcons[entry.type];
              const isCurrent = index === historyIndex;
              const isPast = index < historyIndex;

              return (
                <motion.button
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-colors",
                    "hover:bg-accent/50",
                    isCurrent && "bg-primary/10 border border-primary/20",
                    isPast && "opacity-60"
                  )}
                  onClick={() => restoreToHistory(entry.id)}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                        entry.type === "auto-beautify" && "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
                        entry.type === "ai-layout" && "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
                        entry.type === "manual" && "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {typeLabels[entry.type]}
                        </span>
                        <span className="text-xs text-muted-foreground/60">
                          {formatTimestamp(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm truncate mt-0.5">
                        {entry.description}
                      </p>
                    </div>
                    {isCurrent && (
                      <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-2" />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="p-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-muted-foreground hover:text-destructive hover:border-destructive/50"
            onClick={handleClearHistory}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            清空历史记录
          </Button>
        </div>
      )}
    </div>
  );
}

export default HistoryPanel;
