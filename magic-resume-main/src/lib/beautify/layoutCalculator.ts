import type { DensityResult } from "./densityAnalyzer";

export interface LayoutParams {
  baseFontSize: number;
  pagePadding: number;
  paragraphSpacing: number;
  lineHeight: number;
  sectionSpacing: number;
  headerSize: number;
  subheaderSize: number;
}

const DEFAULT_PARAMS: LayoutParams = {
  baseFontSize: 16,
  pagePadding: 32,
  paragraphSpacing: 12,
  lineHeight: 1.5,
  sectionSpacing: 10,
  headerSize: 18,
  subheaderSize: 16,
};

const COMPACT_PARAMS: LayoutParams = {
  baseFontSize: 14,
  pagePadding: 24,
  paragraphSpacing: 8,
  lineHeight: 1.4,
  sectionSpacing: 6,
  headerSize: 16,
  subheaderSize: 14,
};

const SPACIOUS_PARAMS: LayoutParams = {
  baseFontSize: 17,
  pagePadding: 40,
  paragraphSpacing: 16,
  lineHeight: 1.6,
  sectionSpacing: 14,
  headerSize: 20,
  subheaderSize: 17,
};

function calculateTotalDensity(densityResults: DensityResult[]): number {
  const totalChars = densityResults.reduce((sum, r) => sum + r.charCount, 0);
  const totalItems = densityResults.reduce((sum, r) => sum + r.itemCount, 0);

  if (totalItems === 0) return 0;

  return Math.min(100, Math.round((totalChars / 3000) * 100));
}

function interpolateParams(base: LayoutParams, target: LayoutParams, factor: number): LayoutParams {
  const clampedFactor = Math.max(0, Math.min(1, factor));

  return {
    baseFontSize: Math.round(base.baseFontSize + (target.baseFontSize - base.baseFontSize) * clampedFactor),
    pagePadding: Math.round(base.pagePadding + (target.pagePadding - base.pagePadding) * clampedFactor),
    paragraphSpacing: Math.round(base.paragraphSpacing + (target.paragraphSpacing - base.paragraphSpacing) * clampedFactor),
    lineHeight: Math.round((base.lineHeight + (target.lineHeight - base.lineHeight) * clampedFactor) * 10) / 10,
    sectionSpacing: Math.round(base.sectionSpacing + (target.sectionSpacing - base.sectionSpacing) * clampedFactor),
    headerSize: Math.round(base.headerSize + (target.headerSize - base.headerSize) * clampedFactor),
    subheaderSize: Math.round(base.subheaderSize + (target.subheaderSize - base.subheaderSize) * clampedFactor),
  };
}

export function calculateLayoutParams(
  densityResults: DensityResult[],
  autoOnePage: boolean
): LayoutParams {
  const overallDensity = calculateTotalDensity(densityResults);

  if (autoOnePage) {
    if (overallDensity > 80) {
      return {
        ...COMPACT_PARAMS,
        baseFontSize: Math.max(12, COMPACT_PARAMS.baseFontSize - 2),
        paragraphSpacing: Math.max(4, COMPACT_PARAMS.paragraphSpacing - 2),
        sectionSpacing: Math.max(4, COMPACT_PARAMS.sectionSpacing - 2),
      };
    } else if (overallDensity > 60) {
      return COMPACT_PARAMS;
    } else if (overallDensity > 40) {
      return interpolateParams(COMPACT_PARAMS, DEFAULT_PARAMS, (60 - overallDensity) / 20);
    } else {
      return interpolateParams(DEFAULT_PARAMS, SPACIOUS_PARAMS, (40 - overallDensity) / 40);
    }
  }

  if (overallDensity > 70) {
    return interpolateParams(DEFAULT_PARAMS, COMPACT_PARAMS, (overallDensity - 70) / 30);
  } else if (overallDensity < 30) {
    return interpolateParams(DEFAULT_PARAMS, SPACIOUS_PARAMS, (30 - overallDensity) / 30);
  }

  return DEFAULT_PARAMS;
}
