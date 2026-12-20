# Windows x64 桌面构建与 SteamPipe

## 运行 2.1

完整解压 `MRC-2.1-Win64.zip`，打开根目录的 `MonsterRecyclingCompany.exe`。保留旁边的 DLL、locales、resources 和许可文件。游戏自带 Electron 运行时，无需联网或安装浏览器。目标平台为 Windows 10/11 x64，当前构建未签名，尚未在 Windows 真机运行。

U 打开强化树，K 打开技能树，L 保存配装，车间数字键 1 至 3 快速套用。旧档首次载入会自动补齐调校、支援和空方案。

键鼠操作沿用 WASD、鼠标左键、E、空格和 Q。Esc 暂停，F11 或 Alt + Enter 切换全屏。设置页可切换全屏、导入导出或退出。玩家进度保存在 `%APPDATA%\MonsterRecyclingCompany\save.json`。文件先写入临时路径再替换，安装目录可以移动。1.8 使用浏览器存档，迁移时先在旧版设置里导出 JSON，再在 2.1 设置里导入。开局消耗的补给不会因强退而返还，已结算的远征路段和选择保留。

## 重新构建

使用 Node.js 24、npm、Python 3。下载 [Electron 45.8.2 官方 Windows x64 运行时](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip)，在仓库根目录运行以下命令，将路径换成下载位置。

```sh
npm ci --prefix desktop
python3 desktop/build.py /path/to/electron-v45.8.2-win32-x64.zip
```

脚本核对官方运行时 SHA-256，生成游戏图标、版本资源与离线包，输出 `PC/MRC-2.1-Win64.zip`，随后检查 ZIP 完整性、EXE 标头和内嵌游戏数据。遵循 [Electron 分发方式](https://www.electronjs.org/docs/latest/tutorial/application-distribution)。保留运行时许可和 Chromium 许可。仓库只跟踪源码、预览、构建脚本及旧版小型启动器，完整运行时 ZIP 单独交付。

## Steam 后台接入

1. 在 Steamworks 确认应用的 App ID 和 Windows Depot ID。将 ZIP 解压到空的专用目录。内容根目录下应直接看到 `MonsterRecyclingCompany.exe`。不要将存档、密钥、开发文件、临时测试 ID 或生成的 VDF 放进内容目录。
2. 在安装设置中将 Windows 启动项设为 `MonsterRecyclingCompany.exe`，核对 x64 平台、Depot 和测试账号所属 Package。
3. 将下面三个参数替换成实际值，生成只包含 Windows Depot 的本地配置。脚本不读取凭据、不上传，也不指定自动上线分支。

```sh
node desktop/steam-build.cjs APP_ID DEPOT_ID /path/to/unpacked
```

4. 在解压目录旁的 `steam-build-APP_ID` 中检查 `app_build_APP_ID.vdf` 和输出路径。用有构建权限的账号按 [SteamPipe 官方说明](https://partner.steamgames.com/doc/sdk/uploading) 上传测试构建，在受限测试分支从 Steam 客户端重新安装并验证。
5. 验证干净 Windows 机器首次启动、中文路径、窗口缩放、键鼠输入、全屏切换、覆盖层、离线重启和升级后存档。当前未接入 Steam 成就、Steam Cloud 或手柄专用操作。商店描述不要承诺尚未验证的功能。
6. 按 [Steam 发布流程](https://partner.steamgames.com/doc/store/releasing) 完成商店页与构建检查、审核和发布。尚未使用真实 Steamworks 账号进行这些步骤。
