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

## 在 iPhone 上使用
在 Safari 打开食谱首页，点「分享」→「添加到主屏幕」。如果看到「作为网页 App 打开」，请开启，再点「添加」。[Apple 操作说明](https://support.apple.com/guide/iphone/iphea86e5236/ios)

点菜名打开独立页面，可以直接分享或收藏该页。切换 App 后回到原标签页，页面重载时会尝试恢复上次阅读的位置。从主屏幕重新打开并回到首页时，可点「继续查看」回到上次打开的食谱。阅读位置保存在当前浏览器或网页 App 中。

## 新增食谱
编辑 `content/recipes.md`，在索引表补一行，添加对应 `## NN｜菜名` 小节。保持编号唯一且稳定，独立链接使用该编号。区分原方、估算和可选项，保留来源链接。更改后运行测试及构建。构建会检查索引与食谱编号一致。

## Cloudflare Workers（Git 集成）

打开 Cloudflare 控制台中的现有 Worker `doc-backyard`，在 Settings → Builds 核对以下设置。如果尚未连接 Git，在同一页连接仓库。

| 设置 | 值 |
| --- | --- |
| Git repository | `owen8877/doc-backyard` |
| Production branch | `master` |
| Root directory | `kitchen-recipes` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths（可选） | `kitchen-recipes/**` |

构建将 HTML、CSS 和 JS 写到 `dist/kitchen-recipes/`。Wrangler 上传整个 `dist/`，因此食谱入口为 [厨房小试牛刀](https://doc-backyard.xdroid.workers.dev/kitchen-recipes/)。带和不带末尾斜杠的食谱链接都可访问。

手动合并 PR 后，在 Deployments → View Build History 核对 `master` 上的合并提交是否成功部署，然后打开食谱入口并确认搜索和分类筛选可以使用。若仍显示 `Hello world`，检查生产部署对应的提交及构建日志。
官方文档：https://developers.cloudflare.com/workers/static-assets/get-started/ 和 https://developers.cloudflare.com/workers/ci-cd/builds/configuration/

## 公开边界
仅提交本仓库食谱、源码和非秘密配置。禁止提交银行/记账文件、私人地址、身份数据、API token、密码、.env、.dev.vars、私钥。若以后需要密钥，请使用 Cloudflare dashboard Secrets 或 GitHub repository secrets。GitHub public 并不自动授予任何第三方版权内容再授权；保留来源链接，避免上传原作者图片、长篇原文等。
