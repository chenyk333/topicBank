# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**topicBank** is a WeChat Mini Program (微信小程序) built with **uni-app** and **Vue 2**, designed for exam preparation (高校教师资格证考试刷题) in Guangxi, China. It provides practice question banks, past exams, notes, collections, and error tracking across four subjects.

## Tech Stack

- **uni-app** (Vue 2 mode) — cross-platform framework targeting WeChat Mini Programs
- **Vuex** — state management (`store/store.js`)
- **SCSS** — styling (using uni-app's built-in `uni.scss` variables)
- **uni_modules** — popup, collapse, icons, rate, transition, scss plugins

## Architecture

### Pages (main + subpackage)

- **Main pages** (`pages/`): `index` (home), `my` (profile) — configured as tabBar
- **Subpackage** (`subpkg/`): All other pages loaded on demand — login, practice, answer, lastyear, memory, keynote, myerror, collect, exchange, introduce, topicinfo, mynote, wrongquestion, userInfo, contactus, protocol

### Key Components

- `components/options/options.vue` — Subject selector component; emits `ChangesubjectId` and `closeTC` events. Has a duplicate `props` declaration (known issue).

### State Management (`store/store.js`)

Single Vuex store with:
- **State**: `api` (backend endpoint), `userInfo`, `subjectId`, `navigation` (4 subjects), `collectList`, `noteList`, `answerList`, `exChangeList`, `answerTimeList`, timer state
- **Mutations**: Simple setters for each state field, plus timer management
- **Actions**: All API calls are Vuex actions using `uni.request()` — CRUD for collections, notes, answer records, exchanges, and answer times. Each action constructs the API URL from `state.api` and checks `userInfo` for auth.
- **Getters**: `navigation`, `keynote`, `member`, `isTimerRunning`

### Global Mixin (`store/share.js`)

`onShareAppMessage` and `onShareTimeline` hooks injected globally via `Vue.mixin(share)` in `main.js` — enables WeChat share on every page.

### API Pattern

Backend API base: `https://songshu.soojt.com/dev-api/system/` (prod) / `http://localhost:8088/dev-api/system/` (dev, commented out)

Endpoints follow REST convention: `{resource}` (POST=create, PUT=update, DELETE=remove) and `{resource}/list_union` (GET=list with pagination). Key resources: `userinfo`, `collect`, `note`, `record`, `exchange`, `answertime`.

## Development Commands

This project uses **HBuilderX** as the primary IDE (no `package.json` or npm scripts). To run:

1. Open the project folder in HBuilderX
2. Run → Run to Mini Program Simulator (运行到小程序模拟器)
3. Or use `cli`: `npm run dev:mp-weixin` / `npm run build:mp-weixin` if cli environment is set up

Build output goes to `unpackage/dist/dev/mp-weixin/` — this directory is tracked in git and should generally not be manually edited.

## Conventions

- Page route configuration lives in `pages.json` — add new pages there first
- Vue 2 Options API style throughout (no Composition API)
- `uni.request()` is the HTTP client (WeChat API wrapper), not axios
- Conditional compilation directives (`#ifdef VUE3`, `#ifndef VUE3`) in `main.js` support Vue 2/3, but the project runs on Vue 2 (`vueVersion: "2"` in manifest)
- Subject IDs are 1–4, mapped in `state.navigation` in the store
- `recordstate` parameter in answer record queries indicates question type (correct/wrong/bookmarked)