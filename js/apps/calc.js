export default (function () {
  const windowTemplate =
    '\n        <appcontentholder class="calc">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li>编辑</li>\n                    <li>查看</li>\n                    <li>帮助</li>\n                </ul>\n            </appnavigation>\n            <calcbody>\n                <input type="text" value="0.">\n\n                <div class="row">\n                    <winbutton class="function"><btnopt>C</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>CE</btnopt></winbutton>\n                    <winbutton class="function disabled"><btnopt>Backspace</btnopt></winbutton>\n                    <div id="weirdbox"></div>\n                </div>\n                \n                <div class="row">\n                    <winbutton class="function"><btnopt>MC</btnopt></winbutton>\n                    <winbutton><btnopt>7</btnopt></winbutton>\n                    <winbutton><btnopt>8</btnopt></winbutton>\n                    <winbutton><btnopt>9</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>/</btnopt></winbutton>\n                    <winbutton class="disabled"><btnopt>sqrt</btnopt></winbutton>\n                </div>\n\n                <div class="row">\n                    <winbutton class="function"><btnopt>MR</btnopt></winbutton>\n                    <winbutton><btnopt>4</btnopt></winbutton>\n                    <winbutton><btnopt>5</btnopt></winbutton>\n                    <winbutton><btnopt>6</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>*</btnopt></winbutton>\n                    <winbutton class="disabled"><btnopt>%</btnopt></winbutton>\n                </div>\n\n                <div class="row">\n                    <winbutton class="function"><btnopt>MS</btnopt></winbutton>\n                    <winbutton><btnopt>1</btnopt></winbutton>\n                    <winbutton><btnopt>2</btnopt></winbutton>\n                    <winbutton><btnopt>3</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>-</btnopt></winbutton>\n                    <winbutton class="disabled"><btnopt>1/x</btnopt></winbutton>\n                </div>\n\n                <div class="row">\n                    <winbutton class="function"><btnopt>M+</btnopt></winbutton>\n                    <winbutton><btnopt>0</btnopt></winbutton>\n                    <winbutton class="disabled"><btnopt>+/-</btnopt></winbutton>\n                    <winbutton><btnopt>.</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>+</btnopt></winbutton>\n                    <winbutton class="function"><btnopt>=</btnopt></winbutton>\n                </div>\n            </calcbody>\n        </appcontentholder>\n    ';
  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML = windowTemplate));
    },
    start: function () {
      var windowContents =
          this._template.content.firstElementChild.cloneNode(!0),
        hWnd = wm.createNewWindow("calc", windowContents),
        selfWindow = wm._windows[hWnd];
      (selfWindow.classList.add("noresize"),
        (selfWindow.style.minWidth = "262px"),
        (selfWindow.style.minHeight = "262px"),
        wm.setIcon(hWnd, "calc.png"),
        wm.setCaption(hWnd, "计算器"),
        wm.setSize(hWnd, 254, 228));
      let outputField = selfWindow.querySelector("input"),
        firstInput = !0,
        doButtonFunction = function (i) {
          let command;
          i.target.classList.contains("disabled") ||
            i.target.parentElement.classList.contains("disabled");
          let child = i.target.querySelector("btnopt");
          switch (
            ((command = child
              ? i.target.querySelector("btnopt").textContent
              : i.target.textContent),
            firstInput &&
              ((outputField.value = outputField.value.substr(2)),
              (firstInput = !1)),
            command)
          ) {
            case "C":
              outputField.value = outputField.value.slice(0, -1);
              break;
            case "CE":
              ((outputField.value = "0."), (firstInput = !0));
              break;
            case "=":
              outputField.value = eval(outputField.value).toString();
              break;
            default:
              outputField.value += command;
          }
        },
        buttons = selfWindow.querySelectorAll("winbutton");
      return (
        buttons.forEach(function (t) {
          t.addEventListener("click", function (t) {
            doButtonFunction(t);
          });
        }),
        hWnd
      );
    },
  };
})();
