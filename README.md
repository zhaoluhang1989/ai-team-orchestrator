# AI Team Orchestrator

一个开源的多角色 AI 团队协作面板 MVP。

## 目标

模拟一个 `Leader -> Architect / Backend / Frontend / QA` 的任务编排系统，让用户输入目标后，可以看到：

- 任务自动拆解
- 角色自动分配
- 成员状态面板
- 团队活动日志
- 任务推进交互

## 特性

- 零依赖，纯静态前端
- 可直接托管到 GitHub Pages
- 适合继续接入真实 Agent / API / WebSocket 后端
- UI 风格接近多角色协同开发控制台

## 本地使用

直接打开 `index.html` 即可。

## 后续可扩展

- 接入真实 LLM / Agent 调度器
- 任务消息总线
- 审计日志
- 真实成员会话状态
- 多项目工作区
