"""可选 UI 回归：在仓库根目录运行 python tools/test-solitaire-browser.py [chromium|webkit]。
需要本机已安装 Python Playwright 和对应浏览器。使用独立上下文，不读取用户存档。
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
import sys
import threading

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test_ui(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: (errors.append(dialog.message), dialog.dismiss()))
    page.add_init_script("""
        const key = 'stillplay-solitaire-options';
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify({
                timed: false, draw: 3, scoring: 'standard', autoFlip: true
            }));
        }
    """)
    moves = page.locator(".sol-status-moves")
    message = page.locator(".sol-message")
    loss = page.locator('dialog[data-dialog="loss"]')
    form = page.locator('form[data-form="options"]')
    deal = page.locator('input[name="deal"]')
    verified = form.locator('[name="verifiedOnly"]')

    def action(name):
        page.locator("summary").first.click()
        page.locator(f'.xp-card-menu [data-action="{name}"]').click()

    def current():
        action("deal")
        seed = int(deal.input_value())
        page.locator('dialog[open] [data-action="cancel-dialog"]').click()
        return seed

    def choose(seed):
        action("deal")
        deal.fill(str(seed))
        deal.press("Enter")
        expect(moves).to_have_text("步数：0")

    def check_deal(previous):
        expect(message).to_contain_text("保证可解")
        expect(moves).to_have_text("步数：0")
        seed = current()
        assert seed != previous
        assert page.evaluate("""async seed => {
            const {isVerifiedDeal} = await import('./verified-deals.js?v=' + window.CURRENT_APP_VERSION);
            const {draw, scoring} = JSON.parse(localStorage.getItem('stillplay-solitaire-options'));
            return isVerifiedDeal(seed, draw, scoring);
        }""", seed)
        return seed

    def dismiss(action):
        loss.locator(f'[data-action="loss-{action}"]').click()

    def submit():
        form.locator(".primary").click()

    # 旧设置、开启后立即重发、F2 和规则变化、关闭不打断、刷新后持久化。
    page.goto(url + "?deal=11")
    expect(page.locator(".ct-card")).to_have_count(52)
    action("options")
    expect(verified).not_to_be_checked()
    expect(form.locator('[name="timed"]')).not_to_be_checked()
    verified.check()
    submit()
    seed = check_deal(11)
    for _ in range(3):
        page.keyboard.press("F2")
        seed = check_deal(seed)
    for draw, scoring in [(1, "standard"), (1, "vegas"), (3, "vegas"), (3, "standard")]:
        action("options")
        form.locator(f'[name="draw"][value="{draw}"]').check()
        form.locator(f'[name="scoring"][value="{scoring}"]').check()
        submit()
        seed = check_deal(seed)
        page.keyboard.press("d")
        expect(page.locator('[data-pile-id="w"] .ct-card')).to_have_count(draw)
    action("options")
    verified.uncheck()
    submit()
    expect(moves).to_have_text("步数：1")
    assert current() == seed
    action("options")
    verified.check()
    submit()
    seed = check_deal(seed)
    page.goto(url)
    seed = check_deal(seed)
    page.reload()
    check_deal(seed)

    # 明确编号不被替换。验证第一次 Worker 消息、查看后不反复弹窗和变化后重新判定。
    choose(383)
    expect(loss).to_be_visible()
    expect(loss.locator("h2")).to_have_text("游戏失败")
    expect(loss.locator('[data-action="loss-undo"]')).to_be_disabled()
    dismiss("view")
    assert current() == 383
    page.keyboard.press("h")
    expect(message).to_contain_text("游戏失败")
    expect(loss).not_to_be_visible()
    page.keyboard.press("d")
    expect(loss).to_be_visible()
    dismiss("redeal")
    check_deal(383)

    # 保证可解局走错仍会失败。撤消回到有解局面，再次走错仍提示。
    action("options")
    form.locator('[name="draw"][value="1"]').check()
    form.locator('[name="scoring"][value="vegas"]').check()
    submit()
    choose(506156)
    expect(message).to_contain_text("保证可解")
    for i, step in enumerate("d d w:t1 t3:t1 d d d w:h0 d d w:h0 d w:t6 d d".split(), 1):
        if step == "d":
            page.keyboard.press("d")
        else:
            for pile in step.split(":"):
                page.locator(f'[data-pile-id="{pile}"] [tabindex="0"]').click()
        expect(moves).to_have_text(f"步数：{i}")
    page.keyboard.press("d")
    expect(loss).to_be_visible()
    dismiss("undo")
    expect(moves).to_have_text("步数：15")
    expect(loss).not_to_be_visible()
    page.keyboard.press("d")
    expect(loss).to_be_visible()
    dismiss("redeal")
    check_deal(506156)
    assert not errors, errors


if __name__ == "__main__":
    engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = getattr(pw, engine).launch(executable_path=os.getenv("BROWSER_PATH"))
        try:
            page = browser.new_page(viewport={"width": 784, "height": 555}, reduced_motion="reduce")
            test_ui(page, f"http://127.0.0.1:{server.server_port}/res/sites/solitaire/index.html")
            print(f"{engine}: 纸牌选项和失败对话框回归测试通过。")
        finally:
            browser.close()
            server.shutdown()
