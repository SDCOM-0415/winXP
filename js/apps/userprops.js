!(function () {
  const e = (e) =>
    `\n        <div id="name-change-dialog" class="dialogsrv-32" style="padding: 15px;">\n            <p>Enter the new name for <strong>${e}</strong>:</p>\n            <input type="text" id="new-username-input" value="${e}" style="width: calc(100% - 10px); margin-bottom: 10px; padding: 3px;" maxlength="32">\n            <div style="text-align: right;">\n                <winbutton id="name-change-ok" class="default" style="margin-right: 5px;"><btnopt>确定</btnopt></winbutton>\n                <winbutton id="name-change-cancel"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </div>\n    `;
  let n = null,
    t = null,
    a = null,
    s = [],
    o = [];
  function i(e) {
    return (
      !(!e || 0 === e.length || e.length > 32) &&
      !/[\\\/:\*\?"<>\|_]/.test(e) &&
      e.trim() === e &&
      ![
        "con",
        "prn",
        "aux",
        "nul",
        "com1",
        "com2",
        "com3",
        "com4",
        "com5",
        "com6",
        "com7",
        "com8",
        "com9",
        "lpt1",
        "lpt2",
        "lpt3",
        "lpt4",
        "lpt5",
        "lpt6",
        "lpt7",
        "lpt8",
        "lpt9",
        ".",
        "..",
        "Default User",
      ].includes(e.toLowerCase())
    );
  }
  function r(e) {
    return new Promise((n, t) => {
      const a = new FileReader();
      ((a.onloadend = () => n(a.result)), (a.onerror = t), a.readAsDataURL(e));
    });
  }
  async function c(e, n = 128, t = 0.75, a = "image/jpeg") {
    return new Promise((s, o) => {
      const i = new Image(),
        r = URL.createObjectURL(e);
      ((i.onload = () => {
        URL.revokeObjectURL(r);
        const e = document.createElement("canvas"),
          c = e.getContext("2d");
        let l, d, p, u;
        ((e.width = n),
          (e.height = n),
          i.width > i.height
            ? ((u = i.height),
              (p = i.height),
              (l = (i.width - i.height) / 2),
              (d = 0))
            : ((p = i.width),
              (u = i.width),
              (d = (i.height - i.width) / 2),
              (l = 0)),
          c.drawImage(i, l, d, p, u, 0, 0, n, n),
          e.toBlob(
            (e) => {
              e ? s(e) : o(new Error("Canvas toBlob failed."));
            },
            a,
            t,
          ));
      }),
        (i.onerror = () => {
          (URL.revokeObjectURL(r),
            o(new Error("Image loading failed for resizing.")));
        }),
        (i.src = r));
    });
  }
  function l(u, g, m = null, h = !0) {
    const b = o[o.length - 1];
    h &&
      ((b && b.name === g && JSON.stringify(b.data) === JSON.stringify(m)) ||
        o.push({ name: g, data: m }));
    const w = u.querySelector(".cpl-mainpane"),
      f = u.querySelector(".cpl-sidebar");
    switch (
      ((w.innerHTML = ""),
      (f.innerHTML = ""),
      (w.className = "cpl-mainpane"),
      g)
    ) {
      case "mainAccountList":
        ((w.innerHTML =
          '\n        <div class="cpl-page-content" style="background-color: #6473D4; color: white; padding: 15px 20px; height: 110%;">\n            <h2 style="color: white;font-weight:bold;padding: 8px;margin: -15px -20px;background: linear-gradient(to right, #3567cd, #6074d7);">\n            <img src="res/icons/users.png" style="width:36px; height:36px; vertical-align: middle; margin-right:5px;">  User Accounts</h2>\n            <div style="margin-top: 20px;">\n                <h2 style="border-bottom: 1px solid #A5C5E9; padding-bottom: 3px; color: #cad6f8 !important; font-family: \'Tahoma\', sans-serif;">Pick a Task...</h2>\n                <ul class="cpl-tasklist" style="list-style:none; padding-left:0; margin-top:10px;">\n                    <li data-action="change-existing-account-generic"><img src="res/icons/go.png" class="cpl-go-icon">Change an account</li>\n                    <li data-action="create-new-account"><img src="res/icons/go.png" class="cpl-go-icon">Create a new account</li>\n                </ul>\n            </div>\n            <div style="margin-top: 30px;" id="accounts-to-change-section">\n                <h3 style="font-size: 1.1em; border-bottom: 1px solid #A5C5E9; padding-bottom: 3px; color:white; font-weight:normal;">or pick an account to change</h3>\n                <div id="user-list-container-mainpage" style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">\n                </div>\n            </div>\n        </div>\n    '),
          (f.innerHTML =
            '\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Learn About</h4>\n            <ul class="cpl-sidebar-list">\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">User accounts</li>\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">User account types</li>\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Switching users</li>\n            </ul>\n        </div>\n    '),
          w.classList.add("main-list-bg"),
          (function (e) {
            const n = e.querySelector("#user-list-container-mainpage");
            if (!n) return;
            n.innerHTML = "";
            const t = JSON.parse(localStorage.getItem("users") || "[]");
            t.forEach((t) => {
              const a = document.createElement("div");
              ((a.innerHTML = ((e) =>
                `\n        <div class="cpl-user-item-main" data-username="${e.username}" style="display:flex; align-items:center; padding:8px; cursor:pointer; background-color:rgba(255,255,255,0.1); border:1px solid transparent; border-radius:3px;">\n            <img src="${e.pfp}" alt="${e.username}" style="width:40px; height:40px; margin-right:10px; border-radius:3px; background-color:white; padding:1px; border:1px solid #ccc;">\n            <div>\n                <span style="font-weight:bold; display:block; color:white;">${e.username}</span>\n                <span style="font-size:0.9em; color:#DDE8F7;">Computer administrator</span>\n            </div>\n        </div>\n    `)(
                t,
              )),
                (a.firstElementChild.onclick = () => {
                  l(e, "userActions", t);
                }),
                n.appendChild(a.firstElementChild));
            });
            const a = e.querySelector('[data-action="create-new-account"]');
            a &&
              (t.length >= 5
                ? a.classList.add("cpl-task-disabled")
                : a.classList.remove("cpl-task-disabled"));
          })(u),
          (function (e) {
            const n = e.querySelector('[data-action="create-new-account"]');
            n &&
              (n.onclick = (n) => {
                n.currentTarget.classList.contains("cpl-task-disabled") || d(e);
              });
            const t = e.querySelector(
              '[data-action="change-existing-account-generic"]',
            );
            t &&
              (t.onclick = () => {
                const n = e.querySelector("#accounts-to-change-section");
                n && n.scrollIntoView({ behavior: "smooth" });
              });
          })(u),
          (a = null),
          (t = null));
        break;
      case "userActions":
        if (!m) return void l(u, "mainAccountList", null, !1);
        ((a = m),
          (t = m.username),
          (w.innerHTML = ((e) => {
            const n = e.password ? "Change my password" : "Create a password",
              t = e.password
                ? '<li data-action="remove-password"><img src="res/icons/go.png" class="cpl-go-icon">Remove my password</li>'
                : "";
            return `\n        <div class="cpl-page-content" style="background-color: white; color: black; padding: 15px 20px; height:100%;">\n            <div style="display:flex; align-items:center; margin-bottom:20px;">\n                <img src="${e.pfp}" alt="${e.username}'s picture" style="width:48px; height:48px; border-radius:3px; margin-right:10px;">\n                <div>\n                    <h2 style="font-size: 1.3em; color: #2A5FAA; margin:0; font-weight:bold;">${e.username}</h2>\n                    <span style="font-size:0.9em; color:grey;">Computer administrator</span>\n                </div>\n            </div>\n            <h2 style="border-bottom: 1px solid #A5C5E9; padding-bottom: 3px; color: #4a82d0 !important;  font-family: 'Tahoma', sans-serif;">What do you want to change about your account?</h2>\n            <ul class="cpl-tasklist" style="list-style:none; padding-left:0; margin-top:10px;">\n                <li data-action="change-name"><img src="res/icons/go.png" class="cpl-go-icon">Change my name</li>\n                <li data-action="create-password"><img src="res/icons/go.png" class="cpl-go-icon">${n}</li>\n                ${t}\n                <li data-action="change-picture"><img src="res/icons/go.png" class="cpl-go-icon">Change my picture</li>\n                <li data-action="delete-account"><img src="res/icons/go.png" class="cpl-go-icon">Delete the account</li>\n            </ul>\n        </div>\n        `;
          })(m)),
          (f.innerHTML =
            '\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Related Tasks</h4>\n            <ul class="cpl-sidebar-list">\n                <li data-sidebar-action="change-another-account"><img src="res/icons/users.png" class="cpl-sidebar-icon">Change another account</li>\n                <li data-sidebar-action="create-new-account-sidebar"><img src="res/icons/users.png" class="cpl-sidebar-icon">Create a new account</li>\n            </ul>\n        </div>\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Learn About</h4>\n            <ul class="cpl-sidebar-list">\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Deleting your own account</li>\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Switching users</li>\n            </ul>\n        </div>\n    '),
          w.classList.add("actions-bg"),
          (function (s, o) {
            ((t = o.username),
              (s.querySelector('[data-action="change-name"]').onclick = () =>
                (async function (s, o) {
                  t = o.username;
                  const r = JSON.parse(localStorage.getItem("users") || "[]"),
                    c = r.find((e) => e.username === t);
                  if (!c) return;
                  const d = document.createElement("div");
                  d.innerHTML = e(t);
                  const p = wm.createNewWindow("nameChangePrompt", d, {
                    skipIteratedPosition: !0,
                    noTaskbarButton: !0,
                  });
                  (wm.setCaption(p, "Change User Name"),
                    wm.setSize(p, 300, 135),
                    wm.setIcon(p, "users.png"),
                    wm.setDialog(p));
                  const u = d.querySelector("#new-username-input");
                  (u.focus(),
                    u.select(),
                    (d.querySelector("#name-change-ok").onclick = async () => {
                      const e = u.value;
                      if (null === e || "" === e.trim() || e.trim() === t)
                        return void wm.closeWindow(p);
                      const o = e.trim();
                      if (!i(o))
                        return void dialogHandler.spawnDialog({
                          title: "Invalid Name",
                          text: "Invalid new username.",
                          icon: "error",
                          buttons: [
                            [
                              "确定",
                              (e) => wm.closeWindow(e.target.closest("app").id),
                            ],
                          ],
                        });
                      if (
                        r.some(
                          (e) =>
                            e.username.toLowerCase() === o.toLowerCase() &&
                            e.username !== t,
                        )
                      )
                        return void dialogHandler.spawnDialog({
                          title: "Name Taken",
                          text: "That username is already taken.",
                          icon: "warning",
                          buttons: [
                            [
                              "确定",
                              (e) => wm.closeWindow(e.target.closest("app").id),
                            ],
                          ],
                        });
                      wm.closeWindow(p);
                      const d = `C:/Documents and Settings/${t}`,
                        g = shell._currentUser === t,
                        m = t;
                      try {
                        (await dm.rename(d, o),
                          (c.username = o),
                          localStorage.setItem("users", JSON.stringify(r)));
                        const e = `user_${t}`,
                          i = `user_${o}`;
                        if (
                          ([
                            ".userWallpaper",
                            ".userWallpaperMode",
                            ".userIcon",
                            ".userName",
                            ".userTheme",
                            ".userStyle",
                            ".isSetUp",
                            ".classicStart",
                          ].forEach((n) => {
                            const t = localStorage.getItem(e + n);
                            null !== t &&
                              (localStorage.setItem(i + n, t),
                              localStorage.removeItem(e + n));
                          }),
                          localStorage.setItem(`${i}.userName`, o),
                          localStorage.removeItem(`${e}.userName`),
                          g && (shell._currentUser = o),
                          shell._loggedOnUsers.includes(t))
                        ) {
                          shell._loggedOnUsers = shell._loggedOnUsers.map(
                            (e) => (e === t ? o : e),
                          );
                          const e = document.getElementById(CSS.escape(t));
                          e && (e.id = CSS.escape(o));
                        }
                        ((t = o),
                          (a = r.find((e) => e.username === o)),
                          l(s, "userActions", a, !1),
                          window.dispatchEvent(new Event("usersUpdated")),
                          dialogHandler.spawnDialog({
                            title: "Success",
                            text:
                              "Username changed successfully." +
                              (g
                                ? " You will be logged off to apply changes."
                                : ""),
                            icon: "info",
                            buttons: [
                              [
                                "确定",
                                async (e) => {
                                  (wm.closeWindow(e.target.closest("app").id),
                                    g &&
                                      (await shell.logoffUser(m),
                                      wm.closeWindow(n)));
                                },
                              ],
                            ],
                          }));
                      } catch (e) {
                        dialogHandler.spawnDialog({
                          title: "Error",
                          text: `Failed to rename user: ${e.message}.`,
                          icon: "error",
                          buttons: [
                            [
                              "确定",
                              (e) => wm.closeWindow(e.target.closest("app").id),
                            ],
                          ],
                        });
                      }
                    }),
                    (d.querySelector("#name-change-cancel").onclick = () => {
                      wm.closeWindow(p);
                    }),
                    (u.onkeypress = (e) => {
                      "Enter" === e.key &&
                        d.querySelector("#name-change-ok").click();
                    }));
                })(s, o)),
              (s.querySelector('[data-action="create-password"]').onclick =
                () => l(s, "createPassword", o)),
              s.querySelector('[data-action="remove-password"]') &&
                (s.querySelector('[data-action="remove-password"]').onclick =
                  () => p(s, o)),
              (s.querySelector('[data-action="change-picture"]').onclick = () =>
                l(s, "changePicture", o)));
            const r = s.querySelector('[data-action="delete-account"]');
            r.onclick = () => {
              r.classList.contains("cpl-task-disabled") ||
                (async function (e, n) {
                  if (((t = n.username), t === shell._currentUser))
                    return void dialogHandler.spawnDialog({
                      title: "Cannot Delete",
                      text: "You cannot delete the account you are currently logged in with. Please log off or switch to another user first.",
                      icon: "warning",
                      buttons: [
                        [
                          "确定",
                          (e) => wm.closeWindow(e.target.closest("app").id),
                        ],
                      ],
                    });
                  const a = JSON.parse(localStorage.getItem("users") || "[]");
                  a.length <= 1
                    ? dialogHandler.spawnDialog({
                        title: "Cannot Delete",
                        text: "You cannot delete the last user account.",
                        icon: "warning",
                        buttons: [
                          [
                            "确定",
                            (e) => wm.closeWindow(e.target.closest("app").id),
                          ],
                        ],
                      })
                    : dialogHandler.spawnDialog({
                        title: "Confirm Delete",
                        text: `Are you sure you want to delete the account for ${t}?\nThis will delete their files and settings.`,
                        icon: "warning",
                        buttons: [
                          [
                            "Yes",
                            async (n) => {
                              wm.closeWindow(n.target.closest("app").id);
                              const s = `C:/Documents and Settings/${t}`;
                              try {
                                await dm.permanentDelete(s);
                              } catch (e) {}
                              const o = a.filter((e) => e.username !== t);
                              localStorage.setItem("users", JSON.stringify(o));
                              const i = `user_${t}`;
                              ([
                                ".userWallpaper",
                                ".userWallpaperMode",
                                ".userIcon",
                                ".userName",
                                ".userTheme",
                                ".userStyle",
                                ".isSetUp",
                                ".classicStart",
                              ].forEach((e) => localStorage.removeItem(i + e)),
                                (shell._loggedOnUsers =
                                  shell._loggedOnUsers.filter((e) => e !== t)));
                              const r = document.getElementById(CSS.escape(t));
                              (r && r.remove(),
                                l(e, "mainAccountList"),
                                window.dispatchEvent(new Event("usersUpdated")),
                                dialogHandler.spawnDialog({
                                  title: "Account Deleted",
                                  text: "Account has been deleted.",
                                  icon: "info",
                                  buttons: [
                                    [
                                      "确定",
                                      (e) =>
                                        wm.closeWindow(
                                          e.target.closest("app").id,
                                        ),
                                    ],
                                  ],
                                }));
                            },
                          ],
                          [
                            "No",
                            (e) => wm.closeWindow(e.target.closest("app").id),
                          ],
                        ],
                      });
                })(s, o);
            };
            const c = JSON.parse(localStorage.getItem("users") || "[]");
            c.length <= 1 || o.username === shell._currentUser
              ? r.classList.add("cpl-task-disabled")
              : r.classList.remove("cpl-task-disabled");
            const u = s.querySelector(".cpl-sidebar");
            u.querySelector(
              '[data-sidebar-action="change-another-account"]',
            ).onclick = () => l(s, "mainAccountList");
            const g = u.querySelector(
              '[data-sidebar-action="create-new-account-sidebar"]',
            );
            ((g.onclick = () => {
              g.classList.contains("cpl-task-disabled") || d(s);
            }),
              c.length >= 5
                ? g.classList.add("cpl-task-disabled")
                : g.classList.remove("cpl-task-disabled"));
          })(u, m));
        break;
      case "changePicture":
        if (!m) return void l(u, "mainAccountList", null, !1);
        ((a = m),
          (t = m.username),
          (w.innerHTML =
            ((y = m),
            `\n      <div class="cpl-page-content" style="background-color: white; color: black; padding: 15px 20px; height:100%; display:flex; flex-direction:column;">\n        <h2 style="color: #4a82d0 !important; margin-top:0; font-family: 'Tahoma', sans-serif;">\n        Pick a new picture for your account</h2>\n        <p style="font-size:0.9em; margin-bottom:15px;">The picture you choose will appear on the Welcome screen.</p>\n        <div id="pfp-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 10px; max-height: 280px; overflow-y: auto; border: 1px solid #A5C5E9; padding: 10px; margin-bottom:10px; background-color: #F7F7F7; flex-grow:1;">\n            ${s
              .map((e) => {
                const n = `res/users/${e}`;
                return `<img src="${n}" data-pfpfile="${e}" style="width:52px; height:52px; cursor:pointer; border:3px solid ${n === y.pfp || y.pfp.endsWith(e) ? "#316AC5" : "transparent"}; padding:1px; object-fit:cover; background-color:#fff; margin:auto;" alt="${e}">`;
              })
              .join(
                "",
              )}\n        </div>\n        <div style="margin-bottom: 15px;">\n            <a href="#" id="pfp-browse-vfs" style="color: #003399; text-decoration:none;"><img src="res/icons/go.png" class="cpl-go-icon">Browse for more pictures...</a>\n        </div>\n        <div style="text-align: right; padding-top:10px; border-top:1px solid #A5C5E9;">\n            <winbutton id="pfp-change-picture-btn" class="default" style="margin-right:5px;"><btnopt>Change Picture</btnopt></winbutton>\n            <winbutton id="pfp-cancel-btn"><btnopt>取消</btnopt></winbutton>\n        </div>\n      </div>\n    `)),
          (f.innerHTML = ((e) =>
            `\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Current Picture</h4>\n            <img src="${e.pfp}" alt="Current PFP" style="width:64px; height:64px; margin:5px auto; display:block; border:1px solid grey; background-color:white; padding:1px;">\n        </div>\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Related Tasks</h4>\n            <ul class="cpl-sidebar-list">\n                 <li data-sidebar-action="back-to-user-actions"><img src="res/icons/users.png" class="cpl-sidebar-icon">Manage your account</li>\n                <li><img src="res/icons/theme.png" class="cpl-sidebar-icon">Change the computer theme</li>\n            </ul>\n        </div>\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Learn About</h4>\n            <ul class="cpl-sidebar-list">\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Using your own picture</li>\n            </ul>\n        </div>\n    `)(
            m,
          )),
          w.classList.add("picture-bg"),
          (function (e, a) {
            t = a.username;
            let s = a.pfp,
              o = a.pfp.startsWith("data:image"),
              i = null;
            const d = e.querySelector("#pfp-grid"),
              p = d.querySelector(`img[src="${CSS.escape(a.pfp)}"]`);
            (p && (p.style.borderColor = "#316AC5"),
              d.querySelectorAll("img").forEach((e) => {
                e.onclick = () => {
                  (d
                    .querySelectorAll("img")
                    .forEach((e) => (e.style.borderColor = "transparent")),
                    (e.style.borderColor = "#316AC5"),
                    e.dataset.vfsPath
                      ? ((s = e.dataset.vfsPath), (o = !0), (i = null))
                      : ((s = `res/users/${e.dataset.pfpfile}`),
                        (o = !1),
                        (i = null)));
                };
              }),
              (e.querySelector("#pfp-browse-vfs").onclick = async () => {
                const e = await wm.openFileDialog({
                  title: "Select Custom Picture",
                  initialPath: `C:/Documents and Settings/${a.username}/My Documents/My Pictures`,
                  filters: [
                    {
                      name: "Image Files",
                      extensions: ["jpg", "jpeg", "png", "gif", "bmp"],
                    },
                    { name: "All Files", extensions: ["*.*"] },
                  ],
                });
                if (e) {
                  const n = await dm.open(e);
                  if (
                    n &&
                    "file" === n.type &&
                    n.content instanceof Blob &&
                    n.content.type.startsWith("image/")
                  ) {
                    ((i = n.content),
                      (s = e),
                      (o = !0),
                      d
                        .querySelectorAll("img")
                        .forEach((e) => (e.style.borderColor = "transparent")));
                    let t = d.querySelector(
                      `img[data-vfs-path="${CSS.escape(e)}"]`,
                    );
                    if (t) t.style.borderColor = "#316AC5";
                    else {
                      const n = document.createElement("img");
                      ((n.src = dm.getVfsUrl(e)),
                        (n.dataset.vfsPath = e),
                        (n.style.cssText =
                          "width:52px; height:52px; cursor:pointer; border:3px solid #316AC5; padding:1px; object-fit:cover; background-color:#fff; margin:auto;"),
                        (n.alt = dm.basename(e)),
                        (n.onclick = () => {
                          (d
                            .querySelectorAll("img")
                            .forEach(
                              (e) => (e.style.borderColor = "transparent"),
                            ),
                            (n.style.borderColor = "#316AC5"),
                            (s = e),
                            (o = !0),
                            dm.open(e).then((e) => {
                              e && e.content instanceof Blob && (i = e.content);
                            }));
                        }),
                        d.insertBefore(n, d.firstChild));
                    }
                  } else
                    dialogHandler.spawnDialog({
                      title: "Invalid File",
                      text: "Please select a valid image file.",
                      icon: "warning",
                      buttons: [
                        [
                          "确定",
                          (e) => wm.closeWindow(e.target.closest("app").id),
                        ],
                      ],
                    });
                }
              }),
              (e.querySelector("#pfp-change-picture-btn").onclick =
                async () => {
                  let t = s;
                  const d = shell._currentUser === a.username;
                  if (o && i)
                    try {
                      const e = await c(i);
                      t = await r(e);
                    } catch (e) {
                      return void dialogHandler.spawnDialog({
                        title: "Image Error",
                        text: "Could not process the selected image.",
                        icon: "error",
                        buttons: [
                          [
                            "确定",
                            (e) => wm.closeWindow(e.target.closest("app").id),
                          ],
                        ],
                      });
                    }
                  else if (
                    o &&
                    !i &&
                    s &&
                    !s.startsWith("data:") &&
                    !s.startsWith("res/users/")
                  )
                    try {
                      const e = await dm.open(s);
                      if (!(e && e.content instanceof Blob))
                        throw new Error("Could not re-fetch VFS image blob.");
                      {
                        const n = await c(e.content);
                        t = await r(n);
                      }
                    } catch (e) {
                      return void dialogHandler.spawnDialog({
                        title: "Image Error",
                        text: "Could not process selected image.",
                        icon: "error",
                        buttons: [
                          [
                            "确定",
                            (e) => wm.closeWindow(e.target.closest("app").id),
                          ],
                        ],
                      });
                    }
                  const p = JSON.parse(localStorage.getItem("users") || "[]"),
                    u = p.find((e) => e.username === a.username);
                  (u &&
                    ((u.pfp = t),
                    localStorage.setItem("users", JSON.stringify(p)),
                    localStorage.setItem(`user_${a.username}.userIcon`, u.pfp)),
                    window.dispatchEvent(new Event("usersUpdated")),
                    l(
                      e,
                      "userActions",
                      p.find((e) => e.username === a.username),
                      !1,
                    ),
                    d &&
                      dialogHandler.spawnDialog({
                        title: "Picture Changed",
                        text: "Your picture has been updated. You will be logged off to apply this change.",
                        icon: "info",
                        buttons: [
                          [
                            "确定",
                            async (e) => {
                              (wm.closeWindow(e.target.closest("app").id),
                                await shell.logoffUser(a.username),
                                wm.closeWindow(n));
                            },
                          ],
                        ],
                      }));
                }),
              (e.querySelector("#pfp-cancel-btn").onclick = () => {
                (d.querySelectorAll("img[data-vfs-path]").forEach((e) => {
                  e.src.startsWith("blob:") && URL.revokeObjectURL(e.src);
                }),
                  l(e, "userActions", a, !1));
              }));
            e
              .querySelector(".cpl-sidebar")
              .querySelector(
                '[data-sidebar-action="back-to-user-actions"]',
              ).onclick = () => l(e, "userActions", a, !1);
          })(u, m));
        break;
      case "createPassword":
        if (!m) return void l(u, "mainAccountList", null, !1);
        ((a = m),
          (t = m.username),
          (w.innerHTML = ((e) =>
            `\n        <div class="cpl-page-content" style="background-color: white; color: black; padding: 15px 20px; height:100%;">\n            <div style="display:flex; align-items:center; margin-bottom:20px;">\n                <img src="${e.pfp}" alt="${e.username}'s picture" style="width:48px; height:48px; border-radius:3px; margin-right:10px;">\n                <div>\n                    <h2 style="font-size: 1.3em; color: #2A5FAA; margin:0; font-weight:bold;">${e.username}</h2>\n                    <span style="font-size:0.9em; color:grey;">Computer administrator</span>\n                </div>\n            </div>\n            <h2 style="border-bottom: 1px solid #A5C5E9; padding-bottom: 3px; color: #4a82d0 !important; font-family: 'Tahoma', sans-serif;">${e.password ? "Change your password" : "Create a password for your account"}</h2>\n            <p style="font-size:0.9em;">If you forget your password, you won't be able to log on. Make sure you remember it or write it down in a safe place.</p>\n            <div style="margin-top:15px;">\n                <label for="new-pass-input" style="display:block; margin-bottom:3px;">Type a new password:</label>\n                <input type="password" id="new-pass-input" style="width:250px; margin-bottom:10px;">\n                <label for="confirm-pass-input" style="display:block; margin-bottom:3px;">Type the new password again to confirm:</label>\n                <input type="password" id="confirm-pass-input" style="width:250px; margin-bottom:10px;">\n                <p id="password-error-msg" style="color:#bf0000; min-height:1.2em;"></p>\n            </div>\n            <div style="text-align: right; padding-top:10px; border-top:1px solid #A5C5E9; margin-top:20px;">\n                <winbutton id="password-create-btn" class="default"><btnopt>${e.password ? "Change Password" : "Create Password"}</btnopt></winbutton>\n                <winbutton id="password-cancel-btn"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </div>\n    `)(
            m,
          )),
          (f.innerHTML =
            '\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Related Tasks</h4>\n            <ul class="cpl-sidebar-list">\n                <li data-sidebar-action="change-another-account"><img src="res/icons/users.png" class="cpl-sidebar-icon">Change another account</li>\n                <li data-sidebar-action="create-new-account-sidebar"><img src="res/icons/users.png" class="cpl-sidebar-icon">Create a new account</li>\n            </ul>\n        </div>\n        <div class="cpl-sidebar-group">\n            <h4 class="cpl-sidebar-heading">Learn About</h4>\n            <ul class="cpl-sidebar-list">\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Deleting your own account</li>\n                <li><img src="res/icons/hlp.png" class="cpl-sidebar-icon">Switching users</li>\n            </ul>\n        </div>\n    '),
          w.classList.add("picture-bg"),
          (function (e, n) {
            t = n.username;
            const a = e.querySelector("#password-create-btn"),
              s = e.querySelector("#password-cancel-btn"),
              o = e.querySelector("#new-pass-input"),
              i = e.querySelector("#confirm-pass-input"),
              r = e.querySelector("#password-error-msg"),
              c = (e) => {
                "Enter" === e.key && a.click();
              };
            (o.addEventListener("keypress", c),
              i.addEventListener("keypress", c),
              (s.onclick = () => l(e, "userActions", n, !1)),
              (a.onclick = () => {
                const a = o.value;
                if (a !== i.value)
                  return void (r.textContent =
                    "The passwords you typed do not match.");
                if (a.length < 1 && n.password) return void p(e, n, !0);
                const s = JSON.parse(localStorage.getItem("users") || "[]"),
                  c = s.find((e) => e.username === t);
                c
                  ? ((c.password = a),
                    localStorage.setItem("users", JSON.stringify(s)),
                    window.dispatchEvent(new Event("usersUpdated")),
                    dialogHandler.spawnDialog({
                      title: "Success",
                      text: "Password has been updated.",
                      icon: "info",
                      buttons: [
                        [
                          "确定",
                          (e) => wm.closeWindow(e.target.closest("app").id),
                        ],
                      ],
                    }),
                    l(e, "userActions", c, !1))
                  : (r.textContent = "Error: Could not find user to update.");
              }));
          })(u, m));
    }
    var y;
    !(function (e) {
      const n = e.querySelector("#up-back-btn"),
        t = o.length > 1;
      n.classList.toggle("disabled", !t);
    })(u);
  }
  async function d(n) {
    const t = JSON.parse(localStorage.getItem("users") || "[]");
    if (t.length >= 5)
      return void dialogHandler.spawnDialog({
        title: "Limit Reached",
        text: "You cannot create more than 5 user accounts.",
        icon: "warning",
        buttons: [["确定", (e) => wm.closeWindow(e.target.closest("app").id)]],
      });
    const a = document.createElement("div");
    a.innerHTML = e("New User");
    const o = wm.createNewWindow("newUserPrompt", a, {
      skipIteratedPosition: !0,
      noTaskbarButton: !0,
    });
    (wm.setCaption(o, "Create New Account"),
      wm.setSize(o, 300, 135),
      wm.setIcon(o, "users.png"),
      wm.setDialog(o));
    const r = a.querySelector("#new-username-input");
    ((r.value = ""),
      (r.placeholder = "Type user name here"),
      r.focus(),
      (a.querySelector("#name-change-ok").onclick = async () => {
        const e = r.value;
        if (!e || "" === e.trim()) return void wm.closeWindow(o);
        const a = e.trim();
        if (!i(a))
          return void dialogHandler.spawnDialog({
            title: "Invalid Name",
            text: "Invalid username.",
            icon: "error",
            buttons: [
              ["确定", (e) => wm.closeWindow(e.target.closest("app").id)],
            ],
          });
        if (t.some((e) => e.username.toLowerCase() === a.toLowerCase()))
          return void dialogHandler.spawnDialog({
            title: "Name Taken",
            text: "This username already exists.",
            icon: "warning",
            buttons: [
              ["确定", (e) => wm.closeWindow(e.target.closest("app").id)],
            ],
          });
        let c;
        wm.closeWindow(o);
        const d = t.map((e) => e.pfp.split("/").pop());
        let p = s.filter((e) => !d.includes(e));
        (0 === p.length && (p = s),
          (c = p[Math.floor(Math.random() * p.length)] || "chess.bmp"));
        const u = {
          username: a,
          pfp: `res/users/${c}`,
          theme: "luna",
          style: "blue",
          wallpaper: "stock-wallpapers/Bliss.jpg",
          wpMode: "stretch",
        };
        (t.push(u), localStorage.setItem("users", JSON.stringify(t)));
        try {
          if (
            !window.shell ||
            "function" != typeof window.shell.setupUserProfilesVFS
          )
            throw new Error("VFS setup function not found.");
          await shell.setupUserProfilesVFS([u]);
        } catch (e) {
          dialogHandler.spawnDialog({
            title: "Error",
            text: "Failed to create user's folders.",
            icon: "error",
            buttons: [
              ["确定", (e) => wm.closeWindow(e.target.closest("app").id)],
            ],
          });
        }
        const g = `user_${a}`;
        (localStorage.setItem(`${g}.isSetUp`, "true"),
          localStorage.setItem(`${g}.userIcon`, u.pfp),
          localStorage.setItem(`${g}.userTheme`, u.theme),
          localStorage.setItem(`${g}.userStyle`, u.style),
          localStorage.setItem(`${g}.userWallpaper`, u.wallpaper),
          localStorage.setItem(`${g}.userWallpaperMode`, u.wpMode),
          l(n, "mainAccountList"),
          window.dispatchEvent(new Event("usersUpdated")),
          dialogHandler.spawnDialog({
            title: "Account Created",
            text: `User account "${a}" created successfully.`,
            icon: "info",
            buttons: [
              ["确定", (e) => wm.closeWindow(e.target.closest("app").id)],
            ],
          }));
      }),
      (a.querySelector("#name-change-cancel").onclick = () => {
        wm.closeWindow(o);
      }),
      (r.onkeypress = (e) => {
        "Enter" === e.key && a.querySelector("#name-change-ok").click();
      }));
  }
  function p(e, n, t = !1) {
    const a = () => {
      const t = JSON.parse(localStorage.getItem("users") || "[]"),
        a = t.find((e) => e.username === n.username);
      a &&
        (delete a.password,
        localStorage.setItem("users", JSON.stringify(t)),
        window.dispatchEvent(new Event("usersUpdated")),
        dialogHandler.spawnDialog({
          title: "Success",
          text: "Your password has been removed.",
          icon: "info",
          buttons: [["确定", (e) => wm.closeWindow(e.target.closest("app").id)]],
        }),
        l(e, "userActions", a, !1));
    };
    t
      ? a()
      : dialogHandler.spawnDialog({
          title: "Remove Password",
          text: `Are you sure you want to remove the password for ${n.username}?`,
          icon: "question",
          buttons: [
            [
              "Yes",
              (e) => {
                (wm.closeWindow(e.target.closest("app").id), a());
              },
            ],
            ["No", (e) => wm.closeWindow(e.target.closest("app").id)],
          ],
        });
  }
  registerApp({
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="userprops-cpl" style="display: flex; flex-direction: column; height: 100%; overflow: hidden; background-color: #EBF3FD;">\n            <appnavigation>\n                <ul class="navbuttons">\n                    <li id="up-back-btn" class="disabled"><img src="res/ui/nav/back.png">Back</li>\n                    <li id="up-forward-btn" class="disabled"><img src="res/ui/nav/forward.png"></li>\n                    <li class="divider"></li>\n                    <li id="up-home-btn"><img src="res/icons/users.png">Home</li>\n                </ul>\n            </appnavigation>\n            <div class="cpl-contentarea" style="display: flex; flex-grow: 1; overflow: hidden;">\n                <div class="cpl-sidebar" style="width: 180px; padding: 10px; border-right: 1px solid #7F9DB9; overflow-y: auto;">\n                </div>\n                <div class="cpl-mainpane" style="flex-grow: 1; padding: 0; overflow-y: auto;">\n                </div>\n            </div>\n        </appcontentholder>\n    '),
        (s =
          window.shell && window.shell._availablePfpsForUserAccounts
            ? [
                ...window.shell._availablePfpsForUserAccounts.filter(
                  (e) => "guest.bmp" !== e,
                ),
              ]
            : ["chess.bmp", "cat.bmp", "dog.bmp", "airplane.bmp"]));
    },
    start: function () {
      n = wm.createNewWindow(
        "userprops",
        this._template.content.firstElementChild.cloneNode(!0),
      );
      const e = wm._windows[n];
      if (
        (wm.setCaption(n, "用户账户"),
        wm.setSize(n, 640, 530),
        wm.setIcon(n, "users.png"),
        e)
      ) {
        ((o = []),
          l(e, "mainAccountList"),
          (e.querySelector("#up-home-btn").onclick = () => {
            ((o = []), l(e, "mainAccountList"));
          }),
          (e.querySelector("#up-back-btn").onclick = () => {
            if (o.length > 1) {
              o.pop();
              const n = o[o.length - 1];
              l(e, n.name, n.data, !1);
            }
          }));
        const n = e.querySelector(".cpl-sidebar");
        n && n.classList.add("userprops-sidebar-bg");
        const t = e.querySelector(".cpl-mainpane");
        t && t.classList.add("userprops-mainpane-default-bg");
      }
      return n;
    },
  });
})();
