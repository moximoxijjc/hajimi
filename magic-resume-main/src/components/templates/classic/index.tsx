import React from "react";
import { ResumeData } from "@/types/resume";
import { ResumeTemplate } from "@/types/template";
import BaseInfo from "./sections/BaseInfo";
import ExperienceSection from "./sections/ExperienceSection";
import EducationSection from "./sections/EducationSection";
import ProjectSection from "./sections/ProjectSection";
import SkillSection from "./sections/SkillSection";
import CustomSection from "./sections/CustomSection";
import ExamScoreTable from "./sections/ExamScoreTable";

interface ClassicTemplateProps {
    data: ResumeData;
    template: ResumeTemplate;
}

const ClassicTemplate: React.FC<ClassicTemplateProps> = ({ data, template }) => {
    const { colorScheme } = template;
    const enabledSections = data.menuSections.filter((s) => s.enabled).sort((a, b) => a.order - b.order);

    const renderSection = (sectionId: string) => {
        switch (sectionId) {
            case "basic":
                return <BaseInfo basic={data.basic} globalSettings={data.globalSettings} template={template} />;
            case "experience":
                return <ExperienceSection experiences={data.experience} globalSettings={data.globalSettings} />;
            case "education":
                return <EducationSection education={data.education} globalSettings={data.globalSettings} />;
            case "skills":
                return <SkillSection skill={data.skillContent} globalSettings={data.globalSettings} />;
            case "competition":
                return <SkillSection skill={data.competitionContent || ""} globalSettings={data.globalSettings} />;
            case "research":
                return <SkillSection skill={data.researchContent || ""} globalSettings={data.globalSettings} />;
            case "academic":
                return <SkillSection skill={data.academicContent || ""} globalSettings={data.globalSettings} />;
            case "researchCompetition":
                return <SkillSection skill={data.researchCompetitionContent || ""} globalSettings={data.globalSettings} />;
            case "campusExperience":
                return <SkillSection skill={data.campusExperienceContent || ""} globalSettings={data.globalSettings} />;
            case "examScore":
                return <ExamScoreTable customData={data.customData} globalSettings={data.globalSettings} />;
            case "projects":
                return <ProjectSection projects={data.projects} globalSettings={data.globalSettings} />;
            default:
                if (sectionId in data.customData) {
                    const sectionTitle = data.menuSections.find((s) => s.id === sectionId)?.title || sectionId;
                    return <CustomSection title={sectionTitle} sectionId={sectionId} items={data.customData[sectionId]} globalSettings={data.globalSettings} />;
                }
                return null;
        }
    };

    return (
        <div className="flex flex-col w-full min-h-screen" style={{ backgroundColor: colorScheme.background, color: colorScheme.text }}>
            {enabledSections.map((section) => (
                <div key={section.id}>
                    {renderSection(section.id)}
                </div>
            ))}
        </div>
    );
};

export default ClassicTemplate;
