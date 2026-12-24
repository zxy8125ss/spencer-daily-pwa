# Spencer 早报 PWA（演示版）

时政 / AI / 体育每日早报的 PWA 演示：可安装、可离线、收藏与阅读进度保存在本机、深色模式。
演示版内容为示例稿，接入真实数据源后把 `app.js` 里的 `ARTICLES` 换成接口返回即可。

## 本地预览

```bash
cd spencer-daily-pwa
python3 -m http.server 8000
# 打开 http://localhost:8000
```

localhost 下 Service Worker 和安装提示都能正常工作。

## 部署到 GitHub Pages（正式安装需要 HTTPS）

当前用分支部署：仓库 Settings → Pages → Source 选
「Deploy from a branch」，Branch 选 `main` / `(root)`，保存后等一两分钟。

打开 `https://zxy8125ss.github.io/spencer-daily-pwa/`：
iPhone 用 Safari 打开 → 分享 →「添加到主屏幕」；Android / Chrome 点页面上的「安装到桌面」。

注：PNG 图标以 `icons/*.png.b64` 文本存仓库（推送通道只接受 UTF-8），
分支部署时用 `icons/icon.svg`；压缩包里有 `.github/workflows/deploy-pages.yml`，
在网页上手动建这个文件后可切换为 Actions 部署并自动还原 PNG 图标。

## 文件说明

| 文件 | 作用 |
|---|---|
| `index.html` | 页面结构 |
| `styles.css` | 样式（含深色模式、移动端适配） |
| `app.js` | 文章数据与交互（筛选、搜索、收藏、已读进度、安装提示） |
| `manifest.webmanifest` | PWA 清单（名称、图标、主题色） |
| `sw.js` | Service Worker：离线缓存，只缓存成功响应，自动清理旧缓存 |
| `icons/` | 192 / 512 / maskable 图标 |

## 改内容

文章都在 `app.js` 顶部的 `ARTICLES` 数组里，每条包含分类、标题、摘要、正文。
以后接真实早报时，把这个数组换成 `fetch('data.json')` 即可，界面不用动。
改完记得把 `sw.js` 里的 `VERSION` 加一，旧缓存会自动清掉。
