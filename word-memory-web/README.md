# 单词背诵网页/PWA 版

这是一个纯静态网页版本，可以部署到 GitHub Pages、Vercel、Netlify 等平台。

## 功能

- 四级 / 英语二 / 全部词库切换
- 每日新词 60 个
- 每天优先复习前一天新学单词
- 待复习、收藏复习
- 顺序背 / 随机背
- 本地浏览器 `localStorage` 保存进度

## 本地预览

在项目根目录运行：

```bash
npx http-server word-memory-web -p 4173
```

然后打开：

```text
http://127.0.0.1:4173
```

也可以用任意静态服务器打开 `word-memory-web` 目录。
