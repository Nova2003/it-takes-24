# IT TAKES 24

**It takes 2 非官方同人关卡重置｜小象那关**

**Acerola** · Three.js · WebGL 2 · Blender · 单人 / 同键盘双人

如果《双人成行》里，小象也能有一个好结局呢？

一只害怕的小象躲进了纸壳火箭。你们要合力搬开积木，把 24 号直升机拖出来，越过玩具房的钟楼，穿过一场突然降临的海上风暴，把小象平安送回书桌。

[下载离线试玩版](https://github.com/Nova2003/it-takes-24/releases/latest/download/it-takes-24.html) · [查看版本](https://github.com/Nova2003/it-takes-24/releases) · [模型和制作说明](docs/development.md) · [素材与许可](NOTICE.md)

[![it takes 24 标题画面，纸板火箭和两位小小飞行员](docs/cover.jpg)](https://github.com/Nova2003/it-takes-24/releases)

## 开始飞行

在电脑上下载 `it-takes-24.html` 并双击。使用支持 WebGL 2 的新版桌面浏览器。选择 **Solo** 或 **Two players**，点击 **Play**，声音会在第一次交互后启用。模型、音乐和程序都在一个文件里，下载完成后可以断网游玩。

| 操作 | 前座 · May | 后座 · Cody |
| --- | --- | --- |
| 地面移动 | W A S D | 方向键 |
| 跳跃 / 翻滚 | 空格 / 左 Shift | 右 Shift / 斜杠 |
| 清障与准备 | 连按 E | 连按回车 |
| 驾驶与协作 | A D 转弯，W S 升降 | 空格发射，连按回车抢修、攀回或灭火 |

- 单人用 **Q** 换角色。登机后要分别连按 **E** 和 **回车** 填满两个圆环。
- 航路上点按空格。环绕战中可以按住空格，每秒装填一次。水枪部署后按住空格持续喷水。
- 按 **Esc** 或 **P** 暂停并查看操作，**M** 静音，**F** 全屏。坠机后按回车返回检查点。

## 实机画面

| 24 号起飞 | 风暴里的一次擦肩 |
| --- | --- |
| ![两人驾驶紫金纸板直升机起飞](docs/takeoff.jpg) | ![闪电照亮海面，猪鲨擦过旋翼](docs/storm.jpg) |
| **积木上海** | **最后一道吐息** |
| ![环绕东方明珠飞行并用水枪给球体降温](docs/shanghai.jpg) | ![奶龙的蓝色吐息追着直升机扫过地毯](docs/beam.jpg) |

## 从源码构建

使用 Node.js 20 或更新版本。仓库自带可运行的 GLB 模型。首次安装依赖需要网络或本地 npm 缓存。

```sh
git clone https://github.com/Nova2003/it-takes-24.git
cd it-takes-24
npm ci
npm run build
npm test
```

打开 `dist/it-takes-24.html`。修改场景或调试动画时运行 `npm run build:debug`，输出为 `qa/play.html`。更多信息见[开发说明](docs/development.md)。

## English

An unofficial fan reimagining of the elephant chapter from *It Takes Two*. A tiny two-seat helicopter chases a runaway cardboard rocket across a toy room. Play solo or share a keyboard. [Download the standalone HTML](https://github.com/Nova2003/it-takes-24/releases/latest/download/it-takes-24.html), open it in a desktop WebGL 2 browser, and press **Play**. Pause with **Esc** for controls. Build from source with `npm ci` and `npm run build`. Blender is optional for playing and building the game.

## 许可

本项目是非官方同人作品。原创程序代码采用 [MIT](LICENSE) 许可。角色形象、录音、商标及其他第三方内容的权利归相应权利人。复用模型、截图、音频或成品前，请阅读[素材说明](NOTICE.md)并核实所需权限。

Original source code is available under the MIT License. Third-party artwork, characters, recordings and marks are outside this grant. See [NOTICE.md](NOTICE.md).
