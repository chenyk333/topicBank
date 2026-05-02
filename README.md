# topicBank

广西高校教师资格证考试刷题小程序 — 师圆教育题库

## 项目简介

本项目是一个基于 uni-app 开发的微信小程序，面向广西高校教师资格证考试，提供在线刷题、考点精析、历年真题、错题回顾等功能，帮助考生高效备考。

## 功能模块

| 模块 | 页面 | 说明 |
|------|------|------|
| 首页 | pages/index | 科目切换、考点精析、章节练习、历年真题、四套卷入口 |
| 个人中心 | pages/my | 用户信息、收藏、错题、笔记、兑换码等管理 |
| 登录 | subpkg/login | 微信授权登录 |
| 考点精析 | subpkg/keynote | 按章节查看考点 |
| 章节练习 | subpkg/practice | 按章节刷题 |
| 历年真题 | subpkg/lastyear | 历年真题练习 |
| 狂背四套卷 | subpkg/memory | 四套卷背诵练习 |
| 答题页 | subpkg/answer | 通用答题界面 |
| 我的错题 | subpkg/myerror | 错题回顾 |
| 我的收藏 | subpkg/collect | 收藏的题目 |
| 我的笔记 | subpkg/mynote | 题目笔记 |
| 兑换码 | subpkg/exchange | 兑换码兑换会员 |
| 使用介绍 | subpkg/introduce | 使用说明 |

## 技术栈

- **uni-app** (Vue 2) — 跨平台小程序开发框架
- **Vuex** — 全局状态管理与 API 调用
- **SCSS** — 样式预处理
- **微信小程序** — 目标平台

## 项目结构

```
├── App.vue                  # 应用入口
├── main.js                  # 入口文件，挂载 Vuex 和分享混入
├── pages.json               # 页面路由与 tabBar 配置
├── manifest.json            # uni-app 应用配置
├── uni.scss                 # 全局 SCSS 变量
├── store/
│   ├── store.js             # Vuex 状态管理（含所有 API 调用）
│   └── share.js             # 全局分享混入
├── components/
│   └── options/options.vue  # 科目选择组件
├── pages/
│   ├── index/index.vue      # 首页
│   └── my/my.vue            # 个人中心
├── subpkg/                  # 分包页面（按需加载）
│   ├── answer/              # 答题
│   ├── collect/             # 收藏
│   ├── exchange/            # 兑换码
│   ├── introduce/           # 使用介绍
│   ├── keynote/             # 考点精析
│   ├── lastyear/            # 历年真题
│   ├── login/               # 登录
│   ├── memory/              # 狂背四套卷
│   ├── myerror/             # 错题
│   ├── mynote/              # 笔记
│   ├── practice/            # 章节练习
│   └── ...
├── static/images/           # 静态图片资源
└── uni_modules/             # uni-app 插件（popup、collapse、icons、rate、transition）
```

## 开发运行

1. 使用 [HBuilderX](https://www.dcloud.io/hbuilderx.html) 打开项目
2. 运行 → 运行到小程序模拟器 → 微信开发者工具
3. 或通过 CLI 方式：

```bash
# 开发模式
npm run dev:mp-weixin

# 生产构建
npm run build:mp-weixin
```

构建产物输出到 `unpackage/dist/dev/mp-weixin/`，在微信开发者工具中导入该目录即可预览。

## 配置说明

- 后端 API 地址配置在 `store/store.js` 的 `state.api` 中
- 微信小程序 AppID 配置在 `manifest.json` → `mp-weixin.appid`
- 页面路由和 tabBar 在 `pages.json` 中配置
- 四个科目信息在 `store/store.js` 的 `state.navigation` 中配置

## 许可证

本项目仅供学习交流使用。