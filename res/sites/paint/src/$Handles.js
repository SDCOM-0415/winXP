
function $Handles($container, getRect, options){
	const outset = options.outset || 0;
	const get_offset_left = options.get_offset_left || (() => 0);
	const get_offset_top = options.get_offset_top || (() => 0);
	const size_only = options.size_only || false;
	
	const $resize_ghost = $(E("div")).addClass("resize-ghost");
	const handles = $.map([
		["top", "right"], // ↗
		["top", "middle"], // ↑
		["top", "left"], // ↖
		["middle", "left"], // ←
		["bottom", "left"], // ↙
		["bottom", "middle"], // ↓
		["bottom", "right"], // ↘
		["middle", "right"], // →
	], pos => {
		const y_axis = pos[0];
		const x_axis = pos[1];
		
		const $h = $(E("div")).addClass("handle");
		$h.appendTo($container);
		
		$h.attr("touch-action", "none");
		
		let delta_x = 0, delta_y = 0, width, height;
		let dragged = false;
		if(size_only && (y_axis === "top" || x_axis === "left")){
			$h.addClass("useless-handle");
		}else{
			// 调整大小使用 CSS 光标名，不能当作图片 URL 加载。
			const vertical = y_axis === "middle" ? "" : y_axis === "top" ? "n" : "s";
			const horizontal = x_axis === "middle" ? "" : x_axis === "left" ? "w" : "e";
			const cursor = vertical + horizontal + "-resize";
			$h.css({cursor});
			
			const drag = (event) => {
				$resize_ghost.appendTo($container);
				dragged = true;
				
				const rect = getRect();
				const m = to_canvas_coords(event);
				// @TODO: decide between Math.floor/Math.ceil/Math.round for these values
				if(x_axis === "right"){
					delta_x = 0;
					width = ~~(m.x - rect.left);
				}else if(x_axis === "left"){
					delta_x = ~~(m.x - rect.left);
					width = ~~(rect.right - m.x);
				}else{
					width = ~~(rect.width);
				}
				if(y_axis === "bottom"){
					delta_y = 0;
					height = ~~(m.y - rect.top);
				}else if(y_axis === "top"){
					delta_y = ~~(m.y - rect.top);
					height = ~~(rect.bottom - m.y);
				}else{
					height = ~~(rect.height);
				}
				$resize_ghost.css({
					position: "absolute",
					left: magnification * delta_x + get_offset_left(),
					top: magnification * delta_y + get_offset_top(),
					width: magnification * width,
					height: magnification * height,
				});
			};
			$h.on("pointerdown", event => {
				dragged = false;
				if(event.button === 0){
					$G.on("pointermove", drag);
					$("body").css({cursor}).addClass("cursor-bully");
				}
				$G.one("pointerup", ()=> {
					$G.off("pointermove", drag);
					$("body").css({cursor: ""}).removeClass("cursor-bully");
					
					$resize_ghost.remove();
					if(dragged){
						// triggerHandler so it doesn't bubble
						$container.triggerHandler("user-resized", [delta_x, delta_y, width, height]);
					}
					$container.trigger("update");
				});
			});
			$h.on("mousedown selectstart", event => {
				event.preventDefault();
			});
		}
		
		const update_handle = () => {
			const rect = getRect();
			const hs = $h.width();
			if(x_axis === "middle"){
				$h.css({ left: get_offset_left() + (rect.width * magnification - hs) / 2 });
			}else if(x_axis === "left"){
				$h.css({ left: get_offset_left() - outset });
			}else if(x_axis === "right"){
				$h.css({ left: get_offset_left() + (rect.width * magnification - hs/2) });
			}
			if(y_axis === "middle"){
				$h.css({ top: get_offset_top() + (rect.height * magnification - hs) / 2 });
			}else if(y_axis === "top"){
				$h.css({ top: get_offset_top() - outset });
			}else if(y_axis === "bottom"){
				$h.css({ top: get_offset_top() + (rect.height * magnification - hs/2) });
			}
			$h.css({
				"max-width": rect.width * magnification / 2,
				"max-height": rect.height * magnification / 2,
			});
		};
		
		$container.on("update resize scroll", update_handle);
		$G.on("resize theme-load", update_handle);
		setTimeout(update_handle, 50);
		
		return $h[0];
	});
	return $(handles);
}
