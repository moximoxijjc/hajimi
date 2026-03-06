export const APP_CONFIG = {
  name: "Hajimi Resume",
  version: "2.1.0",
  
  seo: {
    baseUrl: "https://hajimi-resume.app",
    ogImage: "/web-shot.png"
  }
} as const;

export const PATHS = {
  assets: {
    fonts: "/fonts",
    images: "/images",
    templates: "/templates",
    icons: "/icons"
  },
  
  fonts: {
    alibabaRegular: "/fonts/AlibabaPuHuiTi-3-55-Regular.ttf",
    alibabaBold: "/fonts/AlibabaPuHuiTi-3-85-Bold.ttf"
  },
  
  images: {
    templateCovers: "/images/template-cover",
    logo: "/logo.svg",
    logo2x: "/logo@2x.svg",
    icon: "/icon.png",
    favicon: "/favicon.ico"
  },
  
  api: {
    proxyImage: "/api/proxy/image",
    polish: "/api/polish",
    grammar: "/api/grammar",
    beautify: "/api/beautify",
    aiTest: "/api/ai-test",
    layoutChat: "/api/layout-chat",
    resumeImport: "/api/resume-import"
  }
} as const;

export const DEFAULT_USER_SAVE_PATH = "";

export function getAssetPath(path: string): string {
  if (path.startsWith("http") || path.startsWith("//")) {
    return path;
  }
  return path.startsWith("/") ? path : `/${path}`;
}

export function getTemplateCoverPath(templateId: string): string {
  return `${PATHS.images.templateCovers}/${templateId}.png`;
}

export function getFontPath(fontName: string): string {
  const fontMap: Record<string, string> = {
    "AlibabaPuHuiTi-Regular": PATHS.fonts.alibabaRegular,
    "AlibabaPuHuiTi-Bold": PATHS.fonts.alibabaBold
  };
  return fontMap[fontName] || PATHS.fonts.alibabaRegular;
}
