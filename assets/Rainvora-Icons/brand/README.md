# Rainvora 主标 R3

R3 沿用 R2 的折纸轮廓、深靛蓝底板 #22254D 和字形。主图形取自四个工具的前景色。浅底字标使用各工具的底色，深底字标使用对应前景色。

| 字母 | 工具 | 主图位置 | 浅底字色 | 深底字色及折纸色 |
| --- | --- | --- | --- | --- |
| R | SSH 终端 | 左下折角 | #263D50 | #A2D5DC |
| a | 浏览器 | 上翼 | #224C98 | #73BFFF |
| i | 数据库 | 内折面 | #5B3256 | #D2B6D2 |
| n | 文本编辑器 | 下折面 | #914321 | #FFB948 |
| v、o、r、a | 预留 | — | #0E142F | #FFFFFF |

## 后续扩展

字标的八个字母各有独立矢量路径，按位置命名为 letter-1 至 letter-8。位置 5 至 8 暂未分配工具。若以后选用其中一个位置，在浅色与深色两套字标及横版组合中同步调整对应路径的 fill，并同步 palette.json 和 PNG 导出。两个 a 分别对应位置 2 和 8。新增工具不会自动改变主标。

## 文件选择

- svg/rainvora-app.svg 用于侧栏和应用图标。图标自带圆角底板。
- svg/rainvora-logo-on-light.svg 和 svg/rainvora-logo-on-dark.svg 为横版图形和字标组合。背景透明，按页面底色选择文件。
- svg/rainvora-wordmark-on-light.svg 和 svg/rainvora-wordmark-on-dark.svg 为独立字标。所有字形都已转为路径，无需安装字体。
- svg/rainvora-mark.svg 为无底板彩色折纸。另有 mono-black 和 mono-white 单色版本。
- png/app 中包含 16、20、24、28、31、32、40、48、64、96、128、256、512、1024 像素。rainvora.ico 含 10 档尺寸。
- preview.png 展示主标与现有工具的关系。子工具图标继续使用 R2。
