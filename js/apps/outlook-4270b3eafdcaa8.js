import { mountOutlookGateway } from "../outlookGateway.js";
import { openAppOptions } from "../appOptions.js";

export default (function() {
    const messages = {
        email1: {
            from: "Alex Carter <alex.carter@timetraveler.net>",
            subject: "Reborn XP 满满的 2002 年氛围！",
            date: "2025年12月15日",
            body: "嘿！我在 2025 年玩 Quenq.com 的 Windows XP 模拟器 Reborn XP，感觉就像回到了 2002 年！CRT 滤镜、拨号上网的刺耳声，还有 Outlook Express，满满的怀旧感。仿佛我正在 MSN 上聊天，或者在 Kazaa 上找 MP3。你一定要看看！<br><br>- Alex"
        },
        email2: {
            from: "Quensoft <support@quensoft.com>",
            subject: "欢迎使用 Outlook Express",
            date: "2002年12月14日",
            body: "欢迎使用 Outlook Express！在 Windows XP 上享受最佳的电子邮件体验。功能包括多个账户、HTML 邮件和通讯簿。今天就开始使用吧！<br><br>祝好，<br>Quenq 团队"
        },
        email3: {
            from: "Earthlink Support <support@earthlink.net>",
            subject: "12 月通讯",
            date: "2002年12月13日",
            body: "我们最新的 Earthlink 通讯来了！来看看节日期间的拨号上网优惠、XP 使用技巧和社区论坛。访问 earthlink.net 了解更多。<br><br>- Earthlink 团队"
        },
        email4: {
            from: "Doug Muder <doug@muder.com>",
            subject: "最近聚聚？",
            date: "2002年12月12日",
            body: "嘿！好久不见。Outlook Express 很酷，但我被连锁邮件淹没了——你看到那封关于免费 Xbox 的了吗？😅 这周末想在 Starbucks 喝杯咖啡吗？<br><br>- Doug"
        },
        email5: {
            from: "Sarah Lee <sarah.lee@email.com>",
            subject: "复古 Y2K 派对邀请",
            date: "2002年12月11日",
            body: "嘿！Y2K 虽然没掀起什么波澜，但我这周六要办一场复古 Y2K 派对！银色服装、荧光棒，还有 *NSYNC 风格的播放列表。我会带 PS2 来玩《铁拳》。你来吗？<br><br>- Sarah"
        },
        email6: {
            from: "Jenna Brooks <jenna.brooks@aol.com>",
            subject: "今晚 AIM 聊天？",
            date: "2002年12月10日",
            body: "嘿！今晚有空吗？9 点左右上 AOL Instant Messenger 聊聊吧。一直想怀旧聊聊天——也许计划一次寒假公路旅行？告诉我一声！<br><br>- Jenna"
        },
        email7: {
            from: "Netscape Support <support@netscape.net>",
            subject: "Netscape 7.0 发布了！",
            date: "2002年12月9日",
            body: "升级到 Netscape 7.0，享受更快、更流畅的网络体验。包含改进的邮件支持和弹窗拦截。在 netscape.com 下载！<br><br>- Netscape 团队"
        },
        email8: {
            from: "Mike Thompson <mike.thompson@yahoo.com>",
            subject: "Kazaa 还是 LimeWire？",
            date: "2002年12月8日",
            body: "伙计，Napster 没了，我在 Kazaa 和 LimeWire 之间纠结选哪个听音乐。Kazaa 歌曲更多，但 LimeWire 感觉更快。你在用哪个？回复我！<br><br>- Mike"
        },
        email9: {
            from: "Lisa Wong <lisa.wong@hotmail.com>",
            subject: "我的 Geocities 页面超酷！",
            date: "2002年12月7日",
            body: "刚发布了我的新 Geocities 网站！有旋转的 GIF、留言簿，还有一首《Sweet Child O' Mine》的 MIDI。访问 geocities.com/lisawong2002 并在留言簿留言吧！<br><br>- Lisa"
        },
        email10: {
            from: "Tom Harris <tom.harris@msn.com>",
            subject: "这周末局域网派对",
            date: "2002年12月6日",
            body: "嘿！周六办局域网派对。整晚玩《雷神之锤 III》和《反恐精英》。带上你的电脑和一些 Mountain Dew。你来吗？来的话回复你的 ICQ。<br><br>- Tom"
        },
        email11: {
            from: "Rachel Kim <rachel.kim@aol.com>",
            subject: "转发：好运连锁信！",
            date: "2002年12月5日",
            body: "好吧，我知道连锁邮件很傻，但这封承诺转发给 10 个人就会带来好运。我可不想招来霉运！😜 转发下去吧！<br><br>- Rachel"
        },
        email12: {
            from: "Chris Patel <chris.patel@compuserve.com>",
            subject: "新的 XP 主题？",
            date: "2002年12月4日",
            body: "嘿！发现一个超酷的 Windows XP 主题，能让它看起来像 Windows 95。有点复古但很简洁。想让我把文件发给你吗？另外，你还在用 ICQ 吗？<br><br>- Chris"
        },
        email13: {
            from: "Emily Chen <emily.chen@yahoo.com>",
            subject: "节日混音带计划",
            date: "2002年12月3日",
            body: "嘿！我正在刻一张节日混音 CD——想放一些 Blink-182、OutKast，也许还有 Avril Lavigne。有什么歌曲推荐吗？另外，想在商场交换 CD 吗？<br><br>- Emily"
        },
        email14: {
            from: "Brian Lee <brian.lee@hotmail.com>",
            subject: "拨号连接老是断！",
            date: "2002年12月2日",
            body: "唉，我的拨号连接每 20 分钟就断一次。AOL 快把我逼疯了。你有什么让连接保持更久的技巧吗？需要把这个游戏下载完！<br><br>- Brian"
        },
        email15: {
            from: "Kelly Nguyen <kelly.nguyen@aol.com>",
            subject: "哈利·波特游戏之夜",
            date: "2002年12月1日",
            body: "嘿！我买了新的哈利·波特 PC 游戏，太棒了。周五想来我家玩游戏吗？我们还可以玩《模拟人生》。告诉我一声！<br><br>- Kelly"
        },
        email16: {
            from: "Mark Davis <mark.davis@msn.com>",
            subject: "《双塔奇兵》热潮！",
            date: "2002年12月1日",
            body: "伙计，《指环王：双塔奇兵》快上映了！计划首映之夜去影院。你想一起去吗？另外，在 Geocities 上发现了一个超酷的《指环王》粉丝站。<br><br>- Mark"
        },
        email17: {
            from: "Tina Rodriguez <tina.rodriguez@yahoo.com>",
            subject: "有人用 WebTV 吗？",
            date: "2002年12月2日",
            body: "嘿！我表哥买了台 WebTV，有点酷但超级慢。你试过吗？我在考虑继续用我的 PC 上网。你的配置是什么样的？<br><br>- Tina"
        },
        email18: {
            from: "Greg Wilson <greg.wilson@earthlink.net>",
            subject: "Winamp 皮肤大集合",
            date: "2002年12月3日",
            body: "嘿！发现一个有几百个 Winamp 皮肤的网站。有一个看起来像复古手提音响的。想让我发一些给你吗？另外，你去局域网派对吗？<br><br>- Greg"
        },
        email19: {
            from: "Amanda Brooks <amanda.brooks@hotmail.com>",
            subject: "Petz 4 锦标赛？",
            date: "2002年12月4日",
            body: "嘿！我和几个朋友这周末要办 Petz 4 锦标赛——虚拟猫狗大对决！想参加吗？超土但很好玩。😄<br><br>- Amanda"
        },
        email20: {
            from: "Steve Park <steve.park@aol.com>",
            subject: "《黑客帝国2》预告片！",
            date: "2002年12月5日",
            body: "嘿，《黑客帝国2：重装上阵》的预告片刚在网上发布！用我的 56k 下载了好久，但值了。想这周末在 AIM 上一起看吗？<br><br>- Steve"
        }
    };
    // 未连接时显示本地示例。真实邮箱的状态由窗口单独管理，不写入示例存储。
    const mailbox = new EventTarget();
    const folders = { inbox: "收件箱", sent: "已发送邮件", deleted: "已删除邮件", drafts: "草稿" };
    function deletedIds(key) {
        try {
            const ids = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(ids)) return new Set(ids.filter(id => Object.hasOwn(messages, id)));
        } catch {}
        return new Set();
    }
    return {
        _template: null,
        _firstLaunch: true,
        setup: async function() {
            this._template = document.createElement("template");
            this._template.innerHTML = `
<appcontentholder class="outlook-container" style="padding: 0px !important;">
    <style>
    .outlook-container { display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; }
    .outlook-container [hidden] { display: none !important; }
    .outlook-toolbar { flex-shrink: 0; padding: 4px 2px; border-bottom: 1px solid #c0c0c0; display: flex; flex-wrap: wrap; gap: 1px; }
    .outlook-container winbutton[aria-disabled="true"] { pointer-events: none; }
    .outlook-toolbar winbutton { min-width: 56px; }
    .outlook-find { display: flex; align-items: center; gap: 5px; padding: 3px 6px; border-bottom: 1px solid var(--3dLightShade); }
    .outlook-find label { display: flex; align-items: center; flex: 1; gap: 4px; white-space: nowrap; }
    .outlook-find input { flex: 1; min-width: 50px; }
    .outlook-main-content { display: flex; flex: 1; min-height: 0; overflow: hidden; }
    .outlook-left-pane { overflow: auto; width: 200px; min-width: 150px; flex-shrink: 0; display: flex; flex-direction: column; padding: 10px; }
    .outlook-left-pane .folder-list, .outlook-left-pane .contact-list { list-style: none; margin: 0; padding: 0; }
    .outlook-left-pane .folder-list li, .outlook-left-pane .contact-list li { padding: 3px 5px; cursor: var(--xp-cursor-default, default); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .outlook-left-pane .folder-list li:hover, .outlook-left-pane .contact-list li:hover { background-color: #e0e0e0; }
    .outlook-left-pane .folder-list li.active { background-color: #316ac5; color: white; }
    .outlook-right-pane { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: auto; padding: 10px; }
    .outlook-container grouper { box-sizing: border-box; }
    .outlook-right-pane > grouper { display: flex; flex-direction: column; margin-bottom: 15px; }
    .outlook-right-pane > .outlook-email-list-grouper { min-height: 100px; flex-shrink: 0; margin-bottom: 15px; }
    .outlook-right-pane > .outlook-email-preview-grouper { flex: 1; min-height: 110px; }
    .outlook-right-pane > .outlook-email-list-grouper scrollbox { flex-grow: 1; max-height: 100px; overflow-y: auto; }
    .outlook-right-pane > .outlook-email-preview-grouper scrollbox { flex: 1; min-height: 0; overflow: auto; }
    .outlook-container.no-preview .outlook-email-list-grouper { flex: 1; }
                .outlook-container.no-preview .outlook-email-list-grouper scrollbox { min-height: 0; max-height: none; flex: 1; }
    .outlook-email-list-grouper ul { list-style: none; margin: 0; padding: 0; }
    .outlook-email-list-grouper li { padding: 3px 5px; border-bottom: 1px solid #e0e0e0; cursor: var(--xp-cursor-default, default); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .outlook-email-list-grouper li:hover { background-color: #f0f0f0; }
    .outlook-email-list-grouper li.active { background-color: #316ac5; color: white; }
    .outlook-email-preview-content {
        padding: 5px;
        font-size: 12px;
        font-family: Tahoma, sans-serif; /* Changed to Tahoma */
    }
    .outlook-email-preview-content h3 { margin-top: 0; font-size: 1.1em; }
    .outlook-info-section { flex-shrink: 0; display: flex; gap: 5px; }
    .outlook-info-section > grouper { flex: 1; min-width: 0; }
    .outlook-info-section ul { padding-left: 20px; margin-top: 5px; margin-bottom: 5px; }
    .outlook-info-section p { margin-top: 5px; margin-bottom: 5px; }
    .oe-route { margin: 0 4px 3px; padding: 4px 8px; background: #ffffe1; color: #000; border: 1px solid #aca899; }
    .oe-status { display: flex; align-items: center; gap: 4px; padding: 2px 4px; border-top: 1px solid var(--3dLightShade); }
    .oe-status > span { flex: 1; min-width: 0; border: 1px inset var(--3dHighlight); padding: 3px 5px; }
    .oe-status > span, .outlook-live grouperheading, .oe-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .outlook-live .outlook-info-section, .outlook-live .outlook-left-pane > br, .outlook-live .outlook-left-pane > grouper:last-child { display: none; }
    .outlook-live .outlook-left-pane > grouper { display: flex; flex-direction: column; min-height: 100%; height: auto; }
    .outlook-live .folder-list { flex: 1; background: white; border: 1px inset; }
    .outlook-live .outlook-email-list-grouper scrollbox { max-height: 150px; }
    .outlook-live .outlook-email-preview-content { overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
    .outlook-live .outlook-email-list-grouper li { display: grid; grid-template-columns: 29% 1fr auto; gap: 8px; }
    .outlook-live li.unread { font-weight: bold; }
    .outlook-live .oe-text { white-space: pre-wrap; }
    .outlook-live .oe-inline { display: block; max-width: 100%; height: auto; }
    .outlook-live .outlook-email-preview-content h3 { margin-bottom: 4px; }
    .oe-reading-controls { display: flex; gap: 4px; padding: 3px 0 0; }
    .oe-preview-files { max-height: 90px; overflow: auto; }
    .outlook-live .oe-rich { display: block; width: 100%; height: clamp(155px, 24vh, 360px); background: white; border: 0; }
    .oe-file { display: flex; gap: 4px; align-items: center; }
    .oe-file winbutton { flex: none; }
    .oe-dialog { display: block; padding: 12px; max-height: calc(100vh - 100px); overflow: auto; }
    .oe-dialog [hidden] { display: none !important; }
    .oe-dialog label { display: grid; align-items: center; grid-template-columns: 96px 1fr; margin: 8px 0; gap: 3px; }
    .oe-dialog p { margin: 8px 0; line-height: 1.5; }
    .oe-dialog input, .oe-dialog textarea { box-sizing: border-box; min-width: 0; width: 100%; border: 1px solid #7f9db9; background: white; color: black; font: inherit; padding: 3px; margin: 0; }
    .oe-dialog textarea { height: clamp(100px, 24vh, 225px); resize: vertical; user-select: text; -webkit-user-select: text; }
    .oe-dialog .oe-files { max-height: 90px; overflow-y: auto; }
    .oe-dialog .oe-file bdi { flex: 1; }
    .oe-dialog .oe-actions { text-align: right; border-top: 1px solid var(--3dLightShade); padding-top: 7px; margin-top: 10px; }
    .oe-dialog .oe-banner { background: white; margin: -12px -12px 12px; padding: 10px 12px; border-bottom: 1px solid var(--3dLightShade); }
    .oe-dialog .oe-progress { border: 1px inset; background: white; height: 12px; overflow: hidden; }
    .oe-dialog .oe-progress::before { content: ""; display: block; width: 28%; height: 100%; background: repeating-linear-gradient(90deg,#43b82a 0 8px,white 8px 10px); animation: oe-busy 1.3s linear infinite; }
    @keyframes oe-busy { from { transform: translateX(-100%); } to { transform: translateX(360%); } }
    @media (prefers-reduced-motion: reduce) { .oe-dialog .oe-progress::before { animation: none; } }
</style>

    <appnavigation>
        <ul class="appmenus">
            <li>文件
                <ul class="submenu">
                    <li data-mail="compose" class="disabled" aria-disabled="true"><span>新建</span></li>
                    <li class="disabled" aria-disabled="true"><span>打开</span></li>
                    <li class="disabled" aria-disabled="true"><span>保存</span></li>
                    <li class="divider"></li>
                    <li data-action="outlook-exit"><span>退出</span></li>
                </ul>
            </li>
            <li>编辑
                <ul class="submenu">
                    <li class="disabled" aria-disabled="true"><span>剪切</span></li>
                    <li class="disabled" aria-disabled="true"><span>复制</span></li>
                    <li class="disabled" aria-disabled="true"><span>粘贴</span></li>
                    <li class="divider"></li>
                    <li data-action="outlook-find"><span>搜索邮件...</span></li>
                </ul>
            </li>
            <li>查看
                <ul class="submenu">
                    <li data-action="outlook-show-all"><span>显示所有邮件</span></li>
                    <li data-action="outlook-layout"><span>布局...</span></li>
                </ul>
            </li>
            <li>工具
                <ul class="submenu">
                    <li data-mail="sync" class="disabled" aria-disabled="true">发送和接收(S)</li>
                    <li class="disabled" aria-disabled="true">全部同步(Y)</li>
                    <li class="divider"></li>
                    <li data-action="outlook-address"><span>通讯簿...</span></li>
                    <li class="disabled" aria-disabled="true">将发件人添加到通讯簿(D)</li>
                    <li class="disabled" aria-disabled="true">邮件规则(R)</li>
                    <li class="divider"></li>
                    <li data-mail="account">帐户(A)...</li>
                    <li class="divider"></li>
                    <li data-action="outlook-options"><span>选项(O)...</span></li>
                </ul>
            </li>
            <li>邮件
                <ul class="submenu">
                    <li data-mail="compose" class="disabled" aria-disabled="true"><span>新邮件</span></li>
                    <li data-mail="reply" class="disabled" aria-disabled="true"><span>答复</span></li>
                    <li data-mail="forward" class="disabled" aria-disabled="true"><span>转发</span></li>
                </ul>
            </li>
            <li>帮助
                <ul class="submenu">
                    <li class="disabled" aria-disabled="true"><span>帮助主题</span></li>
                    <li class="divider"></li>
                    <li data-action="about"><span>关于 Outlook Express</span></li>
                </ul>
            </li>
        </ul>
        <navflag></navflag>
    </appnavigation>

    <div class="outlook-toolbar">
        <winbutton role="button" tabindex="0" data-mail="account"><btnopt>帐户...</btnopt></winbutton>
        <winbutton role="button" data-mail="sync" class="disabled" aria-disabled="true"><btnopt>发送/接收</btnopt></winbutton>
        <winbutton role="button" data-mail="compose" class="disabled" aria-disabled="true"><btnopt>创建邮件</btnopt></winbutton>
        <winbutton role="button" data-mail="reply" class="disabled" aria-disabled="true"><btnopt>答复</btnopt></winbutton>
        <winbutton role="button" data-mail="replyAll" class="disabled" aria-disabled="true"><btnopt>全部答复</btnopt></winbutton>
        <winbutton role="button" data-mail="forward" class="disabled" aria-disabled="true"><btnopt>转发</btnopt></winbutton>
        <winbutton role="button" class="disabled" aria-disabled="true"><btnopt>打印</btnopt></winbutton>
        <winbutton role="button" tabindex="0" data-action="outlook-move"><btnopt>删除</btnopt></winbutton>
        <winbutton role="button" tabindex="0" data-action="outlook-address" title="打开通讯簿"><btnopt>地址</btnopt></winbutton>
        <winbutton role="button" tabindex="0" data-action="outlook-preview" title="显示或隐藏邮件预览窗格"><btnopt>预览</btnopt></winbutton>
        <winbutton role="button" tabindex="0" data-action="outlook-find" aria-expanded="false" title="在当前文件夹中搜索邮件"><btnopt>搜索</btnopt></winbutton>
    </div>
    <div class="outlook-find" role="search" aria-label="搜索本地邮件" hidden>
        <label><span>搜索当前文件夹：</span><input type="text" placeholder="发件人、主题或正文"></label>
        <span role="status"></span>
        <winbutton role="button" tabindex="0" data-action="outlook-clear"><btnopt>清除</btnopt></winbutton>
        <winbutton role="button" tabindex="0" data-action="outlook-end-find"><btnopt>关闭</btnopt></winbutton>
    </div>
    <div class="outlook-main-content">
        <div class="outlook-left-pane xp-scroll">
            <grouper><grouperHeading>文件夹</grouperHeading><ul class="folder-list" data-live-folders hidden></ul><ul class="folder-list" id="outlookFolderTree"><li data-folder="inbox" class="active">  收件箱</li><li data-folder="sent">  已发送邮件</li><li data-folder="deleted">  已删除邮件</li><li data-folder="drafts">  草稿</li></ul></grouper>
            <br>
            <grouper><grouperHeading>联系人</grouperHeading><ul class="contact-list" id="outlookContactList"><li>Alex Carter</li><li>Sarah Lee</li><li>Jenna Brooks</li><li>Mike Thompson</li></ul></grouper>
        </div>
        <div class="outlook-right-pane xp-scroll">
            <grouper class="outlook-email-list-grouper"><grouperHeading id="emailListHeader">收件箱</grouperHeading><scrollbox class="xp-scroll"><ul id="outlookEmailListUL"></ul></scrollbox></grouper>
            <grouper class="outlook-email-preview-grouper"><grouperHeading id="emailPreviewHeader">预览</grouperHeading><scrollbox class="xp-scroll"><div class="outlook-email-preview-content" id="outlookEmailPreviewContent"><p>选择一封邮件进行阅读。</p></div></scrollbox></grouper>
            <div class="outlook-info-section">
                <grouper><grouperHeading>Microsoft Outlook Express</grouperHeading><p>满足您所有消息传递需求的解决方案</p><ul><li>电子邮件和新闻组</li><li>多个账户和标识</li><li>HTML 邮件支持</li><li>通讯簿和目录服务</li></ul></grouper>
                <grouper><grouperHeading>InfoBeat</grouperHeading><p>不再需要浏览、搜索和筛选！InfoBeat 会将个性化新闻直接发送到您的电子邮箱。现在就添加您的 Outlook Express 账户吧！</p></grouper>
            </div>
        </div>
    </div>
    <div class="oe-route" role="status" hidden>已切换到免费备用网关（只读）。发送、标记和删除只通过主网关，不会自动重试。</div>
    <div class="oe-status">
        <span role="status">本地示例邮件。点“帐户...”可连接真实邮箱。</span>
        <div hidden>
            <winbutton role="button" data-mail="seen"><btnopt>标为已读</btnopt></winbutton>
            <winbutton role="button" data-mail="prev"><btnopt>上一页</btnopt></winbutton>
            <span data-page></span>
            <winbutton role="button" data-mail="next"><btnopt>下一页</btnopt></winbutton>
        </div>
    </div>
</appcontentholder>`;
        },
        start: async function() {
            var o = this._template.content.firstElementChild.cloneNode(!0),
                t = wm.createNewWindow("outlook", o);
            wm._windows[t].style = "", wm.setIcon(t, "outlook.png"), wm.setCaption(t, "Outlook Express 6"), wm.setSize(t, "800", "600"), wm.setDialog(t), wm.focusWindow(t);
            // 冷启动时只在当前窗口等待图标就绪，不延迟建窗，也不遮挡后开的程序。
            if (this._firstLaunch) {
                this._firstLaunch = false;
                const icon = wm._windows[t].querySelector("appheader > img");
                if (icon && !icon.complete) {
                    const splash = document.createElement("div");
                    splash.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:400px;height:247px;background:url('res/ui/outlook/splash.png') center no-repeat;pointer-events:none;z-index:1";
                    o.append(splash);
                    const hide = () => splash.remove();
                    icon.addEventListener("load", hide, { once: true });
                    icon.addEventListener("error", hide, { once: true });
                    setTimeout(hide, 500);
                }
            }
            const tree = o.querySelector("#outlookFolderTree");
            const list = o.querySelector("#outlookEmailListUL");
            const preview = o.querySelector("#outlookEmailPreviewContent");
            const previewTitle = o.querySelector("#emailPreviewHeader");
            const heading = o.querySelector("#emailListHeader");
            const moveButton = o.querySelector('[data-action="outlook-move"]');
            const previewButton = o.querySelector('[data-action="outlook-preview"]');
            const preferences = `user_${shell._currentUser}.outlook.`;
            const contacts = o.querySelector("#outlookContactList");
            const panes = {
                contacts: contacts.closest("grouper"),
                preview: o.querySelector(".outlook-email-preview-grouper"),
                info: o.querySelector(".outlook-info-section")
            };
            function showPanes() {
                for (const [name, pane] of Object.entries(panes)) {
                    pane.hidden = localStorage.getItem(preferences + name) === "false";
                }
                o.classList.toggle("no-preview", panes.preview.hidden);
                previewButton.setAttribute("aria-pressed", String(!panes.preview.hidden));
            }
            showPanes();
            previewButton.onclick = () => {
                localStorage.setItem(preferences + "preview", String(panes.preview.hidden));
                showPanes();
            };
            o.addEventListener("keydown", event => {
                const button = event.target.closest('winbutton[role="button"]');
                if (!button || button.classList.contains("disabled") || !["Enter", " "].includes(event.key)) return;
                event.preventDefault();
                if (!event.repeat) button.click();
            });
            const options = () => openAppOptions(t, {
                title: "选项",
                unavailableTabs: ["阅读", "回执", "发送", "撰写", "签名", "拼写检查", "安全", "连接", "维护"],
                content: `<grouper>
                    <grouperHeading>窗口布局</grouperHeading>
                    <div>选择要在 Outlook Express 中显示的项目。</div>
                    <form><ul>
                        <li><label><input type="checkbox" name="contacts"><span>显示联系人</span></label></li>
                        <li><label><input type="checkbox" name="preview"><span>显示邮件预览窗格</span></label></li>
                        <li><label><input type="checkbox" name="info"><span>显示底部信息栏</span></label></li>
                    </ul></form>
                </grouper>`,
                init(holder) {
                    for (const input of holder.querySelectorAll("input")) input.checked = !panes[input.name].hidden;
                },
                save(holder) {
                    for (const input of holder.querySelectorAll("input")) {
                        localStorage.setItem(preferences + input.name, String(input.checked));
                    }
                    showPanes();
                    return true;
                }
            });
            o.querySelector('[data-action="outlook-exit"]').onclick = () => wm.closeWindow(t);
            o.querySelector('[data-action="outlook-options"]').onclick = options;
            o.querySelector('[data-action="outlook-layout"]').onclick = options;
            for (const address of o.querySelectorAll('[data-action="outlook-address"]')) {
                address.onclick = () => {
                    if (address.classList.contains("disabled")) return;
                    const list = document.createElement("appcontentholder");
                    list.innerHTML = '<grouper style="width:auto;margin-top:8px"><grouperHeading>联系人</grouperHeading><ul></ul></grouper>';
                    list.querySelector("ul").replaceChildren(...Array.from(contacts.children, item => item.cloneNode(true)));
                    const id = wm.createNewWindow("outlook-address-book", list, {
                        parent: t, noTaskbarButton: true, messageDialog: true
                    });
                    wm.setDialog(id);
                    wm.setIcon(id, "outlook.png");
                    wm.setCaption(id, "通讯簿");
                    wm.setSize(id, 270, "auto");
                    const win = wm._windows[id];
                    dialogHandler.centerWindow(win, wm._windows[t]);
                    win.tabIndex = -1;
                    win.focus();
                    win.onkeydown = event => {
                        if (event.key === "Escape") wm.closeWindow(id);
                    };
                };
            }

            const findBar = o.querySelector(".outlook-find");
            const findInput = findBar.querySelector("input");
            const findButton = o.querySelector('winbutton[data-action="outlook-find"]');
            function showFind(show) {
                findBar.hidden = !show;
                findButton.setAttribute("aria-expanded", String(show));
                if (show) {
                    findInput.focus();
                    findInput.select();
                } else {
                    findInput.value = "";
                    renderMessages();
                    list.querySelector(".active")?.scrollIntoView({ block: "nearest" });
                    findButton.focus();
                }
            }
            for (const trigger of o.querySelectorAll('[data-action="outlook-find"]')) {
                trigger.onclick = () => showFind(true);
            }
            findInput.oninput = () => {
                list.closest("scrollbox").scrollTop = 0;
                renderMessages();
            };
            findBar.onkeydown = event => {
                if (event.isComposing) return;
                if (event.key === "Escape") {
                    event.preventDefault();
                    showFind(false);
                } else if (event.key === "Enter" && event.target === findInput) {
                    event.preventDefault();
                    renderMessages();
                }
            };
            o.querySelector('[data-action="outlook-clear"]').onclick = () => {
                findInput.value = "";
                renderMessages();
                findInput.focus();
            };
            for (const button of o.querySelectorAll('[data-action="outlook-end-find"], [data-action="outlook-show-all"]')) {
                button.onclick = () => showFind(false);
            }
            const deletedKey = preferences + "deletedSamples";
            let currentFolder = "inbox";
            let selectedId = null;
            function selectMessage(id) {
                selectedId = id;
                const message = messages[id];
                for (const row of list.children) row.classList.toggle("active", row.dataset.emailId === id);
                moveButton.classList.toggle("disabled", !message);
                moveButton.setAttribute("aria-disabled", String(!message));
                moveButton.tabIndex = message ? 0 : -1;
                previewTitle.textContent = message ? "主题：" + message.subject : "预览";
                preview.closest("scrollbox").scrollTop = 0;
                if (!message) {
                    preview.textContent = "没有可预览的邮件。";
                    return;
                }
                preview.innerHTML = "<p><strong>发件人：</strong></p><p><strong>日期：</strong></p><hr><p></p>";
                const [from, date, body] = preview.querySelectorAll("p");
                from.append(message.from);
                date.append(message.date);
                body.style.whiteSpace = "pre-wrap";
                body.textContent = message.body.replace(/<br>/gi, "\n");
            }
            function renderMessages() {
                if (live.connected) return live.render();
                const deleted = deletedIds(deletedKey);
                tree.querySelector('[data-folder="deleted"]').textContent = "  已删除邮件" + (deleted.size ? ` (${deleted.size})` : "");
                const inTrash = currentFolder === "deleted";
                moveButton.querySelector("btnopt").textContent = inTrash ? "还原" : "删除";
                moveButton.title = inTrash ? "移回收件箱" : "移到已删除邮件";
                const query = findInput.value.trim().toLowerCase();
                const ids = Object.keys(messages).filter(id => {
                    if (inTrash ? !deleted.has(id) : currentFolder !== "inbox" || deleted.has(id)) return false;
                    if (!query) return true;
                    const { from, subject, body } = messages[id];
                    return [from, subject, body.replace(/<br>/gi, " ")].some(value => value.toLowerCase().includes(query));
                });
                findBar.querySelector('[role="status"]').textContent = `${ids.length} 封邮件`;
                heading.textContent = folders[currentFolder];
                list.replaceChildren(...ids.map(id => {
                    const row = document.createElement("li");
                    const message = messages[id];
                    row.dataset.emailId = id;
                    row.textContent = `发件人：${message.from.split("<")[0].trim()} - ${message.subject}`;
                    return row;
                }));
                if (!ids.length) list.textContent = query ? "未找到匹配的邮件。" : "此文件夹中没有邮件。";
                selectMessage(ids.includes(selectedId) ? selectedId : ids[0] || null);
            }
            moveButton.onclick = () => {
                if (live.connected) return live.remove();
                if (!selectedId) return;
                const deleted = deletedIds(deletedKey);
                if (currentFolder === "deleted") deleted.delete(selectedId);
                else if (currentFolder === "inbox") deleted.add(selectedId);
                else return;
                try {
                    localStorage.setItem(deletedKey, JSON.stringify([...deleted]));
                } catch {
                    xpAlert("无法保存本地邮件更改，请检查浏览器存储空间。", "Outlook Express", "error");
                    return;
                }
                mailbox.dispatchEvent(new CustomEvent("change", { detail: deletedKey }));
            };
            const refresh = event => {
                if (event.detail === deletedKey) renderMessages();
            };
            mailbox.addEventListener("change", refresh);
            wm._windows[t].addEventListener("wm:windowClosed", () => mailbox.removeEventListener("change", refresh), { once: true });
            tree.addEventListener("click", event => {
                const folder = event.target.closest("[data-folder]");
                if (!folder || currentFolder === folder.dataset.folder) return;
                tree.querySelector(".active")?.classList.remove("active");
                folder.classList.add("active");
                currentFolder = folder.dataset.folder;
                list.closest("scrollbox").scrollTop = 0;
                renderMessages();
            });
            list.addEventListener("click", event => {
                const row = event.target.closest("[data-email-id]");
                if (row) selectMessage(row.dataset.emailId);
            });
            o.querySelector('[data-action="about"]').addEventListener("click", () => {
                apps.load("winver").then(e => {
                    e && "function" == typeof e.start && e.start({
                        appName: "Microsoft Outlook Express",
                        dialogTitle: "Outlook Express",
                        appIconPath: "outlook.png",
                        headerIconPath: "res/icons/outlook.png"
                    })
                })
            });
            const live = mountOutlookGateway(o, t, renderMessages);
            renderMessages();
            return t;
        }
    };
})();