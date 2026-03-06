import { useEffect, useState } from "react";
import { CheckCircle, Loader2 } from "lucide-react";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeData } from "@/types/resume";

const resumeDataJson = await fetch("/resume-data.json").then(r => r.json()) as ResumeData;

export default function ImportPage() {
  const [status, setStatus] = useState<"pending" | "importing" | "success" | "error">("pending");
  const [message, setMessage] = useState("");
  const { addResume, setActiveResume, resumes } = useResumeStore();

  useEffect(() => {
    const importResume = async () => {
      setStatus("importing");
      setMessage("正在导入简历...");

      try {
        const existingResume = Object.values(resumes).find(
          (r) => r.basic.name === resumeDataJson.basic.name
        );

        if (existingResume) {
          setStatus("success");
          setMessage(`简历已存在，已激活: ${existingResume.title}`);
          setActiveResume(existingResume.id);
          setTimeout(() => {
            window.location.href = "/app/dashboard";
          }, 1500);
          return;
        }

        addResume(resumeDataJson);
        setActiveResume(resumeDataJson.id);

        setStatus("success");
        setMessage(`简历导入成功: ${resumeDataJson.title}`);

        setTimeout(() => {
          window.location.href = "/app/dashboard";
        }, 1500);
      } catch (error) {
        setStatus("error");
        setMessage(`导入失败: ${error instanceof Error ? error.message : "未知错误"}`);
      }
    };

    importResume();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {status === "importing" && (
            <>
              <Loader2 className="h-16 w-16 text-primary mx-auto animate-spin mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                正在导入简历
              </h2>
              <p className="text-gray-500 dark:text-gray-400">{message}</p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                导入成功
              </h2>
              <p className="text-gray-500 dark:text-gray-400">{message}</p>
              <p className="text-sm text-gray-400 mt-2">即将跳转到仪表盘...</p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="h-16 w-16 text-red-500 mx-auto mb-4 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                ✗
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                导入失败
              </h2>
              <p className="text-red-500">{message}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
