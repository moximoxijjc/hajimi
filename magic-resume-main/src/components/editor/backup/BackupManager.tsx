"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, RotateCcw, Trash2, Download, Upload, Plus } from "lucide-react";
import { toast } from "sonner";
import { useResumeStore } from "@/store/useResumeStore";
import {
  getBackupList,
  deleteBackupRecord,
  restoreFromBackupFile,
  saveBackupRecord,
  createBackupFile,
} from "@/utils/fileSystem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BackupManagerProps {
  className?: string;
}

interface BackupItem {
  fileName: string;
  createdAt: string;
}

function parseBackupFileName(fileName: string): BackupItem {
  const match = fileName.match(/^(.+)_(\d{8}_\d{6})\.json$/);
  if (match) {
    const [, name, timestamp] = match;
    const year = timestamp.slice(0, 4);
    const month = timestamp.slice(4, 6);
    const day = timestamp.slice(6, 8);
    const hour = timestamp.slice(9, 11);
    const minute = timestamp.slice(11, 13);
    const second = timestamp.slice(13, 15);
    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour),
      parseInt(minute),
      parseInt(second)
    );
    return {
      fileName,
      createdAt: date.toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };
  }
  return {
    fileName,
    createdAt: new Date().toLocaleString("zh-CN"),
  };
}

export function BackupManager({ className }: BackupManagerProps) {
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { activeResume, createBackup, updateResumeFromFile } = useResumeStore();

  const loadBackups = () => {
    const backupList = getBackupList();
    const parsedBackups = backupList.map(parseBackupFileName);
    setBackups(parsedBackups);
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const handleCreateBackup = async () => {
    if (!activeResume) {
      toast.error("请先选择一份简历");
      return;
    }

    setIsLoading(true);
    try {
      const fileName = await createBackupFile(activeResume);
      saveBackupRecord(fileName);
      loadBackups();
      toast.success("备份创建成功");
    } catch (error) {
      console.error("创建备份失败:", error);
      toast.error("创建备份失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestoreFromBackup = async () => {
    setIsLoading(true);
    try {
      const backupData = await restoreFromBackupFile();
      if (backupData) {
        updateResumeFromFile(backupData);
        toast.success("恢复成功");
      }
    } catch (error) {
      console.error("恢复备份失败:", error);
      toast.error("恢复备份失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteBackup = (fileName: string) => {
    deleteBackupRecord(fileName);
    loadBackups();
    toast.success("备份记录已删除");
  };

  return (
    <Card
      className={cn(
        "border shadow-sm",
        "bg-card border-border shadow-sm",
        className
      )}
    >
      <CardHeader className="p-4 pb-0">
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <span className="text-foreground">备份管理</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="flex gap-2">
          <Button
            onClick={handleCreateBackup}
            disabled={isLoading || !activeResume}
            className="flex-1"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            创建备份
          </Button>
          <Button
            onClick={handleRestoreFromBackup}
            disabled={isLoading}
            variant="outline"
            className="flex-1"
            size="sm"
          >
            <Upload className="w-4 h-4 mr-2" />
            从文件恢复
          </Button>
        </div>

        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">
            备份列表 ({backups.length})
          </div>
          {backups.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
              暂无备份记录
            </div>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {backups.map((backup, index) => (
                <motion.div
                  key={backup.fileName}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-background hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Download className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">
                        {backup.fileName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {backup.createdAt}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      onClick={handleRestoreFromBackup}
                      title="恢复此备份"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteBackup(backup.fileName)}
                      title="删除备份"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
