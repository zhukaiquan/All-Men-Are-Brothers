# 我的梁山 · 开发约定

- 开始前阅读 README.md，明确本轮用户任务与验收目标。人物事实和回目来自原著，趣味比武的描述依据故事情节。
- 人物资料与情境在 src/heroes.js，排名逻辑在 src/ranking.js，页面交互在 src/main.js，画像导入与生图接口在 src/portrait.js。
- 使用 npm run dev 本地体验，npm test 验证数据和排序。交互改动需在浏览器走通对应任务，界面改动检查桌面和手机。
- 发布前运行 `npm run check`，它会执行测试、语法检查并生成 `dist/` 静态产物。线上通过 `.github/workflows/deploy-pages.yml` 发布到 GitHub Pages。
- 每轮核对 Git diff 与验证结果，使用 Conventional Commits 按实际变更提交。推送前检查目标分支和远端状态。
- README.md 跟随实际可用能力更新。真实试用反馈和候选需求分别记录。
