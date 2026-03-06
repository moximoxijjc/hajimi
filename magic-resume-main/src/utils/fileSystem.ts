import { ResumeData } from "../types/resume";

const RESUME_DIR = "f:\\trae\\简历本地\\我的简历";
const MAX_BACKUPS = 10;

// 存储文件句柄和配置信息
const DB_NAME = "FileHandleDB";
const HANDLE_STORE = "handles";
const CONFIG_STORE = "config";
const DB_VERSION = 2;

let db: IDBDatabase | null = null;

const initDB = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve();
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve();
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(HANDLE_STORE)) {
        db.createObjectStore(HANDLE_STORE);
      }
      if (!db.objectStoreNames.contains(CONFIG_STORE)) {
        db.createObjectStore(CONFIG_STORE);
      }
    };
  });
};

export const storeFileHandle = async (
  key: string,
  handle: FileSystemHandle
): Promise<void> => {
  await initDB();
  if (!db) throw new Error("Database not initialized");

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(HANDLE_STORE, "readwrite");
    const store = transaction.objectStore(HANDLE_STORE);
    const request = store.put(handle, key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getFileHandle = async (
  key: string
): Promise<FileSystemHandle | null> => {
  await initDB();
  if (!db) throw new Error("Database not initialized");

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(HANDLE_STORE, "readonly");
    const store = transaction.objectStore(HANDLE_STORE);
    const request = store.get(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

export const storeConfig = async (key: string, value: any): Promise<void> => {
  await initDB();
  if (!db) throw new Error("Database not initialized");

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CONFIG_STORE, "readwrite");
    const store = transaction.objectStore(CONFIG_STORE);
    const request = store.put(value, key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getConfig = async (key: string): Promise<any> => {
  await initDB();
  if (!db) throw new Error("Database not initialized");

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CONFIG_STORE, "readonly");
    const store = transaction.objectStore(CONFIG_STORE);
    const request = store.get(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

export const verifyPermission = async (
  handle: FileSystemHandle,
  mode: FileSystemPermissionMode = "readwrite"
): Promise<boolean> => {
  if (!handle) {
    return false;
  }

  const options = { mode };

  // 检查当前权限
  if ((await handle.queryPermission(options)) === "granted") {
    return true;
  }

  // 请求权限
  if ((await handle.requestPermission(options)) === "granted") {
    return true;
  }

  return false;
};

export async function createBackupFile(resumeData: ResumeData): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15);
  const baseName = resumeData.title.replace(/\.json$/, "");
  const backupFileName = `${baseName}_${timestamp}.json`;

  const blob = new Blob([JSON.stringify(resumeData, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = backupFileName;
  a.click();
  URL.revokeObjectURL(url);

  return backupFileName;
}

export function getBackupList(): string[] {
  const backups = localStorage.getItem("resume-backups");
  return backups ? JSON.parse(backups) : [];
}

export function saveBackupRecord(fileName: string): void {
  const backups = getBackupList();
  backups.unshift(fileName);

  if (backups.length > MAX_BACKUPS) {
    backups.splice(MAX_BACKUPS);
  }

  localStorage.setItem("resume-backups", JSON.stringify(backups));
}

export async function restoreFromBackupFile(): Promise<ResumeData | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        resolve(data);
      } catch (error) {
        console.error("Failed to parse backup file:", error);
        resolve(null);
      }
    };

    input.click();
  });
}

export function deleteBackupRecord(fileName: string): void {
  const backups = getBackupList();
  const index = backups.indexOf(fileName);
  if (index > -1) {
    backups.splice(index, 1);
    localStorage.setItem("resume-backups", JSON.stringify(backups));
  }
}
