// 纯静态部署：编辑下列源码后运行 node res/sites/paint/build.mjs，并一并提交生成文件。
// --check 只校验，不写入。保留依赖声明、授权注释及原先的经典脚本顺序。
import { readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const header = "/* 自动生成，请勿直接修改；见 res/sites/paint/build.mjs */\n";
function emit(name, contents) {
  const text = header + contents
    .replace(/[ \t]+$/gm, "")
    .replace(/^[ \t]* \t[ \t]*/gm, indent => indent.replace(/\t/g, "    "))
    .trimEnd() + "\n";
  if (name.endsWith(".js")) new Script(text, { filename: name });
  if (process.argv.includes("--check")) {
    if (read(name) !== text) throw new Error(name + " 与画图源码不同步");
  } else {
    writeFileSync(new URL(name, import.meta.url), text);
  }
}

const scripts = [
  "src/theme.js",
  "../../js/jquery-3.7.1.min.js",
  "lib/pep.js",
  "lib/canvas.toBlob.js",
  "lib/gif.js/gif.js",
  "lib/palette.js",
  "lib/FileSaver.js",
  "lib/font-detective.js",
  "lib/libtess.min.js",
  "lib/os-gui/parse-theme.js",
  "lib/os-gui/$Window.js",
  "lib/os-gui/$MenuBar.js",
  "lib/imagetracer_v1.2.5.js",
  "lib/xp.js",
  "src/cursor-consts.js",
  "src/help-icons-consts.js",
  "src/helpers.js",
  "src/storage.js",
  "src/$Component.js",
  "src/$ToolWindow.js",
  "src/toolbox-consts.js",
  "src/$ToolBox.js",
  "src/$ColorBox.js",
  "src/font-box-consts.js",
  "src/$FontBox.js",
  "src/$Handles.js",
  "src/OnCanvasObject.js",
  "src/OnCanvasSelection.js",
  "src/OnCanvasTextBox.js",
  "src/OnCanvasHelperLayer.js",
  "src/image-manipulation.js",
  "src/tool-options.js",
  "src/tools.js",
  "src/gif-worker-consts.js",
  "src/strech-and-skew-consts.js",
  "src/about-consts.js",
  "src/functions.js",
  "src/chm-icons-consts.js",
  "src/menus.js",
];
emit("editor.js", scripts.map(name =>
  `/* ${name} */\n${read(name).replace(/^\/\/# sourceMappingURL=.*$/gm, "")}`
).join("\n;\n"));

const sheets = ["styles/normalize.css", "styles/layout.css", "lib/os-gui/layout.css", "styles/xp.css"];
emit("styles/editor.css", sheets.map(name => `/* ${name} */\n${read(name)}`).join("\n")
  + `\n@media print {\n${read("styles/print.css")}\n}\n`);
