export default {
  _template: null,
  setup: async function () {},
  start: function (n = {}) {
    if (window.shell && "function" == typeof window.shell.showBSOD) {
      const e = {
        file: "ntoskrnl.exe",
        message: "MANUAL_SYSTEM_CRASH",
        code: "0xDEADDEAD",
        ...n,
      };
      window.shell.showBSOD(e);
    }
    return null;
  },
};
