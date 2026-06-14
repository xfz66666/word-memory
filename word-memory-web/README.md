# 单词背诵网页 / PWA 版

这是一个纯静态网页版本，可以部署到 Vercel、GitHub Pages、Netlify 等平台。

## 功能

- 四级 / 英语二 / 全部词库切换
- 每日新词 60 个
- 每天优先复习前一天新学单词
- 待复习、收藏复习
- 顺序背 / 随机背
- 本地浏览器 `localStorage` 保存进度

## 本地预览

在项目根目录运行一个静态服务，例如：

```bash
npx http-server word-memory-web -p 4173
```

然后打开：

```text
http://127.0.0.1:4173
```

## 部署到 Vercel

1. 把当前项目上传到 GitHub。
2. 打开 Vercel 并选择 `Import Project`。
3. 选择这个仓库。
4. `Root Directory` 选择：

```text
word-memory-web
```

5. `Build Command` 留空。
6. `Output Directory` 留空。
7. 点击 `Deploy`。

部署完成后，Vercel 会提供一个 `https://xxx.vercel.app` 网址，手机浏览器打开即可使用。

## 注意

学习进度保存在当前浏览器本地。换手机、换浏览器或清理缓存后，进度不会自动同步。
