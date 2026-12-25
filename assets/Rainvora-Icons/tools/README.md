# Rainvora 子工具图标 R2

在浏览器中打开 index.html 可离线查看四枚图标、比较浅色与深色背景并下载单枚资源。preview.png 为静态总览。

| 工具键 | 标识 | 底色 | 设计 |
| --- | --- | --- | --- |
| ssh | 终端 | #263D50 | [Hoptern 原版](https://github.com/jacketzc/Hoptern/blob/main/assets/brand/hoptern.svg)，原始 SVG 的 Git 对象校验值见 manifest.json |
| web | 浏览器 | #224C98 | 折纸导航箭头，轻量版与完整版共用 |
| edit | 文本编辑器 | #914321 | 羽毛笔以斜切缺口和金色折面区分笔尖与羽片 |
| db | 数据库 | #5B3256 | 梅紫底配三层数据块，作为 Rainvora 内部入口使用，Sqarvo 独立项目保留原标识 |

## 使用

- svg 目录放置四枚独立矢量图标，统一使用 64 × 64 画布、13 单位圆角、两种前景色。所有尺寸共用同一份矢量源。直接替换 R1 时请更新 manifest.json，移除旧版图标尺寸补偿和小图引用。
- png 目录包含每个工具的 14 种尺寸，覆盖 16 至 1024 像素。ico 目录包含四个 Windows 图标，每个内嵌 10 种尺寸。
- 工具中心、切换器和侧栏顶部可用完整图标。侧栏 31 px 按钮可直接铺满，去掉额外的底色，选中态放在图标外。保留网页 favicon、文件类型、SQL 和 SFTP 等内容图标。
