(()=> {

const looksLikeChrome = !!(window.chrome && (window.chrome.loadTimes || window.chrome.csi));

const postWallpaperRequest = (mode) => {
    if (window.jspaint_main_canvas_element && window.jspaint_parent_origin) {
        try {
            const imageDataUrl = window.jspaint_main_canvas_element.toDataURL("image/png");
            parent.postMessage({
                xpPaintAction: 'requestSetWallpaper',
                imageDataUrl: imageDataUrl,
                wallpaperMode: mode
            }, window.jspaint_parent_origin);
        } catch (e) {
            console.error("XP Paint: Error getting canvas data for wallpaper:", e);
            if (typeof show_error_message === 'function') { // jspaint's internal error display
                show_error_message("Could not get image data to set as wallpaper.");
            }
        }
    } else {
        console.error("XP Paint menus: Canvas or PARENT_ORIGIN not available for Set Wallpaper.");
    }
};

window.menus = {
        "文件(&F)": [
                {
                        item: "新建(&N)",
                        shortcut: "Ctrl+Alt+N",
                        speech_recognition: [],
                        action: ()=> {
                                if (window.jspaint_parent_origin) parent.postMessage({ xpPaintAction: 'requestNewFromPaint' }, window.jspaint_parent_origin);
                                else console.error("XP Paint menus: PARENT_ORIGIN not set for New");
                        },
                        description: "Creates a new document.",
                },
                {
                        item: "打开(&O)",
                        shortcut: "Ctrl+O",
                        speech_recognition: [],
                        action: ()=> {
                                if (window.jspaint_parent_origin) parent.postMessage({ xpPaintAction: 'requestOpenFromPaint' }, window.jspaint_parent_origin);
                                else console.error("XP Paint menus: PARENT_ORIGIN not set for Open");
                        },
                        description: "Opens an existing document.",
                },
                {
                        item: "保存(&S)",
                        shortcut: "Ctrl+S",
                        speech_recognition: [],
                        action: ()=> {
                                if (window.jspaint_main_canvas_element && window.jspaint_parent_origin && typeof window.current_file_name !== 'undefined') {
                                        const imageDataUrl = window.jspaint_main_canvas_element.toDataURL("image/png");
                                        const currentFileName = window.current_file_name || "untitled.png";
                                        parent.postMessage({
                                                xpPaintAction: 'requestSave',
                                                imageDataUrl: imageDataUrl,
                                                fileName: currentFileName
                                        }, window.jspaint_parent_origin);
                                } else {
                                        console.error("XP Paint menus: main_canvas, PARENT_ORIGIN or current_file_name not available for Save");
                                }
                        },
                        description: "Saves the active document.",
                },
                {
                        item: "另存为(&A)",
                        shortcut: "Ctrl+Shift+S",
                        speech_recognition: [],
                        action: ()=> {
                                if (window.jspaint_main_canvas_element && window.jspaint_parent_origin && typeof window.current_file_name !== 'undefined') {
                                        const imageDataUrl = window.jspaint_main_canvas_element.toDataURL("image/png");
                                        const currentFileName = window.current_file_name || "untitled.png";
                                        parent.postMessage({
                                                xpPaintAction: 'requestSaveAs',
                                                imageDataUrl: imageDataUrl,
                                                fileName: currentFileName
                                        }, window.jspaint_parent_origin);
                                } else {
                                         console.error("XP Paint menus: main_canvas, PARENT_ORIGIN or current_file_name not available for Save As");
                                }
                        },
                        description: "Saves the active document with a new name.",
                },
                MENU_DIVIDER,
                {
                        item: "打印预览(&V)",
                        speech_recognition: [],
                        action: ()=> {
                                print();
                        },
                        description: "Prints the active document and sets printing options.",
                },
                {
                        item: "打印(&P)",
                        shortcut: "Ctrl+P",
                        speech_recognition: [],
                        action: ()=> {
                                print();
                        },
                        description: "Prints the active document and sets printing options.",
                },
                MENU_DIVIDER,
                {
                        item: "设置为墙纸（平铺）(&W)",
                        speech_recognition: [],
                        action: ()=> { postWallpaperRequest('tile'); },
                        description: "Tiles this bitmap as the desktop background.",
                },
                {
                        item: "设置为墙纸（居中）(&C)",
                        speech_recognition: [],
                        action: ()=> { postWallpaperRequest('center'); },
                        description: "Centers this bitmap as the desktop background.",
                },
                {
                        item: "设置为墙纸（拉伸）(&T)",
                        speech_recognition: [],
                        action: ()=> { postWallpaperRequest('stretch'); },
                        description: "Stretches this bitmap to fit the desktop background.",
                },
                MENU_DIVIDER,
                {
                        item: "退出(&X)",
                        speech_recognition: [],
                        action: ()=> {
                                if (window.jspaint_parent_origin) parent.postMessage({ xpPaintAction: 'requestExitFromPaint' }, window.jspaint_parent_origin);
                                else console.error("XP Paint menus: PARENT_ORIGIN not set for Exit");
                        },
                        description: "Quits Paint.",
                }
        ],
        "编辑(&E)": [
                {
                        item: "撤销(&U)",
                        shortcut: "Ctrl+Z",
                        speech_recognition: [],
                        enabled: () => typeof undos !== 'undefined' && undos.length >= 1,
                        action: ()=> { if(typeof undo === 'function') undo(); },
                        description: "Undoes the last action.",
                },
                {
                        item: "重复(&R)",
                        shortcut: "F4",
                        speech_recognition: [],
                        enabled: () => typeof redos !== 'undefined' && redos.length >= 1,
                        action: ()=> { if(typeof redo === 'function') redo(); },
                        description: "Redoes the previously undone action.",
                },
               
                MENU_DIVIDER,
                {
                        item: "剪切(&T)",
                        shortcut: "Ctrl+X",
                        speech_recognition: [],
                        enabled: () => typeof selection !== 'undefined' && !!selection,
                        action: ()=> { if(typeof edit_cut === 'function') edit_cut(true); },
                        description: "Cuts the selection and puts it on the Clipboard.",
                },
                {
                        item: "复制(&C)",
                        shortcut: "Ctrl+C",
                        speech_recognition: [],
                        enabled: () => typeof selection !== 'undefined' && !!selection,
                        action: ()=> { if(typeof edit_copy === 'function') edit_copy(true); },
                        description: "Copies the selection and puts it on the Clipboard.",
                },
                {
                        item: "粘贴(&P)",
                        shortcut: "Ctrl+V",
                        speech_recognition: [],
                        enabled: () => true,
                        action: ()=> { if(typeof edit_paste === 'function') edit_paste(true); },
                        description: "Inserts the contents of the Clipboard.",
                },
                {
                        item: "清除选定内容(&L)",
                        shortcut: "Del",
                        speech_recognition: [],
                        enabled: () => typeof selection !== 'undefined' && !!selection,
                        action: ()=> { if(typeof delete_selection === 'function') delete_selection(); },
                        description: "Deletes the selection.",
                },
                {
                        item: "全选(&A)",
                        shortcut: "Ctrl+A",
                        speech_recognition: [],
                        action: ()=> { if(typeof select_all === 'function') select_all(); },
                        description: "Selects everything.",
                },
                MENU_DIVIDER,
                {
                        item: "复制到(&O)...",
                        speech_recognition: [],
                        enabled: () => typeof selection !== 'undefined' && !!selection,
                        action: ()=> { if(typeof save_selection_to_file === 'function') save_selection_to_file(); },
                        description: "Copies the selection to a file.",
                },
                {
                        item: "粘贴来源(&F)...",
                        speech_recognition: [],
                        action: ()=> { if(typeof paste_from_file_select_dialog === 'function') paste_from_file_select_dialog(); },
                        description: "Pastes a file into the selection.",
                }
        ],
        "查看(&V)": [
                {
                        item: "工具箱(&T)",
                        speech_recognition: [],
                        checkbox: {
                                toggle: ()=> { if(typeof $toolbox !== 'undefined') $toolbox.toggle(); },
                                check: () => typeof $toolbox !== 'undefined' && $toolbox.is(":visible"),
                        },
                        description: "Shows or hides the tool box.",
                },
                {
                        item: "颜料盒(&C)",
                        speech_recognition: [],
                        checkbox: {
                                toggle: ()=> { if(typeof $colorbox !== 'undefined') $colorbox.toggle(); },
                                check: () => typeof $colorbox !== 'undefined' && $colorbox.is(":visible"),
                        },
                        description: "Shows or hides the color box.",
                },
                {
                        item: "状态栏(&S)",
                        speech_recognition: [],
                        checkbox: {
                                toggle: ()=> { if(typeof $status_area !== 'undefined') $status_area.toggle(); },
                                check: () => typeof $status_area !== 'undefined' && $status_area.is(":visible"),
                        },
                        description: "Shows or hides the status bar.",
                },
                {
                        item: "文字工具栏(&E)",
                        speech_recognition: [],
                        enabled: false,
                        checkbox: {},
                        description: "Shows or hides the text toolbar.",
                },
                MENU_DIVIDER,
                {
                        item: "缩放(&Z)",
                        submenu: [
                                {
                                        item: "常规尺寸(&N)",
                                        speech_recognition: [],
                                        description: "Zooms the picture to 100%.",
                                        enabled: () => typeof magnification !== 'undefined' && magnification !== 1,
                                        action: ()=> { if(typeof set_magnification === 'function') set_magnification(1); },
                                },
                                {
                                        item: "大尺寸(&L)",
                                        speech_recognition: [],
                                        description: "Zooms the picture to 400%.",
                                        enabled: () => typeof magnification !== 'undefined' && magnification !== 4,
                                        action: ()=> { if(typeof set_magnification === 'function') set_magnification(4); },
                                },
                                {
                                        item: "缩放到窗口(&W)",
                                        speech_recognition: [],
                                        description: "Zooms the picture to fit within the view.",
                                        action: ()=> {
                                                if(typeof $canvas_area === 'undefined' || typeof canvas === 'undefined' || typeof set_magnification !== 'function') return;
                                                const rect = $canvas_area[0].getBoundingClientRect();
                                                const margin = 30;
                                                let mag = Math.min(
                                                        (rect.width - margin) / canvas.width,
                                                        (rect.height - margin) / canvas.height,
                                                );
                                                mag = Math.floor(100 * mag) / 100;
                                                set_magnification(mag);
                                        },
                                },
                                {
                                        item: "自定义(&U)...",
                                        description: "Zooms the picture.",
                                        speech_recognition: [],
                                        action: ()=> { if(typeof show_custom_zoom_window === 'function') show_custom_zoom_window(); },
                                },
                                MENU_DIVIDER,
                                {
                                        item: "显示网格(&G)",
                                        shortcut: "Ctrl+G",
                                        speech_recognition: [],
                                        enabled: () => typeof magnification !== 'undefined' && magnification >= 4,
                                        checkbox: {
                                                toggle: ()=> {if(typeof toggle_grid === 'function') toggle_grid();},
                                                check: () => typeof show_grid !== 'undefined' && show_grid,
                                        },
                                        description: "Shows or hides the grid.",
                                },
                                {
                                        item: "显示缩略图(&H)",
                                        speech_recognition: [],
                                        enabled: false,
                                        checkbox: {},
                                        description: "Shows or hides the thumbnail view of the picture.",
                                }
                        ]
                },
                {
                        item: "查看位图(&B)",
                        shortcut: "Ctrl+F",
                        speech_recognition: [],
                        action: ()=> { if(typeof view_bitmap === 'function') view_bitmap(); },
                        description: "Displays the entire picture.",
                }
        ],
        "图像(&I)": [
                {
                        item: "翻转/旋转(&F)",
                        speech_recognition: [],
                        action: ()=> { if(typeof image_flip_and_rotate === 'function') image_flip_and_rotate(); },
                        description: "Flips or rotates the picture or a selection.",
                },
                {
                        item: "拉伸/扭曲(&S)",
                        speech_recognition: [],
                        action: ()=> { if(typeof image_stretch_and_skew === 'function') image_stretch_and_skew(); },
                        description: "Stretches or skews the picture or a selection.",
                },
                {
                        item: "反色(&I)",
                        shortcut: "Ctrl+I",
                        speech_recognition: [],
                        action: ()=> { if(typeof image_invert_colors === 'function') image_invert_colors(); },
                        description: "Inverts the colors of the picture or a selection.",
                },
                {
                        item: "属性(&A)...",
                        shortcut: "Ctrl+E",
                        speech_recognition: [],
                        action: ()=> { if(typeof image_attributes === 'function') image_attributes(); },
                        description: "Changes the attributes of the picture.",
                },
                {
                        item: "清除图像(&C)",
                        shortcut: looksLikeChrome ? undefined : "Ctrl+Shift+N",
                        speech_recognition: [],
                        action: ()=> { if(typeof selection === 'undefined' || (!selection && typeof clear === 'function')) clear(); },
                        enabled: ()=> typeof selection === 'undefined' || !selection,
                        description: "Clears the picture.",
                },
                {
                        item: "不透明处理(&D)",
                        speech_recognition: [],
                        checkbox: {
                                toggle: ()=> {
                                        if(typeof tool_transparent_mode !== 'undefined') tool_transparent_mode = !tool_transparent_mode;
                                        if(typeof $G !== 'undefined') $G.trigger("option-changed");
                                },
                                check: () => typeof tool_transparent_mode !== 'undefined' && !tool_transparent_mode,
                        },
                        description: "Makes the current selection either opaque or transparent.",
                }
        ],
        "颜色(&C)": [
                {
                        item: "编辑颜色(&E)...",
                        speech_recognition: [],
                        action: ()=> {
                                if(typeof $colorbox !== 'undefined') $colorbox.edit_last_color();
                        },
                        description: "Creates a new color.",
                },
                {
                        item: "获取颜色(&G)",
                        speech_recognition: [],
                        action: ()=> {
                                if(typeof get_FileList_from_file_select_dialog !== 'function' || typeof Palette === 'undefined' || typeof show_error_message !== 'function' || typeof $colorbox === 'undefined') return;
                                get_FileList_from_file_select_dialog((files)=> {
                                        const file = files[0];
                                        Palette.load(file, (err, new_palette)=> {
                                                if(err){
                                                        show_error_message("This file is not in a format that paint recognizes, or no colors were found.");
                                                }else{
                                                        palette = new_palette;
                                                        $colorbox.rebuild_palette();
                                                }
                                        });
                                });
                        },
                        description: "Uses a previously saved palette of colors.",
                },
                {
                        item: "保存颜色(&S)",
                        speech_recognition: [],
                        action: ()=> {
                                if(typeof palette === 'undefined' || typeof sanity_check_blob !== 'function' || typeof saveAs !== 'function') return;
                                const blob = new Blob([JSON.stringify(palette)], {type: "application/json"});
                                sanity_check_blob(blob, ()=> {
                                        saveAs(blob, "colors.json");
                                });
                        },
                        description: "Saves the current palette of colors to a file.",
                }
        ],
        "帮助(&H)": [
			{
				item: "帮助主题(&H)",
				speech_recognition: [],
				action: () => {},
				description: "Opens the help documentation.",
			},
                        MENU_DIVIDER,
			
                {
                        item: "关于画图(&A)",
                        speech_recognition: [],
                        action: () => {
                            if (window.jspaint_parent_origin) {
                                parent.postMessage({ xpPaintAction: 'requestOpenWinver' }, window.jspaint_parent_origin);
                            } else {
                                console.error("XP Paint menus: PARENT_ORIGIN not set for About Paint > Winver");
                            }
                        },
                        description: "Displays information about this application.",
                }
        ],
       
};

})();