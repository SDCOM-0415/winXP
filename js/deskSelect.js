// 保留 select 作为属性页的唯一数据源，弹层和键盘交互都在 XP 窗口内完成。
const names = {
  powerScheme: "电源使用方案",
  themeSelector: "主题",
  wpmode: "位置",
  selectScreensaver: "屏幕保护程序",
  selectMainTheme: "窗口和按钮",
  selectColorScheme: "色彩方案",
  selectFontsize: "字体大小",
  selectColorDepth: "颜色质量",
};

const decorated = new WeakSet();
let nextListbox = 0;

export function setupDisplaySelectors(win, scope = win) {
  const cleanups = [];
  scope.querySelectorAll("select").forEach(select => {
    if (decorated.has(select) || select.multiple || select.size > 1) return;
    decorated.add(select);
    const lifetime = new AbortController();
    const wasHidden = select.hidden;
    const wasAriaHidden = select.getAttribute("aria-hidden");
    const combo = document.createElement("combobox");
    const value = document.createElement("bdi");
    const list = document.createElement("div");
    const label = select.labels[0];
    const name = select.getAttribute("aria-label") || names[select.id || select.name]
      || label?.textContent.trim().replace(/[:：]\s*$/, "") || select.title || "选项";
    combo.className = "desk-combo";
    combo.style.cssText = select.style.cssText;
    combo.setAttribute("role", "combobox");
    combo.setAttribute("aria-label", name);
    combo.setAttribute("aria-expanded", "false");
    combo.append(value);
    list.id = `xp-listbox-${++nextListbox}`;
    list.className = "desk-options";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", name);
    list.hidden = true;
    combo.setAttribute("aria-controls", list.id);
    select.hidden = true;
    select.setAttribute("aria-hidden", "true");
    select.after(combo);
    win.append(list); // 不受 tabcontent 滚动区裁切，随所属窗口销毁。

    let active, listeners;
    const optionDisabled = option => !option || option.disabled || !!option.closest("optgroup[disabled]");
    function close() {
      listeners?.abort();
      list.hidden = true;
      combo.setAttribute("aria-expanded", "false");
      combo.removeAttribute("aria-activedescendant");
    }
    function sync() {
      close();
      combo.tabIndex = select.disabled ? -1 : 0;
      combo.setAttribute("aria-disabled", String(select.disabled));
      value.textContent = select.selectedOptions[0]?.label || "";
    }
    function commit(i) {
      if (optionDisabled(select.options[i]) || select.disabled) return;
      close();
      if (i === select.selectedIndex) return;
      select.selectedIndex = i;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    function highlight(i) {
      const item = list.children[i];
      if (!item || optionDisabled(select.options[i])) return;
      list.children[active]?.classList.remove("active");
      active = i;
      item.classList.add("active");
      combo.setAttribute("aria-activedescendant", item.id);
      if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
      else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
    function open() {
      if (select.disabled || !select.length || !combo.offsetWidth) return;
      combo.focus({ preventScroll: true });
      list.replaceChildren();
      for (const option of select.options) {
        const item = document.createElement("div");
        item.id = list.id + "-" + option.index;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(option.selected));
        item.setAttribute("aria-disabled", String(optionDisabled(option)));
        item.textContent = option.label;
        item.onmousemove = () => highlight(option.index);
        item.onclick = () => commit(option.index);
        list.append(item);
      }
      combo.setAttribute("aria-expanded", "true");
      list.hidden = false;
      // 屏幕坐标含桌面缩放；列表相对于所属窗口定位，空间不足则向上展开。
      const rect = combo.getBoundingClientRect();
      const scale = rect.width / combo.offsetWidth || 1;
      Object.assign(list.style, { top: "0", left: "0", width: combo.offsetWidth + "px", maxHeight: "" });
      const origin = list.getBoundingClientRect();
      const below = (window.wm?._desktop?.querySelector("taskbar")?.getBoundingClientRect().top ?? innerHeight) - rect.bottom;
      const above = below < origin.height && rect.top > below;
      list.style.maxHeight = Math.max(22, Math.min(216, (above ? rect.top : below) / scale)) + "px";
      list.style.left = (rect.left - origin.left) / scale + "px";
      list.style.top = ((above ? rect.top - list.getBoundingClientRect().height : rect.bottom) - origin.top) / scale + "px";
      active = -1;
      const firstEnabled = Array.from(select.options).findIndex(option => !optionDisabled(option));
      highlight(optionDisabled(select.options[select.selectedIndex]) ? firstEnabled : select.selectedIndex);

      listeners = new AbortController();
      const { signal } = listeners;
      document.addEventListener("pointerdown", e => {
        if (!combo.contains(e.target) && !list.contains(e.target)) close();
      }, { capture: true, signal });
      win.addEventListener("scroll", e => { if (e.target !== list) close(); }, { capture: true, signal });
      window.addEventListener("blur", close, { signal });
      window.addEventListener("resize", close, { signal });
    }

    combo.onclick = () => list.hidden ? open() : close();
    combo.onblur = close;
    list.onmousedown = e => e.preventDefault(); // 让焦点保留在组合框。
    combo.onkeydown = e => {
      if (select.disabled || e.isComposing || e.ctrlKey || e.metaKey) return;
      const key = e.key;
      if (key === "Tab") {
        if (!list.hidden) commit(active);
        return;
      }
      if (key === "Escape" && list.hidden) return;
      if (!["Enter", " ", "F4", "Escape", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (key === "Escape") return close();
      if (["Enter", " ", "F4"].includes(key) || e.altKey) {
        if (!e.repeat) list.hidden ? open() : commit(active);
        return;
      }
      const step = key === "ArrowUp" || key === "End" ? -1 : 1;
      let i = list.hidden ? select.selectedIndex : active;
      if (i === -1 && step < 0) i = select.length;
      if (key === "Home") i = -1;
      if (key === "End") i = select.length;
      do { i += step; } while (select.options[i] && optionDisabled(select.options[i]));
      if (list.hidden) commit(i);
      else highlight(i);
    };
    if (label) label.addEventListener("click", event => {
      if (select.disabled) return;
      event.preventDefault();
      combo.focus();
    }, { signal: lifetime.signal });
    // 主题切换会重建「窗口和按钮」及「色彩方案」的选项。
    const observer = new MutationObserver(sync);
    observer.observe(select, { childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ["disabled", "selected", "label"] });
    function dispose() {
      if (lifetime.signal.aborted) return;
      lifetime.abort();
      close();
      observer.disconnect();
      list.remove();
      combo.remove();
      decorated.delete(select);
      select.hidden = wasHidden;
      if (wasAriaHidden === null) select.removeAttribute("aria-hidden");
      else select.setAttribute("aria-hidden", wasAriaHidden);
    }
    win.addEventListener("wm:windowClosed", dispose, { once: true, signal: lifetime.signal });
    select.addEventListener("input", sync, { signal: lifetime.signal });
    select.addEventListener("change", sync, { signal: lifetime.signal });
    cleanups.push(dispose);
    sync();
  });
  return () => cleanups.forEach(dispose => dispose());
}
