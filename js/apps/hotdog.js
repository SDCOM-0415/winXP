export default {
  _template: null,
  _originalTheme: null,
  _originalStyle: null,
  setup: async function () {},
  start: function () {
    if (window.shell && window.shell._currentUser) {
      if (document.body.classList.contains("hotdog")) {
        const e = `user_${shell._currentUser}`,
          o = localStorage.getItem(`${e}.userTheme_before_hotdog`) || "luna",
          l = localStorage.getItem(`${e}.userStyle_before_hotdog`) || "blue";
        (themehandler.changeTheme(o, l),
          localStorage.removeItem(`${e}.userTheme_before_hotdog`),
          localStorage.removeItem(`${e}.userStyle_before_hotdog`));
      } else {
        const [e, o] = themehandler.getTheme(),
          l = `user_${shell._currentUser}`;
        (localStorage.setItem(`${l}.userTheme_before_hotdog`, e),
          localStorage.setItem(`${l}.userStyle_before_hotdog`, o),
          themehandler.changeTheme("classic", "hotdog"));
      }
      return null;
    }
  },
};
