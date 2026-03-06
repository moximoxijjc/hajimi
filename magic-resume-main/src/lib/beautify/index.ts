import type { ResumeData, GlobalSettings } from "@/types/resume";
import { analyzeDensity, DensityResult } from "./densityAnalyzer";
import { calculateLayoutParams, LayoutParams } from "./layoutCalculator";
import { calculateBeautifyScore } from "./scorer";

export { analyzeDensity } from "./densityAnalyzer";
export type { DensityResult } from "./densityAnalyzer";
export { calculateLayoutParams } from "./layoutCalculator";
export type { LayoutParams } from "./layoutCalculator";
export { calculateBeautifyScore } from "./scorer";

export function autoBeautify(resumeData: ResumeData): { settings: GlobalSettings; score: number } {
  const densityResults = analyzeDensity(resumeData);

  const autoOnePage = resumeData.globalSettings?.autoOnePage ?? false;

  const layoutParams = calculateLayoutParams(densityResults, autoOnePage);

  const settings: GlobalSettings = {
    ...resumeData.globalSettings,
    baseFontSize: layoutParams.baseFontSize,
    pagePadding: layoutParams.pagePadding,
    paragraphSpacing: layoutParams.paragraphSpacing,
    lineHeight: layoutParams.lineHeight,
    sectionSpacing: layoutParams.sectionSpacing,
    headerSize: layoutParams.headerSize,
    subheaderSize: layoutParams.subheaderSize,
    autoOnePage,
    lastBeautifyTime: new Date().toISOString(),
  };

  const score = calculateBeautifyScore(resumeData, layoutParams);

  settings.autoBeautifyScore = score;

  return { settings, score };
}
