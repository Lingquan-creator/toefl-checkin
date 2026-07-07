# TOEFL Daily Check-in

一个简洁大方的托福每日学习任务打卡程序，适合按以下备考策略执行：

- 口语优先：录音 → 转写 → 修改 → 复录
- 写作拉升：主体段训练 + 语法纠错
- 听力精修：结构笔记 + 1 分钟复述
- 阅读保温：错题证据 + 干扰项分析

## 功能

- 每日 5 项固定学习任务打卡
- 今日完成度进度条
- 连续打卡天数
- 本月完成天数
- 累计学习分钟数
- 30 天学习热力图
- 每日复盘记录
- 本地数据保存，不需要登录
- 一键导出 JSON 数据

## 文件结构

```text
toefl-checkin/
├── index.html
├── style.css
├── app.js
└── README.md
```

## 使用方法

直接双击 `index.html`，或用浏览器打开即可。

也可以用 VS Code 的 Live Server 插件打开。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，例如 `toefl-checkin`
2. 上传本项目全部文件
3. 打开仓库 Settings → Pages
4. Source 选择 `Deploy from a branch`
5. Branch 选择 `main`，目录选择 `/root`
6. 保存后等待 GitHub Pages 生成访问地址

## 数据说明

打卡数据保存在浏览器 `localStorage` 中。

如果换浏览器或换电脑，需要先点击「导出数据」保存备份。目前版本只包含导出，不包含导入，后续可以扩展。
