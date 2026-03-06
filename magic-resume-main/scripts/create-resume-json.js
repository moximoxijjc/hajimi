import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceFile = path.join(__dirname, '..', '..', '我的材料', '简历.json');
const targetFile = path.join(__dirname, '..', '..', '我的简历', '贾诚的复试简历.json');

const sourceData = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'));

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const now = new Date().toISOString();
const id = generateUUID();

function toListHtml(items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return `<ul class="custom-list">${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
}

const resumeData = {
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
    employementStatus: '',
    fieldOrder: [
      { id: generateUUID(), key: 'name', label: '姓名', visible: true },
      { id: generateUUID(), key: 'title', label: '职位', visible: true },
      { id: generateUUID(), key: 'email', label: '邮箱', visible: true },
      { id: generateUUID(), key: 'phone', label: '电话', visible: true },
      { id: generateUUID(), key: 'location', label: '地址', visible: true }
    ],
    icons: {
      email: 'Mail',
      phone: 'Phone',
      location: 'MapPin'
    },
    photoConfig: {
      width: 90,
      height: 120,
      aspectRatio: '1:1',
      borderRadius: 'none',
      customBorderRadius: 0,
      visible: true
    },
    customFields: [],
    photo: '',
    githubKey: '',
    githubUseName: '',
    githubContributionsVisible: false
  },
  education: (sourceData.education || []).map(edu => ({
    id: edu.id || generateUUID(),
    school: edu.school || '',
    major: edu.major || '',
    degree: edu.degree || '',
    startDate: edu.startDate || '',
    endDate: edu.endDate || '',
    gpa: edu.gpa || '',
    description: '',
    visible: true
  })),
  experience: [],
  projects: (sourceData.project_experience || []).map(proj => ({
    id: proj.id || generateUUID(),
    name: proj.name || '',
    role: proj.role || '',
    date: `${proj.startDate} - ${proj.current ? '至今' : proj.endDate}`,
    description: proj.description || '',
    visible: true,
    link: proj.link || ''
  })),
  skillContent: (() => {
    const skills = sourceData.skills || [];
    let html = '<div class="skill-content">';
    skills.forEach(cat => {
      html += `<h3>${cat.name}</h3>`;
      html += toListHtml(cat.skills);
    });
    html += '</div>';
    return html;
  })(),
  customData: {},
  activeSection: 'basic',
  draggingProjectId: null,
  menuSections: [
    { id: 'basic', title: '基本信息', icon: '👤', enabled: true, order: 0 },
    { id: 'skills', title: '专业技能', icon: '⚡', enabled: true, order: 1 },
    { id: 'projects', title: '项目经历', icon: '🚀', enabled: true, order: 2 },
    { id: 'education', title: '教育经历', icon: '🎓', enabled: true, order: 3 }
  ],
  globalSettings: {
    baseFontSize: 16,
    pagePadding: 32,
    paragraphSpacing: 12,
    lineHeight: 1.5,
    sectionSpacing: 10,
    headerSize: 18,
    subheaderSize: 16,
    useIconMode: true,
    themeColor: '#000000',
    centerSubtitle: true,
    flexibleHeaderLayout: false,
    autoOnePage: false
  }
};

fs.writeFileSync(targetFile, JSON.stringify(resumeData, null, 2), 'utf-8');

console.log('✅ 简历文件已生成');
console.log(`📁 文件路径: ${targetFile}`);
console.log(`🆔 ID: ${id}`);
console.log(`👤 姓名: ${resumeData.basic.name}`);
console.log(`📝 标题: ${resumeData.title}`);

console.log('\n📊 数据结构验证:');
console.log(`- basic.fieldOrder: ${resumeData.basic.fieldOrder.length} 个字段`);
console.log(`- basic.icons: ${Object.keys(resumeData.basic.icons).length} 个图标`);
console.log(`- education: ${resumeData.education.length} 条`);
console.log(`- projects: ${resumeData.projects.length} 条`);
console.log(`- menuSections: ${resumeData.menuSections.length} 个`);
console.log(`- customData: ${JSON.stringify(resumeData.customData)}`);
