import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resumeFile = path.join(__dirname, '..', '..', '我的简历', '贾诚的复试简历.json');

console.log('🔍 开始测试简历格式...\n');

try {
  const content = fs.readFileSync(resumeFile, 'utf-8');
  const resume = JSON.parse(content);
  
  console.log('✅ JSON 解析成功\n');
  
  const errors = [];
  const warnings = [];
  
  if (!resume.id) errors.push('缺少 id 字段');
  if (!resume.title) errors.push('缺少 title 字段');
  if (!resume.createdAt) errors.push('缺少 createdAt 字段');
  if (!resume.updatedAt) errors.push('缺少 updatedAt 字段');
  
  if (!resume.basic) {
    errors.push('缺少 basic 对象');
  } else {
    if (!resume.basic.name) warnings.push('basic.name 为空');
    if (!resume.basic.fieldOrder || !Array.isArray(resume.basic.fieldOrder)) {
      errors.push('basic.fieldOrder 缺失或不是数组');
    } else {
      console.log(`📋 basic.fieldOrder: ${resume.basic.fieldOrder.length} 个字段`);
      resume.basic.fieldOrder.forEach((f, i) => {
        if (!f.id || !f.key || !f.label) {
          errors.push(`basic.fieldOrder[${i}] 缺少必要字段`);
        }
      });
    }
    if (!resume.basic.icons || typeof resume.basic.icons !== 'object') {
      errors.push('basic.icons 缺失或不是对象');
    } else {
      console.log(`🎨 basic.icons: ${Object.keys(resume.basic.icons).join(', ')}`);
    }
    if (!resume.basic.photoConfig) {
      errors.push('缺少 basic.photoConfig');
    } else {
      const pc = resume.basic.photoConfig;
      if (!pc.width || !pc.height || !pc.aspectRatio || !pc.borderRadius) {
        errors.push('basic.photoConfig 字段不完整');
      }
    }
    if (!Array.isArray(resume.basic.customFields)) {
      errors.push('basic.customFields 不是数组');
    }
  }
  
  if (!Array.isArray(resume.education)) {
    errors.push('education 不是数组');
  } else {
    console.log(`🎓 education: ${resume.education.length} 条`);
    resume.education.forEach((e, i) => {
      if (!e.id) errors.push(`education[${i}] 缺少 id`);
      if (!e.school) warnings.push(`education[${i}] school 为空`);
      if (e.visible === undefined) errors.push(`education[${i}] 缺少 visible`);
    });
  }
  
  if (!Array.isArray(resume.experience)) {
    errors.push('experience 不是数组');
  } else {
    console.log(`💼 experience: ${resume.experience.length} 条`);
  }
  
  if (!Array.isArray(resume.projects)) {
    errors.push('projects 不是数组');
  } else {
    console.log(`🚀 projects: ${resume.projects.length} 条`);
    resume.projects.forEach((p, i) => {
      if (!p.id) errors.push(`projects[${i}] 缺少 id`);
      if (!p.name) warnings.push(`projects[${i}] name 为空`);
      if (p.visible === undefined) errors.push(`projects[${i}] 缺少 visible`);
    });
  }
  
  if (typeof resume.skillContent !== 'string') {
    errors.push('skillContent 不是字符串');
  } else {
    console.log(`⚡ skillContent: ${resume.skillContent.length} 字符`);
  }
  
  if (!resume.customData || typeof resume.customData !== 'object') {
    errors.push('customData 缺失或不是对象');
  } else {
    console.log(`📦 customData: ${JSON.stringify(resume.customData)}`);
  }
  
  if (!Array.isArray(resume.menuSections)) {
    errors.push('menuSections 不是数组');
  } else {
    console.log(`📑 menuSections: ${resume.menuSections.length} 个`);
    resume.menuSections.forEach((s, i) => {
      if (!s.id || !s.title || !s.icon || s.enabled === undefined || s.order === undefined) {
        errors.push(`menuSections[${i}] 字段不完整`);
      }
    });
  }
  
  if (!resume.globalSettings || typeof resume.globalSettings !== 'object') {
    errors.push('globalSettings 缺失或不是对象');
  } else {
    const gs = resume.globalSettings;
    const requiredSettings = ['baseFontSize', 'pagePadding', 'paragraphSpacing', 'lineHeight', 'sectionSpacing', 'headerSize', 'subheaderSize', 'useIconMode', 'themeColor', 'centerSubtitle'];
    requiredSettings.forEach(key => {
      if (gs[key] === undefined) {
        errors.push(`globalSettings 缺少 ${key}`);
      }
    });
    console.log(`⚙️ globalSettings: 完整`);
  }
  
  console.log('\n' + '='.repeat(50));
  
  if (errors.length > 0) {
    console.log('\n❌ 发现以下错误:');
    errors.forEach(e => console.log(`   - ${e}`));
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️ 发现以下警告:');
    warnings.forEach(w => console.log(`   - ${w}`));
  }
  
  if (errors.length === 0) {
    console.log('\n✅ 格式验证通过！');
    console.log('\n📊 简历概览:');
    console.log(`   姓名: ${resume.basic.name}`);
    console.log(`   标题: ${resume.title}`);
    console.log(`   教育经历: ${resume.education.length} 条`);
    console.log(`   项目经历: ${resume.projects.length} 条`);
  }
  
} catch (error) {
  console.log('❌ 测试失败:', error.message);
}
