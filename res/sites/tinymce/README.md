# 写字板内置 TinyMCE

此目录中的脚本、样式来自 TinyMCE **8.12.0** 社区版，按写字板所用插件和皮肤选取，文件内容未经修改。编辑器按 GPL-2.0-or-later 自托管，保留上游[许可声明](license.md)、[第三方说明](notices.txt)及 [GNU GPL 第 2 版全文](COPYING)。项目根目录的 MIT 许可不替代这些许可。

- [对应源码和构建文件（上游 8.12.0 标签所指提交）](https://github.com/tinymce/tinymce/tree/b3a5ccf5869c982c116ea64543f3d4aba1c09efc) · [下载对应源码](https://github.com/tinymce/tinymce/archive/b3a5ccf5869c982c116ea64543f3d4aba1c09efc.tar.gz)
- [npm 原始发布包](https://registry.npmjs.org/tinymce/-/tinymce-8.12.0.tgz) · [上游更新记录](https://www.tiny.cloud/docs/tinymce/latest/changelog/)
- 发布包完整性：`sha512-BKCi9fov+5Vy1pqxI90VMrLfLBugfb+ESm6RNuT3grfytp6A80ztrNpej29Ul1rjkCNbFMwbkgpiNJ1B2hnwDg==`

更新时核对 npm 的 dist.integrity 后，从压缩包的 `package/` 目录按相同相对路径一并替换核心、主题、图标、模型、插件、皮肤及许可声明，不单独改内部版本号。写字板的简体中文界面与集成代码见 [../wordpad/index.html](../wordpad/index.html)。请同时验证插件按需加载的中文键盘帮助与表情资源能从本地读取，以及文档编辑、保存、重新打开正常。
