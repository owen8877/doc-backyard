# 厨房小试牛刀

中文食谱网站，使用 Markdown 作为唯一食谱数据源。无数据库、无服务端逻辑、无跟踪脚本；备餐选择仅保存在当前浏览器。

## 本地开发
要求 Node.js 20 或更新版本。无需安装项目依赖。

```sh
npm test
npm run build
npm run preview
```

浏览 http://127.0.0.1:4173。

## 新增食谱
编辑 `content/recipes.md`，在索引表补一行，添加对应 `## NN｜菜名` 小节。保持编号唯一；区分原方、估算和可选项，保留来源链接。更改后运行测试及构建。构建会检查索引与食谱编号一致。

## Cloudflare Workers（推荐 Git 集成）
1. 本项目位于公开仓库 `owen8877/doc-backyard` 的 `kitchen-recipes/` 子目录，生产分支为 `master`。
2. Cloudflare 控制台 > Workers & Pages > Create application > Import a repository / Connect to Git。
3. 授权 GitHub App 仅访问本仓库，选择 `master` 为生产分支。Worker 名称设为 `kitchen-recipes`（如改名，同步修改 wrangler.jsonc）。
4. Build command: `npm run build`；Deploy command: `npx wrangler deploy`；Root directory: `kitchen-recipes`。Build watch paths 建议仅包括 `kitchen-recipes/**`。
5. 确认构建成功并打开控制台实际给出的 workers.dev 地址。后续合并 PR 到 master 自动构建部署。

手动部署备选：`npm run build && npx wrangler deploy`，按 Wrangler 提示登录自己的 Cloudflare 账户。
官方文档：https://developers.cloudflare.com/workers/static-assets/get-started/ 和 https://developers.cloudflare.com/workers/ci-cd/builds/configuration/

## 公开边界
仅提交本仓库食谱、源码和非秘密配置。禁止提交银行/记账文件、私人地址、身份数据、API token、密码、.env、.dev.vars、私钥。若以后需要密钥，请使用 Cloudflare dashboard Secrets 或 GitHub repository secrets。GitHub public 并不自动授予任何第三方版权内容再授权；保留来源链接，避免上传原作者图片、长篇原文等。
