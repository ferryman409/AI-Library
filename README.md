# AI 电子图书馆 / AI Electronic Library

一个基于 AI 的全栈电子图书馆系统，支持 PDF/EPUB 在线阅读、AI 智能助手、阅读成就系统和多语言界面。

A full-stack AI-powered electronic library system with online reading, AI assistant, achievement system, and multi-language support.

## 技术栈 / Tech Stack

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + Vite + Ant Design 5 + ECharts |
| 后端 | Node.js + Express + Sequelize ORM |
| 数据库 | MySQL |
| AI | DeepSeek API（聊天、释义、翻译、推荐、出题）|
| 阅读器 | react-pdf + pdfjs-dist |
| 国际化 | 自建 i18n（英/马来/中/泰米尔）|

## 功能概览 / Features

### 前台（学生/家长）
- 📚 图书浏览、搜索与分类筛选
- 📖 PDF 在线阅读（页面导航、书签、高亮、笔记）
- 🤖 AI 阅读助手：解释文本、查词定义、内容翻译、图书推荐
- 📝 阅读理解测验与评分
- 🏆 阅读成就系统（阅读数量、时长、连续天数、测验成绩）
- 💾 收藏图书
- 📊 个人阅读统计

### 后台管理
- 🏫 学校管理（CRUD + 启用/禁用）
- 👥 用户管理（多角色：超级管理员、学校管理员、学生、家长）
- 📕 图书管理（上传、分类、状态控制）
- 📈 数据仪表盘（阅读趋势、学校对比、分类阅读分布）
- 🏅 排行榜

### 多语言
- English / Bahasa Melayu / 中文 / தமிழ்

## 项目结构 / Project Structure

```
AI图书馆/
├── frontend/                # React 前端
│   ├── src/
│   │   ├── admin/           # 后台管理页面
│   │   ├── user/            # 前台用户页面
│   │   ├── shared/          # 共享组件（AI助手、图书卡片、语言切换）
│   │   ├── services/        # API 请求封装
│   │   ├── store/           # 认证上下文
│   │   └── i18n/            # 国际化
│   └── vite.config.js
├── backend/                 # Express 后端
│   └── src/
│       ├── controllers/     # 控制器
│       ├── routes/          # 路由
│       ├── models/          # Sequelize 数据模型
│       ├── middleware/       # 认证、错误处理、文件上传
│       └── services/        # AI 服务等
└── database/
    └── schema.sql           # 数据库初始化脚本
```

## 快速开始 / Quick Start

### 环境要求

- Node.js 18+
- MySQL 8.0+
- DeepSeek API Key

### 1. 数据库

```bash
mysql -u root -p < database/schema.sql
```

### 2. 后端

```bash
cd backend
cp .env.example .env        # 编辑 .env 填写数据库连接和 API Key
npm install
npm start                    # 默认运行在 http://localhost:3000
```

### 3. 前端

```bash
cd frontend
npm install
npm run dev                  # 默认运行在 http://localhost:5173
```

### 环境变量 (.env)

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ai_library
DB_USER=root
DB_PASSWORD=your_password
DEEPSEEK_API_KEY=your_api_key
JWT_SECRET=your_jwt_secret
```

### 默认账号

| 入口 | 地址 | 账号 |
|------|------|------|
| 后台管理 | `/admin/login` | admin@library.com / admin123 |
| 学校管理 | `/admin/login` | school@library.com / school123 |
| 前台图书馆 | `/` | student@library.com / student123 |

## API 概览

| 路由 | 说明 |
|------|------|
| `/api/auth` | 登录、注册、JWT 认证 |
| `/api/users` | 用户管理 |
| `/api/schools` | 学校管理 |
| `/api/books` | 图书管理 |
| `/api/reading` | 阅读会话、书签、高亮、笔记、收藏 |
| `/api/dashboard` | 仪表盘数据 |
| `/api/leaderboard` | 排行榜 |
| `/api/achievements` | 成就系统 |
| `/api/ai` | AI 聊天、释义、翻译、推荐、出题 |
| `/api/statistics` | 数据统计 |
