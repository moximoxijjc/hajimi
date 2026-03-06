import type { ResumeData } from "@/types/resume";
import type { DensityResult } from "./densityAnalyzer";
import type { LayoutParams } from "./layoutCalculator";
import { analyzeDensity } from "./densityAnalyzer";

const OPTIMAL_BASE_FONT_SIZE = 16;
const OPTIMAL_PAGE_PADDING = 32;
const OPTIMAL_PARAGRAPH_SPACING = 12;
const OPTIMAL_LINE_HEIGHT = 1.5;
const OPTIMAL_SECTION_SPACING = 10;
const OPTIMAL_HEADER_SIZE = 18;
const OPTIMAL_SUBHEADER_SIZE = 16;

const FONT_SIZE_RANGE = { min: 12, max: 20 };
const PADDING_RANGE = { min: 20, max: 50 };
const SPACING_RANGE = { min: 4, max: 20 };
const LINE_HEIGHT_RANGE = { min: 1.2, max: 1.8 };

function calculateParamScore(value: number, optimal: number, range: { min: number; max: number }): number {
  if (value < range.min || value > range.max) {
    return 50;
  }

  const distance = Math.abs(value - optimal);
  const maxDistance = Math.max(optimal - range.min, range.max - optimal);

  return Math.max(0, 100 - (distance / maxDistance) * 50);
}

function calculateDensityBalanceScore(densityResults: DensityResult[]): number {
  const activeSections = densityResults.filter((r) => r.charCount > 0);
  if (activeSections.length <= 1) return 100;

  const densities = activeSections.map((r) => r.density);
  const avgDensity = densities.reduce((a, b) => a + b, 0) / densities.length;

  const variance = densities.reduce((sum, d) => sum + Math.pow(d - avgDensity, 2), 0) / densities.length;
  const stdDev = Math.sqrt(variance);

  const maxStdDev = 50;
  const balanceScore = Math.max(0, 100 - (stdDev / maxStdDev) * 100);

  return balanceScore;
}

function calculateContentCompletenessScore(resumeData: ResumeData): number {
  let score = 0;
  let maxScore = 0;

  const basic = resumeData.basic;
  maxScore += 7;
  if (basic.name) score++;
  if (basic.title) score++;
  if (basic.email) score++;
  if (basic.phone) score++;
  if (basic.location) score++;
  if (basic.birthDate) score++;
  if (basic.employementStatus) score++;

  maxScore += 1;
  if (resumeData.education && resumeData.education.length > 0) score++;

  maxScore += 1;
  if (resumeData.experience && resumeData.experience.length > 0) score++;

  maxScore += 1;
  if (resumeData.projects && resumeData.projects.length > 0) score++;

  maxScore += 1;
  if (resumeData.skillContent && resumeData.skillContent.trim().length > 0) score++;

  return Math.round((score / maxScore) * 100);
}

function calculateReadabilityScore(layoutParams: LayoutParams): number {
  const fontSizeScore = calculateParamScore(
    layoutParams.baseFontSize,
    OPTIMAL_BASE_FONT_SIZE,
    FONT_SIZE_RANGE
  );

  const lineHeightScore = calculateParamScore(
    layoutParams.lineHeight,
    OPTIMAL_LINE_HEIGHT,
    LINE_HEIGHT_RANGE
  );

  const paragraphScore = calculateParamScore(
    layoutParams.paragraphSpacing,
    OPTIMAL_PARAGRAPH_SPACING,
    SPACING_RANGE
  );

  const sectionScore = calculateParamScore(
    layoutParams.sectionSpacing,
    OPTIMAL_SECTION_SPACING,
    SPACING_RANGE
  );

  return (fontSizeScore + lineHeightScore + paragraphScore + sectionScore) / 4;
}

function calculateLayoutBalanceScore(layoutParams: LayoutParams): number {
  const headerRatio = layoutParams.headerSize / layoutParams.baseFontSize;
  const subheaderRatio = layoutParams.subheaderSize / layoutParams.baseFontSize;

  const optimalHeaderRatio = OPTIMAL_HEADER_SIZE / OPTIMAL_BASE_FONT_SIZE;
  const optimalSubheaderRatio = OPTIMAL_SUBHEADER_SIZE / OPTIMAL_BASE_FONT_SIZE;

  const headerScore = Math.max(0, 100 - Math.abs(headerRatio - optimalHeaderRatio) * 50);
  const subheaderScore = Math.max(0, 100 - Math.abs(subheaderRatio - optimalSubheaderRatio) * 50);

  const paddingScore = calculateParamScore(
    layoutParams.pagePadding,
    OPTIMAL_PAGE_PADDING,
    PADDING_RANGE
  );

  return (headerScore + subheaderScore + paddingScore) / 3;
}

export function calculateBeautifyScore(
  resumeData: ResumeData,
  layoutParams: LayoutParams
): number {
  const densityResults = analyzeDensity(resumeData);

  const densityBalanceScore = calculateDensityBalanceScore(densityResults);
  const completenessScore = calculateContentCompletenessScore(resumeData);
  const readabilityScore = calculateReadabilityScore(layoutParams);
  const layoutBalanceScore = calculateLayoutBalanceScore(layoutParams);

  const weights = {
    densityBalance: 0.2,
    completeness: 0.2,
    readability: 0.35,
    layoutBalance: 0.25,
  };

  const totalScore =
    densityBalanceScore * weights.densityBalance +
    completenessScore * weights.completeness +
    readabilityScore * weights.readability +
    layoutBalanceScore * weights.layoutBalance;

  return Math.round(totalScore);
}
