# 开发与模型制作

[返回项目首页](../README.md) · [素材来源](../NOTICE.md)

## 运行时

`src/main.js` 负责场景切换、输入分发和渲染循环。地面移动使用玩具房坐标，航路使用中心线与横向偏移。战斗时沿圆周累计弧长，允许持续绕圈、反向和改变高度。镜头跟随飞机，碰撞计算使用飞机的实际坐标。

| 模块 | 入口 |
| --- | --- |
| 资源解包、材质、阴影和摄影 | `src/engine.js`、`src/lens.js` |
| 角色动作、手部接触和双人交互 | `src/stage.js`、`src/contact.js`、`src/desk.js` |
| 航路、击散积木和断开彩灯 | `src/flight.js`、`src/path.js`、`src/wall.js`、`src/garlands.js` |
| 环绕、破损与后座工作 | `src/arena.js`、`src/pilots.js` |
| 船战、风暴、海面与猪鲨 | `src/privateer.js`、`src/squall.js`、`src/duke.js` |
| 上海建筑、水枪与扫射判定 | `src/shanghai.js`、`src/pearl.js`、`src/water.js`、`src/rayons.js` |
| 奶龙、空中追逐和结尾 | `src/dino.js`、`src/rival.js`、`src/blossom.js`、`src/ending.js` |
| Web Audio、字幕和按键 | `src/sound.js`、`src/lines.js`、`src/hud.js` |

打包器使用 esbuild 将模块和 Three.js 合并，每份 GLB 独立 gzip 压缩并嵌入 HTML。浏览器从本地内存解析模型、四个音频片段和杯身图案。调试构建在页面上提供 `window.game` 以便检查姿势、关卡和镜头。对外分发请使用 `npm run build` 的输出。

## 编辑模型

九个 [Blender 工程](../blender/) 保留可编辑网格、材质、157 根骨骼和 94 段动作。开发时使用 Blender 5.3.1。打开工程后在动作编辑器中选择骨架和动作。NLA 中的轨道用于保存动作，默认静音。WebGL 会额外处理手部定位、换装、眼睑、灯光、粒子和路径。

| 文件 | 可检查的动作 |
| --- | --- |
| `may`、`cody` | Vault、Buckle、Dangle、Start、Reload |
| `heli`、`rocket` | Spin、Wind、BreakAway、DoorOpen、Trail |
| `cutie`、`rose`、`captain` | Fear、Pilot、Plush、Hug、Command |
| `duke` | Breach、Dart、Bubbles、Vortex、Sink |
| `nailong` | Cackle、Glare、Charge、Breath、Tumble |

从仓库根目录执行。脚本会查找系统的 blender 命令和 macOS 默认安装路径，也可以将环境变量 `BLENDER` 指向可执行文件。导出副本默认放入 `qa/reexport/`。

```sh
bash art/reexport all
bash art/reexport heli --install
npm run build
```

`--install` 会覆盖对应的 `glb/` 文件。导出前请保留网格的 `part` 属性、`Tint` 顶点色以及骨骼、动画和材质的名称。将模型重命名或改变比例时，同步检查引擎中的附着位置。Blender 坐标 `(x,y,z)` 在游戏中对应 `(x,z,-y)`。

[建模脚本](../art/) 可以直接调用 bpy 重新生成角色。**未指定跳过选项时，重新生成会覆盖对应的 .blend 和 .glb 文件。** 下面的命令只渲染预览。

```sh
bash art/run duke --render front,turn,side --size 1200 --samples 24 --skip-save --skip-export
bash art/run nailong --clip Glare --frame 33 --render face --size 1200 --samples 24 --skip-save --skip-export
```

## 测试

`npm test` 会生成正式 HTML，检查外部资源引用、模型动画、顶点色和音频，并将解包后的内容与源资源逐字节比较。离线通关测试为可选项，需要 Python、Playwright 和支持 WebGL 2 的运行环境。建议在独立虚拟环境里安装 Python 依赖。

```sh
python3 -m pip install playwright
python3 -m playwright install chromium webkit
python3 tests/playthrough.py
python3 tests/playthrough.py --duo
python3 tests/playthrough.py --webkit
```

通关测试使用浏览器的键盘事件。每段输入的时间从画面切换时重新开始，完整走完一次约需五分钟。脚本会检查通关后能否回到标题页，以及运行时有无页面错误或外部网络请求。随机攻击、设备帧率和键盘事件调度可能影响演示路线。修改场景时序后，请同步复查 `tests/keys.py` 和 `tests/inputs.json`。
