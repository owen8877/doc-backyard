# 厨房小试牛刀部署手册

## GitHub

- 仓库为 `owen8877/doc-backyard`，生产分支为 `master`，食谱站源码位于 `kitchen-recipes/`。
- 改动走 PR，由仓库所有者手动合并。合并前在 `kitchen-recipes/` 下运行 `npm test` 和 `npm run build`。
- Cloudflare GitHub App 要能访问该仓库。生产构建由 Cloudflare Workers Builds 执行。

## Cloudflare Workers Builds

在 Workers & Pages 打开现有的 `doc-backyard`，进入 Settings → Builds。

| 设置 | 值 |
| --- | --- |
| Git repository | `owen8877/doc-backyard` |
| Production branch | `master` |
| Root directory | `kitchen-recipes` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths | 当前匹配所有路径 |

`kitchen-recipes/wrangler.jsonc` 的 Worker 名称为 `doc-backyard`，静态资源目录为 `./dist`。构建先生成 `dist/kitchen-recipes/index.html` 及配套 CSS 和 JS，Wrangler 再上传整个 `dist`。线上入口是 [厨房小试牛刀](https://doc-backyard.xdroid.workers.dev/kitchen-recipes/)，无末尾斜杠的链接会跳转到这个地址。

## 失败排查与验收

1. 打开 Deployments → View Build History，核对最新 `master` 构建的提交与 GitHub 合并提交一致。
2. 如果线上仍显示 `Hello world`，核对构建日志和当前部署版本。Build command 为空时，直接跑 Wrangler 不会生成 `dist`。补上 `npm run build` 后，重试对应的合并提交。
3. 构建成功后检查线上 HTML、CSS 和 JS 请求均返回 `200`，再在页面上试一次搜索或分类筛选。

### PR 预览失败

1. 从失败的 PR 打开对应的 Cloudflare Preview，核对预览分支和提交。预览的 Build command 也要设为 `npm run build`，Preview command 为 `npx wrangler preview`。如果日志提示缺少 `previews`，在该分支的 `kitchen-recipes/wrangler.jsonc` 加上 `"previews": {}`。生产 Build command 和预览的设置分别保存。
2. 更新预览默认值后，也检查已经创建的 PR 预览。旧预览保留创建时的设置。推送修正后的提交，或在预览页面重试对应提交。确认日志出现 `Built 18 recipes.` 和构建成功，再登录 Cloudflare Access 打开预览菜谱页。

## 本地 CLI 授权

在本机用 Cloudflare 官方 CLI 建立命名 profile，在浏览器完成 OAuth 授权。

```powershell
npx.cmd --package=cf cf auth create doc-backyard --scopes account:read workers:read workers_builds:read workers_builds:write
```

CLI 操作时指定 `--profile doc-backyard`。先用 `cf workers get doc-backyard` 获取 Worker ID，再用 `cf builds workers get <Worker ID>` 查看构建设置。授权信息留在本机。

[Cloudflare 构建配置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [构建排查](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/) · [CLI profile](https://developers.cloudflare.com/cf/get-started/#use-named-profiles)
