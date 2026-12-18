// 仅用于检查；发布和页面运行均无需生成文件或安装依赖。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const entry = read('js/index.js');

function* sources(dir) {
    for (const file of readdirSync(new URL(dir, root), { withFileTypes: true })) {
        const name = dir + file.name;
        if (file.isDirectory()) yield* sources(name + '/');
        else if (file.isFile() && /\.(?:m?js|html?|css)$/i.test(name)) yield name;
    }
}

test('发布版本只有一个声明，静态资源、动态资源和 SW 不再写死版本', () => {
    const declarations = [];
    const files = ['index.html', 'sw.js', ...sources('js/'), ...sources('css/'), ...sources('res/')];
    for (const name of files) {
        const src = read(name);
        assert.doesNotMatch(src, /(?:[?&]v=|reborn-xp-static-)\d+\.\d+\.\d+/, name);
        for (const _ of src.matchAll(/\bCURRENT_APP_VERSION\s*=\s*["'`]\d+\.\d+\.\d+/g)) {
            declarations.push(name);
        }
    }
    assert.deepEqual(declarations, ['js/index.js']);
    assert.match(read('sw.js'), /importScripts\(["']\/js\/index\.js["']\)/);
    assert.match(read('js/boot.js'), /register\(["']\/sw\.js["'],\s*\{\s*updateViaCache:\s*["']none["']/);
});

test('在 worker 和网页中得到同一版本，静态模块导入均有对应的版本映射', () => {
    const worker = {};
    runInNewContext(entry, { self: worker });
    assert.match(worker.CURRENT_APP_VERSION, /^\d+\.\d+\.\d+$/);

    let imports;
    const document = {
        createElement: () => ({}),
        head: { appendChild: node => { if (node.type === 'importmap') imports = JSON.parse(node.textContent).imports; } },
        documentElement: { style: { setProperty() {} } }
    };
    const page = { document };
    runInNewContext(entry, { self: page, window: page, document });
    assert.equal(page.CURRENT_APP_VERSION, worker.CURRENT_APP_VERSION);
    assert.ok(imports);

    const paths = ['js/', ...['solitaire', 'freecell', 'spider', 'hearts', 'stillplay'].map(id => 'res/sites/' + id + '/')];
    const files = ['index.html', ...paths.flatMap(path => [...sources(path)])];
    for (const file of files) {
        for (const [, inline, relative] of read(file).matchAll(/(\.innerHTML\s*=\s*["'])?\b(?:import|export)\s+[^"';]*?\bfrom\s+["'](\.{1,2}\/[^"']+\.js)["']/g)) {
            // 备份和迁移向导把模块写入桌面文档，按 index.html 而非应用模块定位。
            const path = posix.resolve('/', inline ? '/' : posix.dirname(file), relative);
            assert.equal(imports[path], path + '?v=' + page.CURRENT_APP_VERSION, file + ' → ' + path);
        }
    }
});
