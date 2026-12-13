# BLUEPRINT / 蓝图计划

1968 年，独立航天设计研究所接到第一份卫星委托。通过调整燃料、载荷、帆板与发动机，让卫星进入 300 km 圆轨道并完成一圈观测。

![任务手册启动页](docs/opening.jpg)

![卫星总装图与性能评估](docs/workbench.jpg)

![任务控制台与模拟仪表](docs/control.jpg)

## 本地运行

在仓库目录运行 `python3 -m http.server 3000`，浏览器访问 http://localhost:3000 。无需构建，所有运行资源随仓库提供。设计和档案存储在浏览器当前站点的 localStorage 中，可单独导出 SVG。

## 设计与验证

- 拖动平移，滚轮或加减按钮缩放。点击编号定位部件。叠层图标切换分解图。
- 默认工况为 40 t 燃料、20 t 载荷、8 m² 帆板与 A-1。总质量 90 t，速度增量约 1.881 km/s，应当失败。将燃料增至 44 t 可完成任务。成功后解锁 B-2。
- 舱容与初始加速度由地面审查。轨道插入从 300 km 高度开始，速度比圆轨道低 2 km/s。按火箭方程给出可用速度增量，瞬时切向加速至多 2 km/s，再以 4 秒步长用速度 Verlet 法积分二维运动，直到触地或目标周期结束。电力不足会导致观测失败。
- 参数与尺寸是架空教学设定。未模拟地面上升、大气、有限燃烧、地影和姿态控制。预设模块的组合与尺寸由参数驱动。

## 文件

- index.html 包含界面结构与图标。
- drawing.js 定义 SVG 基本图元与分解图。
- game.js 处理设计状态、数值模拟、任务与存档。
- plate.js 绘制主视图、剖面、端视图与遥测表盘。图纸采用非等比例示意，尺寸以标注为准。
- paper.css 定义蓝晒图纸、飞行控制台与档案页的样式。
- orbit.jpg 为本项目生成的任务概念画，固定展示 A-1 构型。实际参数以制图桌和任务报告为准。

## 从历史进入设计

封面上的 BEGIN 播放约 17 秒的序幕，RESUME 直接进入工作台，ARCHIVE 打开科研档案，CONFIGURATION 设置声音和动态效果。两种进入方式均保留设计。点工作台左上角标志回到启动页。影片可跳过，Esc 可进入下一阶段。声音默认关闭，开启后播放合成音效。

- 1957 年 10 月 4 日的斯普特尼克一号数据来自 [NASA 航天史](https://www.nasa.gov/history/sputnik/index.html)。
- 1958 年 1 月 31 日为美国东部当地日期。[NASA Science](https://science.nasa.gov/mission/explorer-1/) 和 [JPL](https://www.jpl.nasa.gov/missions/explorer-1/) 介绍了探险者一号的科学仪器和辐射带的发现。
- 序幕中的黑白影像节选自 NASA Goddard 的 [Explorer 1: Celebrating 60 Years of America in Space](https://images.nasa.gov/details/GSFC_20180129_Explorer1_m12837_60yrs1)，约 00:12–00:25，裁去边框并移除原音。片头提及苏联历史时放映的仍是美国工程档案。游戏为独立创作，1968 年研究所、卫星和任务均属虚构。
- 发射片段由 WebGL 实时绘制。按设计改变贮箱、仪器、帆板和喷口，演示点火和帆板展开。镜头时长为叙事压缩，轨道积分从变轨后开始。没有 WebGL 时改用概念画与动态字幕。
- [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) 及其示例地球和云层贴图随项目提供，许可见 [THREE-LICENSE](film/THREE-LICENSE.txt)。
- 手册封面和制图桌场景采用用户提供的两幅图的重建版本。制图桌位于历史影像和架空任务之间，为情境插画。
