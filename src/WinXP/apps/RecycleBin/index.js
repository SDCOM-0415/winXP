import React from 'react';
import styled from 'styled-components';

import recycleIcon from 'assets/windowsIcons/svg/Recycle Bin (empty).svg';

/**
 * 回收站。真 XP 干净桌面默认至少有回收站图标，
 * 此前桌面缺它是最扎眼的穿帮之一。
 * 目前为空回收站：左侧任务栏 + 空白文件区。
 */
export default function RecycleBin() {
  return (
    <Div>
      <div className="rb__tasks">
        <div className="rb__task-group">
          <div className="rb__task-title">回收站任务</div>
          <div className="rb__task disabled">清空回收站</div>
          <div className="rb__task disabled">还原所有项目</div>
        </div>
        <div className="rb__task-group">
          <div className="rb__task-title">其它位置</div>
          <div className="rb__task">我的文档</div>
          <div className="rb__task">我的电脑</div>
          <div className="rb__task">控制面板</div>
        </div>
        <div className="rb__task-group">
          <div className="rb__task-title">详细信息</div>
          <div className="rb__detail">
            <img src={recycleIcon} alt="" />
            <div>
              <div className="rb__detail-name">回收站</div>
              <div>系统文件夹</div>
            </div>
          </div>
        </div>
      </div>
      <div className="rb__files" />
      <div className="rb__status">0 个对象</div>
    </Div>
  );
}

const Div = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  font-size: 11px;
  color: #000;
  position: relative;

  .rb__tasks {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 20px;
    width: 180px;
    padding: 12px 10px;
    overflow: auto;
    background: linear-gradient(to bottom, #7aa1e6 0, #6375d6 100%);
    box-sizing: border-box;
  }
  .rb__task-group {
    background: #f1f4fb;
    border-radius: 3px;
    margin-bottom: 14px;
    overflow: hidden;
  }
  .rb__task-title {
    padding: 5px 10px;
    font-weight: 700;
    color: #215dc6;
    background: linear-gradient(to right, #f0f0ff 0, #c8d7fb 100%);
  }
  .rb__task {
    padding: 3px 10px;
    color: #215dc6;
    cursor: pointer;
  }
  .rb__task:hover {
    text-decoration: underline;
  }
  .rb__task.disabled {
    color: #8c8a7e;
    cursor: default;
  }
  .rb__task.disabled:hover {
    text-decoration: none;
  }
  .rb__detail {
    display: flex;
    gap: 8px;
    padding: 8px 10px;
    color: #333;
    line-height: 1.5;
  }
  .rb__detail img {
    width: 32px;
    height: 32px;
  }
  .rb__detail-name {
    font-weight: 700;
  }
  .rb__files {
    flex: 1;
    margin-left: 180px;
    background: #fff;
  }
  .rb__status {
    height: 20px;
    line-height: 20px;
    padding: 0 8px;
    background: #ece9d8;
    border-top: 1px solid #d4d0c8;
    box-sizing: border-box;
  }
`;
