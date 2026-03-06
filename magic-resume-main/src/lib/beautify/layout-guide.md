# 简历排版配置指南

本文档详细说明了简历的所有可配置参数，AI 助手在修改简历排版前必须仔细阅读本文档。

---

## 一、GlobalSettings 全局设置

### 1.1 字体与排版

| 参数名 | 类型 | 范围 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `baseFontSize` | number | 12-24 | 16 | 正文字体大小(px) |
| `headerSize` | number | 12-24 | 18 | 模块标题字体大小(px) |
| `subheaderSize` | number | 12-24 | 16 | 子标题字体大小(px)，用于公司名、学校名等 |
| `lineHeight` | number | 1.0-2.0 | 1.5 | 行高倍数 |
| `fontFamily` | string | - | "sans" | 字体族："sans"(无衬线)、"serif"(衬线)、"mono"(等宽) |

### 1.2 间距设置

| 参数名 | 类型 | 范围 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `pagePadding` | number | 0-100 | 32 | 页面内边距(px) |
| `sectionSpacing` | number | 1-100 | 10 | 模块之间的间距(px) |
| `paragraphSpacing` | number | 1-50 | 12 | 段落之间的间距(px) |

### 1.3 颜色设置

| 参数名 | 类型 | 说明 |
|--------|------|------|
| `themeColor` | string | 主题颜色(十六进制)，用于标题、分隔线等 |

**预设颜色推荐：**
- 黑色系: "#000000", "#1A1A1A", "#333333", "#4D4D4D"
- 蓝色: "#0047AB"
- 红色: "#8B0000"
- 橙色: "#FF4500"
- 紫色: "#4B0082"
- 绿色: "#2E8B57"

### 1.4 布局模式

| 参数名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `useIconMode` | boolean | true | true=图标模式(显示图标)，false=标签模式(显示文字标签) |
| `centerSubtitle` | boolean | true | 副标题是否居中显示。true=职位/专业显示在标题旁边，false=显示在下方 |
| `flexibleHeaderLayout` | boolean | false | 是否使用灵活头部布局，适合长标题情况 |

---

## 二、BasicInfo 基本信息布局

### 2.1 头像位置布局 (最重要)

| 参数路径 | 可选值 | 效果 |
|----------|--------|------|
| `basic.layout` | "left" | 头像在**右边**，姓名在左边 |
| `basic.layout` | "right" | 头像在**左边**，姓名在右边 |
| `basic.layout` | "center" | 居中布局，头像在姓名**上方** |

**⚠️ 重要提示：参数命名与实际效果相反！**
- 用户说"头像移到左边" → 设置 `basic.layout = "right"`
- 用户说"头像移到右边" → 设置 `basic.layout = "left"`
- 用户说"居中显示" → 设置 `basic.layout = "center"`

### 2.2 头像配置

| 参数路径 | 类型 | 说明 |
|----------|------|------|
| `basic.photoConfig.visible` | boolean | 是否显示头像 |
| `basic.photoConfig.width` | number | 头像宽度(px) |
| `basic.photoConfig.height` | number | 头像高度(px) |
| `basic.photoConfig.borderRadius` | string | 圆角样式："none"/"medium"/"full" |

### 2.3 字段显示控制

| 参数路径 | 类型 | 说明 |
|----------|------|------|
| `basic.fieldOrder` | array | 字段显示顺序和可见性 |

**字段类型：** name(姓名), title(职位), email(邮箱), phone(电话), location(地址), birthDate(生日), employementStatus(状态)

---

## 三、MenuSections 模块配置

### 3.1 模块结构

每个模块包含以下字段：
```json
{
  "id": "模块ID",
  "title": "显示标题",
  "icon": "图标",
  "enabled": true/false,
  "order": 显示顺序数字
}
```

### 3.2 标准模块

| 模块ID | 默认标题 | 说明 |
|--------|----------|------|
| "basic" | 基本信息 | 姓名头像等基础信息 |
| "skills" | 专业技能 | 技能列表 |
| "experience" | 工作经验 | 工作经历 |
| "projects" | 项目经历 | 项目经验 |
| "education" | 教育经历 | 学历背景 |

### 3.3 常见操作

**调整模块顺序：** 修改各模块的 `order` 值，数字越小越靠前

**隐藏模块：** 设置模块的 `enabled = false`

**修改模块标题：** 修改模块的 `title` 字段

---

## 四、常见需求与配置对照表

| 用户需求 | 配置修改 |
|----------|----------|
| 字体太小/大 | 修改 `globalSettings.baseFontSize` |
| 行距太窄/宽 | 修改 `globalSettings.lineHeight` |
| 模块间距太小/大 | 修改 `globalSettings.sectionSpacing` |
| 页边距太小/大 | 修改 `globalSettings.pagePadding` |
| 标题颜色 | 修改 `globalSettings.themeColor` |
| 头像移到左边 | 设置 `basic.layout = "right"` |
| 头像移到右边 | 设置 `basic.layout = "left"` |
| 头像居中 | 设置 `basic.layout = "center"` |
| 隐藏头像 | 设置 `basic.photoConfig.visible = false` |
| 使用图标模式 | 设置 `globalSettings.useIconMode = true` |
| 使用标签模式 | 设置 `globalSettings.useIconMode = false` |
| 副标题居中 | 设置 `globalSettings.centerSubtitle = true` |
| 调整模块顺序 | 修改 `menuSections` 中各模块的 `order` 值 |
| 隐藏某模块 | 设置对应模块的 `enabled = false` |
| 教育经历放最上面 | 将 education 模块的 `order` 设为最小值 |

---

## 五、返回格式要求

修改配置时，请返回以下 JSON 格式：

```json
{
  "globalSettings": {
    "baseFontSize": 14,
    "lineHeight": 1.6,
    "themeColor": "#0047AB"
  },
  "basic": {
    "layout": "right"
  },
  "menuSections": [
    { "id": "basic", "enabled": true, "order": 0 },
    { "id": "education", "enabled": true, "order": 1 },
    { "id": "experience", "enabled": true, "order": 2 },
    { "id": "projects", "enabled": true, "order": 3 },
    { "id": "skills", "enabled": true, "order": 4 }
  ],
  "description": "简要描述修改内容"
}
```

**注意：**
1. 只返回需要修改的字段，不需要修改的字段可以省略
2. `description` 字段必填，用中文简要说明修改内容
3. 确保返回的 JSON 格式正确
