import type { ResumeData, Education, Experience, Project, CustomItem } from "@/types/resume";

export interface DensityResult {
  sectionId: string;
  charCount: number;
  itemCount: number;
  density: number;
}

function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function countChars(text: string): number {
  if (!text) return 0;
  return stripHtml(text).length;
}

function analyzeBasicInfo(basic: ResumeData["basic"]): { charCount: number; itemCount: number } {
  let charCount = 0;
  let itemCount = 0;

  if (basic.name) { charCount += basic.name.length; itemCount++; }
  if (basic.title) { charCount += basic.title.length; itemCount++; }
  if (basic.email) { charCount += basic.email.length; itemCount++; }
  if (basic.phone) { charCount += basic.phone.length; itemCount++; }
  if (basic.location) { charCount += basic.location.length; itemCount++; }
  if (basic.birthDate) { charCount += basic.birthDate.length; itemCount++; }
  if (basic.employementStatus) { charCount += basic.employementStatus.length; itemCount++; }

  if (basic.customFields && basic.customFields.length > 0) {
    basic.customFields.forEach((field) => {
      if (field.value) {
        charCount += field.value.length;
        itemCount++;
      }
    });
  }

  return { charCount, itemCount };
}

function analyzeEducation(education: Education[]): { charCount: number; itemCount: number } {
  let charCount = 0;
  const itemCount = education.filter((e) => e.visible !== false).length;

  education.forEach((edu) => {
    if (edu.visible !== false) {
      charCount += countChars(edu.school);
      charCount += countChars(edu.major);
      charCount += countChars(edu.degree);
      charCount += countChars(edu.gpa || "");
      charCount += countChars(edu.description || "");
    }
  });

  return { charCount, itemCount };
}

function analyzeExperience(experience: Experience[]): { charCount: number; itemCount: number } {
  let charCount = 0;
  const itemCount = experience.filter((e) => e.visible !== false).length;

  experience.forEach((exp) => {
    if (exp.visible !== false) {
      charCount += countChars(exp.company);
      charCount += countChars(exp.position);
      charCount += countChars(exp.date);
      charCount += countChars(exp.details);
    }
  });

  return { charCount, itemCount };
}

function analyzeProjects(projects: Project[]): { charCount: number; itemCount: number } {
  let charCount = 0;
  const itemCount = projects.filter((p) => p.visible !== false).length;

  projects.forEach((proj) => {
    if (proj.visible !== false) {
      charCount += countChars(proj.name);
      charCount += countChars(proj.role);
      charCount += countChars(proj.date);
      charCount += countChars(proj.description);
      charCount += countChars(proj.link || "");
    }
  });

  return { charCount, itemCount };
}

function analyzeSkills(skillContent: string): { charCount: number; itemCount: number } {
  const charCount = countChars(skillContent);
  const lines = skillContent ? skillContent.split("\n").filter((line) => line.trim().length > 0) : [];
  const itemCount = lines.length;

  return { charCount, itemCount };
}

function analyzeCustomData(customData: Record<string, CustomItem[]>): DensityResult[] {
  const results: DensityResult[] = [];

  Object.entries(customData).forEach(([sectionId, items]) => {
    let charCount = 0;
    const visibleItems = items.filter((item) => item.visible !== false);
    const itemCount = visibleItems.length;

    visibleItems.forEach((item) => {
      charCount += countChars(item.title);
      charCount += countChars(item.subtitle);
      charCount += countChars(item.dateRange);
      charCount += countChars(item.description);
    });

    results.push({
      sectionId,
      charCount,
      itemCount,
      density: 0,
    });
  });

  return results;
}

export function analyzeDensity(resumeData: ResumeData): DensityResult[] {
  const results: DensityResult[] = [];

  const basicAnalysis = analyzeBasicInfo(resumeData.basic);
  results.push({
    sectionId: "basic",
    charCount: basicAnalysis.charCount,
    itemCount: basicAnalysis.itemCount,
    density: 0,
  });

  const educationAnalysis = analyzeEducation(resumeData.education);
  results.push({
    sectionId: "education",
    charCount: educationAnalysis.charCount,
    itemCount: educationAnalysis.itemCount,
    density: 0,
  });

  const experienceAnalysis = analyzeExperience(resumeData.experience);
  results.push({
    sectionId: "experience",
    charCount: experienceAnalysis.charCount,
    itemCount: experienceAnalysis.itemCount,
    density: 0,
  });

  const projectsAnalysis = analyzeProjects(resumeData.projects);
  results.push({
    sectionId: "projects",
    charCount: projectsAnalysis.charCount,
    itemCount: projectsAnalysis.itemCount,
    density: 0,
  });

  const skillsAnalysis = analyzeSkills(resumeData.skillContent);
  results.push({
    sectionId: "skills",
    charCount: skillsAnalysis.charCount,
    itemCount: skillsAnalysis.itemCount,
    density: 0,
  });

  const customResults = analyzeCustomData(resumeData.customData);
  results.push(...customResults);

  const maxCharCount = Math.max(...results.map((r) => r.charCount), 1);
  results.forEach((result) => {
    result.density = Math.round((result.charCount / maxCharCount) * 100);
  });

  return results;
}
