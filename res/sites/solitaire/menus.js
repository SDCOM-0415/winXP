/** @type {OSGUITopLevelMenus} */
var menus = {
	"游戏(&G)": [
		{
			label: "发牌(&D)",
			shortcutLabel: "F2",
			ariaKeyShortcuts: "F2",
			action: ()=> { resetGame(); },
			description: "开始新游戏",
		},
		// Don't want to imply you can undo by showing this option
		// {
		// 	label: "&Undo",
		// 	shortcutLabel: "",
		// 	ariaKeyShortcuts: "",
		// 	enabled: false,
		// 	action: ()=> { undo(); },
		// 	description: "Undo last action",
		// },
		{
			label: "牌背图案(&C)...",
			shortcutLabel: "",
			ariaKeyShortcuts: "",
			enabled: false,
			action: ()=> {},
			description: "选择新的牌背图案",
		},
		{
			label: "选项(&O)...",
			shortcutLabel: "",
			ariaKeyShortcuts: "",
			enabled: false,
			action: ()=> {},
			description: "更改纸牌选项",
		},
		MENU_DIVIDER,
		{
			label: "退出(&X)",
			shortcutLabel: "",
			ariaKeyShortcuts: "",
			action: ()=> {
				if (window.parent !== window) {
					window.parent.postMessage({ action: "solitaire-exit" }, "*");
				} else {
					close();
				}
			},
			description: "退出纸牌",
		}
	],
	"帮助(&H)": [
		// {
		// 	label: "&Help Topics",
		// 	action: ()=> {
		// 		var show_help = window.show_help;
		// 		try {
		// 			show_help = parent.show_help;
		// 		} catch(e) {}
		// 		if (show_help === undefined) {
		// 			return alert("Help Topics only works when inside of the 98.js.org desktop.");
		// 		}
		// 		show_help({
		// 			title: "Solitaire Help",
		// 			contentsFile: "help/solitaire-help/solitaire.hhc",
		// 			root: "help/solitaire-help",
		// 		});
		// 	},
		// 	description: "Displays Help for the current task or command.",
		// },
		// or more detailedly:
		// {
		// 	label: "&Contents",
		// 	enabled: false,
		// 	action: ()=> {},
		// 	description: "Index of Solitaire help topics"
		// },
		// {
		// 	label: "&Search for Help on...",
		// 	enabled: false,
		// 	action: ()=> {},
		// 	description: "Search the Help Engine for a specific topic"
		// },
		// {
		// 	label: "&How to Use Help",
		// 	enabled: false,
		// 	action: ()=> {},
		// 	description: "Help using help"
		// },
		// MENU_DIVIDER,
		{
			label: "关于纸牌(&A)...",
			action: ()=> {
				alert("纸牌\n\n本地移植自 98.js.org 的 js-solitaire（MIT 许可），界面已汉化。");
			},
			description: "关于纸牌"
		},
	],
};

var go_outside_frame = false;
if(frameElement){
	try{
		if(parent.MenuBar){
			MenuBar = parent.MenuBar;
			go_outside_frame = true;
		}
	}catch(e){}
}
var menu_bar = new MenuBar(menus);
if (go_outside_frame) {
	frameElement.parentElement.insertBefore(menu_bar.element, frameElement);
} else {
	document.body.prepend(menu_bar.element);
}
