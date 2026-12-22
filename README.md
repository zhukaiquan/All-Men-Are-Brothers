# 我的梁山

配合《水浒传》播客使用的互动人物图鉴。通过英雄卡片、故事和趣味比武，了解人物特点与关系，再排出自己的梁山英雄榜。

## 当前版本 · v0.1.0

- 林冲、武松、鲁智深三张人物卡，包括原著座次、经典情节及人物关系。
- 徒手、持兵器、力量三个比武情境，可选英雄并查看相应故事。
- 两份独立的个人排行榜，可加入英雄、调整顺序、重新排列及本机保存。
- 创作画像时可以编辑人物描述、复制到生图工具，再导入自己的图片。预留自有生图服务接口。

## 本地运行

环境要求为 Python 3 与支持 Node.js 内置测试运行器的 Node.js（建议 22 或更新版本）。前端采用 HTML、CSS 和原生 JavaScript ES modules。

```sh
npm run dev
```

浏览器打开 [http://127.0.0.1:8765](http://127.0.0.1:8765)。在家庭局域网中体验时，可以运行 `python3 -m http.server 8765 --bind 0.0.0.0`，再用平板访问电脑的局域网 IP 和端口。

```sh
npm test
```

## 项目结构

```text
index.html          页面入口
src/
  styles.css        页面样式和响应式布局
  heroes.js         人物、故事、关系与比武情境
  main.js           页面交互和状态
  ranking.js        排名与本地保存逻辑
  portrait.js       画像导入与待接入的生图接口
tests/
  ranking.test.js   人物数据完整性、排序及本机保存测试
```

## 画像创作接口

当前版本的画像入口支持编写描述、复制描述和导入图片。导入的 PNG、JPEG、WebP 文件限定为 750 KB 以内，保存在本机浏览器。

接入自己的生成服务时，在 `src/portrait.js` 中将 `portraitEndpoint` 配置为同源后端地址（例如 `/api/portraits`），页面会显示生成按钮。接口约定如下。

```http
POST /api/portraits
Content-Type: application/json
```

```json
{
  "heroId": "lin-chong",
  "prompt": "身穿青色战袍的林冲，儿童故事插画"
}
```

成功时返回 JSON，例如 `{"imageUrl":"/generated/lin-chong.webp"}`。生成服务与模型凭据由后端管理，前端接收可访问的图片地址。首版尚未接入生图服务。

## 内容依据

人物座次和故事简述依据维基文库《水浒传》百回本。比武属于围绕小说情节设计的讨论玩法，原著对三人的战斗力没有统一量表，也没有在这些情境中决出胜负。

- [第七回 花和尚倒拔垂杨柳](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第007回)
- [第八回 鲁智深大闹野猪林](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第008回)
- [第十回 林教头风雪山神庙](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第010回)
- [第二十三回 景阳冈武松打虎](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第023回)
- [第五十八回 三山聚义打青州](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第058回)
- [第七十一回 梁山泊英雄排座次](https://zh.wikisource.org/wiki/水滸傳_(100回本)/第071回)

## 开发与提交

采用独立 Git 仓库，`main` 为稳定版本。每次改动围绕一个可验证的目标，核对 diff、运行 `npm test`，交互变化时检查实际页面，再提交。

提交信息使用 Conventional Commits，例如 `feat: add hero comparison`、`fix: restore saved rankings`、`docs: update local development instructions`。新增能力、修复及文档调整根据实际变更提交。由 README 记录当前运行方式和已支持能力。

## 首轮试用

让读者自主选英雄、切换比武场景、翻阅故事并排出自己的名次。记录他们主动打开的内容、遇到的操作障碍和新问题。当前处于 Demo 阶段，实际使用反馈待收集。
