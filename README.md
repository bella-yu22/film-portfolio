# Film Portfolio

英文短片作品集，使用 Next.js App Router（文件路由）、Tailwind CSS（界面样式）和 HLS.js（自适应视频播放）。

- `/` 展示短片、缩略图、静音悬停预览和作品索引。
- `/films/[slug]` 展示长片播放器、故事简介、制作名单与剧照。播放器支持 HLS、MP4、YouTube 和 Vimeo。
- `/resume` 展示简历和作品履历，可通过浏览器打印为 PDF。
- `/admin` 是本地 Studio CMS（内容管理界面），可编辑影片和简历、调整作品顺序以及上传封面、短预览和剧照。

## 本地预览和检查

使用 Node.js 24。交付包的 `package-lock.json` 固定依赖。

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npm run dev -- --hostname 127.0.0.1
```

从 [本地首页](http://localhost:3000/) 打开网站。[本地后台](http://localhost:3000/admin) 默认在开发模式下开放。需要本地密码时，把 `.env.example` 复制到 `.env.local` 并在本机填写。正式部署只开放作品展示，使用 Supabase Auth 和私有媒体存储的云端后台另行联调。

## 修改内容

在本地后台保存，或直接编辑 `content/portfolio.json`。其中 `site` 管理站名和主题，`films` 管理影片，`resume` 管理简历。提交前检查联系方式和外部媒体链接，提交更新到公开分支后可重新部署。本站交付含示例内容和外部媒体引用，片源文件由媒体托管方提供。

- 短预览、封面、剧照可以保存在 `public/uploads/`。
- 长片建议使用 HLS（自适应分段播放）或 YouTube、Vimeo 视频地址。随附的 `scripts/prepare-video.ps1` 和 `scripts/prepare-video.sh` 可用 FFmpeg 生成封面、预览和 HLS 文件。
- `src/app/globals.css` 设置主题配色、字体和通用样式。

## 部署到 Cloudflare Workers

1. 在 Cloudflare 控制台进入 **Workers & Pages → Create application**，从 GitHub 导入 [bella-yu22/film-portfolio](https://github.com/bella-yu22/film-portfolio)。
2. 将项目名称设为 `film-portfolio`，生产分支选 `main`，根目录使用仓库根目录。Workers Builds（连接仓库的自动构建）会用 `package-lock.json` 安装依赖。使用 Node.js 24。构建环境中的 `NODE_VERSION` 可设为 `24`。
3. 在 **Build configuration** 设置以下命令。作品展示不需要运行时环境变量。

| 设置 | 值 |
| --- | --- |
| Build command | `npm run build:cloudflare` |
| Deploy command | `npm run deploy` |
| Preview command（启用分支预览时） | `npx wrangler versions upload` |

`open-next.config.ts` 使用 OpenNext 将 Next.js 构建转换为 Worker。`wrangler.jsonc` 指定入口和静态资源目录。首次部署完成后打开 Cloudflare 分配的 HTTPS 地址，检查首页、简历、一部短片以及外部媒体。生产后台和内容写接口应拒绝请求。

如需在本机测试 Worker 运行环境，先执行 `npm run build:cloudflare`，再执行 `npm run preview`。Windows 若遇到 OpenNext 路径或构建兼容问题，可使用 WSL 或 Cloudflare 的 Linux 构建。[Cloudflare 的 OpenNext 指南](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [Workers Builds 配置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
