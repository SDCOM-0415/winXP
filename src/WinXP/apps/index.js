import InternetExplorer from './InternetExplorer';
import Minesweeper from './Minesweeper';
import ErrorBox from './ErrorBox';
import MyComputer from './MyComputer';
import Notepad from './Notepad';
import Winamp from './Winamp';
import Paint from './Paint';
import Changelog from './Changelog';
import DisplayProperties from './DisplayProperties';
import CommandPrompt from './CommandPrompt';
import VolumeControl from './VolumeControl';
import Calculator from './Calculator';
import WordPad from './WordPad';
import CharacterMap from './CharacterMap';
import ImageViewer from './ImageViewer';
import Pinball from './Pinball';
import RecycleBin from './RecycleBin';
import FileDialog, { takeFileDialogRequest } from './FileDialog';
import iePaper from 'assets/windowsIcons/svg/Internet Explorer 6.svg';
import ie from 'assets/windowsIcons/svg/Internet Explorer 6.svg';
import mine from 'assets/minesweeper/mine-icon.png';
import error from 'assets/windowsIcons/svg/Security Error.svg';
import computer from 'assets/windowsIcons/svg/My Computer.svg';
import computerLarge from 'assets/windowsIcons/svg/My Computer.svg';
import notepad from 'assets/windowsIcons/svg/Notepad.svg';
import notepadLarge from 'assets/windowsIcons/svg/Notepad.svg';
import winamp from 'assets/windowsIcons/winamp.png';
import paintLarge from 'assets/windowsIcons/svg/Paint.svg';
import paint from 'assets/windowsIcons/svg/Paint.svg';
import AboutWindows from 'components/AboutWindows';
import windowsLogo from 'assets/windowsIcons/WinXPlogo.svg';
import changelogIcon from 'assets/windowsIcons/svg/Generic Text Document.svg';
import displayIcon from 'assets/fileIcons/displayprops.png';
import cmdIcon from 'assets/fileIcons/cmd.png';
import volumeIcon from 'assets/ui/tray/sndvol.png';
import calcIcon from 'assets/fileIcons/calc.png';
import wordpadIcon from 'assets/fileIcons/wordpad.png';
import fontIcon from 'assets/fileIcons/font.png';
import imgviewerIcon from 'assets/fileIcons/imgviewer.png';
import pinballIcon from 'assets/fileIcons/pinball.png';
import folderIcon from 'assets/fileIcons/folder.png';
import recycleBinIcon from 'assets/windowsIcons/svg/Recycle Bin (empty).svg';

// const gen = () => {
//   let id = -1;
//   return () => {
//     id += 1;
//     return id;
//   };
// };
// const genId = gen();
// const genIndex = gen();
export const defaultAppState = [];

export const defaultIconState = [
  {
    id: 0,
    icon: computerLarge,
    title: '我的电脑',
    component: MyComputer,
    isFocus: false,
  },
  {
    id: 1,
    icon: ie,
    title: 'Internet Explorer',
    component: InternetExplorer,
    isFocus: false,
  },
  {
    id: 2,
    icon: notepadLarge,
    title: '记事本',
    component: Notepad,
    isFocus: false,
  },
  {
    id: 3,
    icon: mine,
    title: '扫雷',
    component: Minesweeper,
    isFocus: false,
  },
  {
    id: 4,
    icon: paintLarge,
    title: '画图',
    component: Paint,
    isFocus: false,
  },
  {
    id: 5,
    icon: winamp,
    title: 'Winamp',
    component: Winamp,
    isFocus: false,
  },
  {
    id: 6,
    icon: changelogIcon,
    title: '更新日志.md',
    component: Changelog,
    isFocus: false,
  },
  {
    // 真 XP 干净桌面默认至少有回收站，此前缺失
    id: 7,
    icon: recycleBinIcon,
    title: '回收站',
    component: RecycleBin,
    isFocus: false,
  },
];

export const appSettings = {
  'Internet Explorer': {
    header: {
      icon: iePaper,
      title: 'Internet Explorer',
    },
    component: InternetExplorer,
    defaultSize: {
      width: 700,
      height: 500,
    },
    defaultOffset: {
      x: 140,
      y: 30,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: true,
  },
  Minesweeper: {
    header: {
      icon: mine,
      title: '扫雷',
    },
    component: Minesweeper,
    defaultSize: {
      width: 0,
      height: 0,
    },
    defaultOffset: {
      x: 190,
      y: 180,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: true,
  },
  Error: {
    header: {
      icon: error,
      title: 'C:\\',
      buttons: ['close'],
      noFooterWindow: true,
    },
    component: ErrorBox,
    defaultSize: {
      width: 380,
      height: 0,
    },
    defaultOffset: {
      x: window.innerWidth / 2 - 190,
      y: window.innerHeight / 2 - 60,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: true,
  },
  'My Computer': {
    header: {
      icon: computer,
      title: '我的电脑',
    },
    component: MyComputer,
    defaultSize: {
      width: 660,
      height: 500,
    },
    defaultOffset: {
      x: 260,
      y: 50,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: false,
  },
  Notepad: {
    header: {
      icon: notepad,
      title: '无标题 - 记事本',
    },
    component: Notepad,
    defaultSize: {
      width: 660,
      height: 500,
    },
    defaultOffset: {
      x: 270,
      y: 60,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: true,
  },
  Winamp: {
    header: {
      icon: winamp,
      title: 'Winamp',
      invisible: true,
    },
    component: Winamp,
    defaultSize: {
      width: 0,
      height: 0,
    },
    defaultOffset: {
      x: 0,
      y: 0,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  Paint: {
    header: {
      icon: paint,
      title: '无标题 - 画图',
    },
    component: Paint,
    defaultSize: {
      width: 660,
      height: 500,
    },
    defaultOffset: {
      x: 280,
      y: 70,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: true,
  },
  AboutWindows: {
    header: {
      icon: windowsLogo,
      title: '关于 Windows',
      buttons: ['close'],
      noFooterWindow: true,
      noIcon: true,
    },
    component: AboutWindows,
    defaultSize: {
      width: 413,
      height: 0,
    },
    defaultOffset: {
      x: window.innerWidth / 2 - 206,
      y: window.innerHeight / 2 - 150,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  Changelog: {
    header: {
      icon: changelogIcon,
      title: '更新日志.md - 记事本',
    },
    component: Changelog,
    defaultSize: {
      width: 700,
      height: 520,
    },
    defaultOffset: {
      x: 200,
      y: 40,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: false,
  },
  DisplayProperties: {
    header: {
      icon: displayIcon,
      title: '显示 属性',
      buttons: ['close'],
    },
    component: DisplayProperties,
    defaultSize: {
      width: 420,
      height: 0,
    },
    defaultOffset: {
      x: window.innerWidth / 2 - 210,
      y: 60,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  CommandPrompt: {
    header: {
      icon: cmdIcon,
      title: '命令提示符',
    },
    component: CommandPrompt,
    defaultSize: {
      width: 660,
      height: 400,
    },
    defaultOffset: {
      x: 150,
      y: 120,
    },
    resizable: true,
    minimized: false,
    maximized: false,
    multiInstance: true,
  },
  VolumeControl: {
    header: {
      icon: volumeIcon,
      title: '音量控制',
      buttons: ['close'],
    },
    component: VolumeControl,
    defaultSize: {
      width: 268,
      height: 320,
    },
    defaultOffset: {
      x: Math.max(10, window.innerWidth - 620),
      y: 140,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  Calculator: {
    header: {
      icon: calcIcon,
      title: '计算器',
    },
    component: Calculator,
    defaultSize: {
      width: 262,
      height: 246,
    },
    defaultOffset: {
      x: 220,
      y: 160,
    },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  WordPad: {
    header: {
      icon: wordpadIcon,
      title: '文档 - 写字板',
    },
    component: WordPad,
    defaultSize: {
      width: 620,
      height: 440,
    },
    defaultOffset: {
      x: 180,
      y: 100,
    },
    resizable: true,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  CharacterMap: {
    header: {
      icon: fontIcon,
      title: '字符映射表',
    },
    component: CharacterMap,
    defaultSize: {
      width: 540,
      height: 420,
    },
    defaultOffset: {
      x: 260,
      y: 120,
    },
    resizable: true,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  ImageViewer: {
    header: {
      icon: imgviewerIcon,
      title: '图片和传真查看器',
      buttons: ['close'],
    },
    component: ImageViewer,
    defaultSize: {
      width: 660,
      height: 500,
    },
    defaultOffset: {
      x: 200,
      y: 70,
    },
    resizable: true,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  Pinball: {
    header: {
      icon: pinballIcon,
      title: '三维弹球',
    },
    component: Pinball,
    defaultSize: {
      width: 620,
      height: 450,
    },
    defaultOffset: {
      x: 220,
      y: 90,
    },
    resizable: true,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
  RecycleBin: {
    header: {
      icon: recycleBinIcon,
      title: '回收站',
    },
    component: RecycleBin,
    defaultSize: {
      width: 660,
      height: 500,
    },
    defaultOffset: {
      x: 240,
      y: 60,
    },
    resizable: true,
    minimized: false,
    maximized: window.innerWidth < 800,
    multiInstance: false,
  },
  FileDialog: {
    header: {
      icon: folderIcon,
      title: '另存为',
      buttons: ['close'],
    },
    component: FileDialog,
    defaultSize: { width: 520, height: 360 },
    defaultOffset: { x: 340, y: 170 },
    resizable: false,
    minimized: false,
    maximized: false,
    multiInstance: false,
  },
};

export {
  InternetExplorer,
  Minesweeper,
  ErrorBox,
  MyComputer,
  Notepad,
  Winamp,
  AboutWindows,
  Changelog,
  DisplayProperties,
  CommandPrompt,
  VolumeControl,
  Calculator,
  WordPad,
  CharacterMap,
  ImageViewer,
  Pinball,
  RecycleBin,
  FileDialog,
  takeFileDialogRequest,
};
