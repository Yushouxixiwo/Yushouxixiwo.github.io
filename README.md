# 个人风格静态网站 · Personal Archive

这是一个**纯静态、零服务器依赖**的个人风格网站，灵感来自你分享的 Moodboard（编辑画册留白 + 梦幻云朵手写签名 + 复古海报粗体人像拼贴 + 可拖拽数字书桌）。

---

## 1. 本地预览

确保电脑已安装 Node.js（任意版本均可），在 `personal-site` 目录下执行：

```bash
node serve.mjs
```

然后打开浏览器访问：http://127.0.0.1:4173

---

## 2. 如何替换成你的真实信息（只需改 1 个文件）

打开 [`data/profile.js`](./data/profile.js)，按中文注释修改即可：

- **名字、签名与海报大字**：修改 `identity.name`、`identity.posterFirst`、`identity.posterLast`、`identity.signature`
- **个人头像**：把你的照片放进 `personal-site/assets/avatar.jpg`，然后将 `identity.avatarUrl` 改为 `"./assets/avatar.jpg"`（留空 `""` 时会自动展示内置极简艺术剪影）
- **作品、近况与随笔**：直接编辑 `works`、`desk`、`notes` 数组内容

---

## 3. 免费上线部署（无需购买服务器）

因为整个网站只有纯静态 HTML / CSS / JS 文件，你可以 **0 元** 发布到以下任一平台（均自带免费 HTTPS）：

1. **Cloudflare Pages（推荐，国内访问较快）**
   - 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**，直接把整个 `personal-site` 文件夹拖进去上传，几秒钟即可获得全球访问链接（也可绑定自己的域名）。
2. **GitHub Pages**
   - 把 `personal-site` 里的文件推送到 GitHub 仓库 → 仓库 `Settings` → `Pages` → 选择 `main` 分支根目录保存即可。
3. **Vercel / Netlify**
   - 拖拽文件夹或连接 GitHub 仓库一键发布。
