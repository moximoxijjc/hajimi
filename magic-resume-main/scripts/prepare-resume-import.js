import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceFile = path.join(__dirname, '..', '我的材料', '简历.json');
const targetFile = path.join(__dirname, 'public', 'resume-import.json');

const sourceData = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'));

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function convertSkillsToHtml(skills) {
  let html = '';
  skills.forEach(category => {
    html += `<h3>${category.name}</h3><ul>`;
    category.skills.forEach(skill => {
      html += `<li>${skill}</li>`;
    });
    html += '</ul>';
  });
  return html;
}

function convertProjects(projects) {
  return projects.map(proj => ({
    id: proj.id || generateId(),
    name: proj.name,
    role: proj.role,
    date: `${proj.startDate} - ${proj.current ? '至今' : proj.endDate}`,
    description: proj.description,
    visible: true,
    link: proj.link || ''
  }));
}

function convertEducation(education) {
  return education.map(edu => ({
    id: edu.id || generateId(),
    school: edu.school,
    major: edu.major,
    degree: edu.degree,
    startDate: edu.startDate,
    endDate: edu.endDate,
    gpa: edu.gpa || '',
    description: '',
    visible: true
  }));
}

const id = generateId();
const now = new Date().toISOString();

const targetData = {
  [id]: {
    id,
    title: sourceData.name || '贾诚的复试简历',
    createdAt: now,
    updatedAt: now,
    templateId: 'classic',
    basic: {
      name: sourceData.basic_info?.name || '',
      title: sourceData.basic_info?.title || '',
      email: sourceData.basic_info?.email || '',
      phone: sourceData.basic_info?.phone || '',
      location: sourceData.basic_info?.location || '',
      birthDate: '',
      icons: {},
      employementStatus: '',
      photo: '',
      photoConfig: {
        width: 90,
        height: 120,
        aspectRatio: '1:1',
        borderRadius: 'none',
        customBorderRadius: 0,
        visible: true
      },
      fieldOrder: [
        { id: generateId(), key: 'name', label: '姓名', visible: true },
        { id: generateId(), key: 'title', label: '职位', visible: true },
        { id: generateId(), key: 'email', label: '邮箱', visible: true },
        { id: generateId(), key: 'phone', label: '电话', visible: true },
        { id: generateId(), key: 'location', label: '地址', visible: true }
      ],
      customFields: [],
      githubKey: '',
      githubUseName: '',
      githubContributionsVisible: false,
      layout: 'left'
    },
    education: convertEducation(sourceData.education || []),
    experience: [],
    projects: convertProjects(sourceData.project_experience || []),
    customData: {
      summary: [{
        id: generateId(),
        title: '个人简介',
        subtitle: '',
        dateRange: '',
        description: sourceData.summary || '',
        visible: true
      }]
    },
    skillContent: convertSkillsToHtml(sourceData.skills || []),
    activeSection: 'basic',
    draggingProjectId: null,
    menuSections: [
      { id: generateId(), title: '基本信息', icon: 'user', enabled: true, order: 0 },
      { id: generateId(), title: '教育背景', icon: 'education', enabled: true, order: 1 },
      { id: generateId(), title: '项目经历', icon: 'project', enabled: true, order: 2 },
      { id: generateId(), title: '专业技能', icon: 'skills', enabled: true, order: 3 },
      { id: generateId(), title: '个人简介', icon: 'profile', enabled: true, order: 4 }
    ],
    globalSettings: {
      themeColor: '#000000',
      fontFamily: 'sans',
      baseFontSize: 14,
      pagePadding: 20,
      paragraphSpacing: 8,
      lineHeight: 1.6,
      sectionSpacing: 16,
      headerSize: 18,
      subheaderSize: 14,
      useIconMode: false,
      centerSubtitle: false,
      flexibleHeaderLayout: false,
      autoOnePage: false
    }
  }
};

const storageData = {
  state: {
    resumes: targetData,
    activeResumeId: id,
    activeResume: targetData[id]
  },
  version: 0
};

fs.writeFileSync(targetFile, JSON.stringify(storageData, null, 2), 'utf-8');
console.log('✅ 简历数据已生成到 public/resume-import.json');
console.log(`📝 简历ID: ${id}`);
console.log(`👤 姓名: ${targetData[id].basic.name}`);
