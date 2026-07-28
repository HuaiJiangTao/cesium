import * as Cesium from 'cesium';
import { addSatellite } from '../satellite/addSatellite.js';

// 深色半透明面板基础样式，与 Cesium 自带控件风格统一
const PANEL_STYLE = `
  position: absolute; top: 10px; left: 10px; z-index: 1000;
  width: 240px; max-height: calc(100vh - 40px); overflow-y: auto;
  background: rgba(38, 38, 38, 0.92); color: #e0e0e0;
  border-radius: 6px; padding: 10px;
  font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif; font-size: 13px;
  user-select: none; box-shadow: 0 2px 10px rgba(0,0,0,0.5);
`;

const BTN_STYLE = `
  display: block; width: 100%; padding: 6px 0;
  border: 1px solid #555; border-radius: 4px; background: #3a3a3a;
  color: #ddd; cursor: pointer; font-size: 13px; text-align: center;
`;

const INPUT_STYLE = `
  width: 100%; padding: 4px 6px; margin-top: 3px; margin-bottom: 6px;
  border: 1px solid #555; border-radius: 3px;
  background: #1a1a1a; color: #ddd; font-size: 12px; box-sizing: border-box;
`;

const SECTION_TITLE_STYLE = `
  font-weight: bold; margin: 8px 0 4px 0; padding-bottom: 2px;
  border-bottom: 1px solid #444; font-size: 13px;
`;

export class SatellitePanel {
  constructor() {
    this.viewer = null;
    // satellites: { id, name, entity, orbitParams }
    this.satellites = [];
    this.selectedId = null;
    this.formVisible = false;
    this._buildDOM();
  }

  // ==================== 初始化 ====================

  init(viewer) {
    this.viewer = viewer;
    // 将面板挂载到 Cesium 容器内
    const container = viewer.container;
    container.appendChild(this.root);
  }

  // ==================== 添加卫星 ====================

  async addSatellite(options) {
    const { id, name } = options;
    // 调用工具函数，获取 entity 和轨道参数
    const { entity, orbitParams } = await addSatellite(this.viewer, { id, name });
    const record = { id, name: name ?? id, entity, orbitParams };
    this.satellites.push(record);
    this._renderList();
    return record;
  }

  // ==================== DOM 构建 ====================

  _buildDOM() {
    this.root = document.createElement('div');
    this.root.setAttribute('style', PANEL_STYLE);

    // 1) 标题 + 添加按钮
    this._addBtn = document.createElement('button');
    this._addBtn.textContent = '+ 添加卫星';
    this._addBtn.setAttribute('style', BTN_STYLE);
    this._addBtn.addEventListener('click', () => this._toggleForm());
    this.root.appendChild(this._addBtn);

    // 2) 表单区（默认隐藏）
    this._formEl = this._buildForm();
    this._formEl.style.display = 'none';
    this.root.appendChild(this._formEl);

    // 3) 卫星列表标题
    this._listTitle = document.createElement('div');
    this._listTitle.setAttribute('style', SECTION_TITLE_STYLE);
    this._listTitle.textContent = '卫星列表 (0)';
    this.root.appendChild(this._listTitle);

    // 4) 列表容器
    this._listContainer = document.createElement('div');
    this.root.appendChild(this._listContainer);

    // 5) 详情区（默认隐藏）
    this._detailEl = this._buildDetail();
    this._detailEl.style.display = 'none';
    this.root.appendChild(this._detailEl);
  }

  _buildForm() {
    const wrap = document.createElement('div');

    // ID 输入
    const idLabel = document.createElement('div');
    idLabel.textContent = '卫星 ID';
    idLabel.style.fontSize = '12px';
    wrap.appendChild(idLabel);

    this._idInput = document.createElement('input');
    this._idInput.setAttribute('style', INPUT_STYLE);
    this._idInput.placeholder = '例如 SAT-001';
    wrap.appendChild(this._idInput);

    // 名称输入
    const nameLabel = document.createElement('div');
    nameLabel.textContent = '显示名称（选填）';
    nameLabel.style.fontSize = '12px';
    wrap.appendChild(nameLabel);

    this._nameInput = document.createElement('input');
    this._nameInput.setAttribute('style', INPUT_STYLE);
    this._nameInput.placeholder = '不填则使用 ID';
    wrap.appendChild(this._nameInput);

    // 按钮行
    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '6px';
    btnRow.style.marginTop = '4px';

    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = '确认';
    confirmBtn.setAttribute('style', BTN_STYLE + 'flex:1;');
    confirmBtn.addEventListener('click', () => this._onAdd());

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '取消';
    cancelBtn.setAttribute('style', BTN_STYLE + 'flex:1;');
    cancelBtn.addEventListener('click', () => this._hideForm());

    btnRow.appendChild(confirmBtn);
    btnRow.appendChild(cancelBtn);
    wrap.appendChild(btnRow);

    return wrap;
  }

  _buildDetail() {
    const wrap = document.createElement('div');

    const title = document.createElement('div');
    title.setAttribute('style', SECTION_TITLE_STYLE);
    title.textContent = '卫星详情';
    wrap.appendChild(title);

    this._detailContent = document.createElement('div');
    this._detailContent.style.fontSize = '12px';
    this._detailContent.style.lineHeight = '1.6';
    wrap.appendChild(this._detailContent);

    return wrap;
  }

  // ==================== 表单交互 ====================

  _toggleForm() {
    this.formVisible ? this._hideForm() : this._showForm();
  }

  _showForm() {
    this.formVisible = true;
    this._formEl.style.display = 'block';
    this._addBtn.textContent = '− 收起表单';
    this._idInput.value = '';
    this._nameInput.value = '';
  }

  _hideForm() {
    this.formVisible = false;
    this._formEl.style.display = 'none';
    this._addBtn.textContent = '+ 添加卫星';
  }

  async _onAdd() {
    const id = this._idInput.value.trim();
    if (!id) return;
    const name = this._nameInput.value.trim() || id;
    await this.addSatellite({ id, name });
    this._hideForm();
  }

  // ==================== 列表渲染 ====================

  _renderList() {
    this._listTitle.textContent = `卫星列表 (${this.satellites.length})`;
    this._listContainer.innerHTML = '';

    this.satellites.forEach((sat) => {
      const row = document.createElement('div');
      const isSelected = sat.id === this.selectedId;

      row.setAttribute('style', `
        padding: 5px 8px; margin: 2px 0; cursor: pointer; border-radius: 3px;
        ${isSelected ? 'background: #1a6fb5; color: #fff;' : 'background: transparent;'}
        display: flex; align-items: center; gap: 6px;
      `);

      // 圆点指示器
      const dot = document.createElement('span');
      dot.textContent = '●';
      dot.style.fontSize = '10px';
      dot.style.color = isSelected ? '#fff' : '#4fc3f7';
      row.appendChild(dot);

      const label = document.createElement('span');
      label.textContent = sat.name;
      label.style.flex = '1';
      row.appendChild(label);

      row.addEventListener('click', () => this._selectSatellite(sat.id));
      this._listContainer.appendChild(row);
    });
  }

  // ==================== 详情展示 ====================

  _selectSatellite(id) {
    const sat = this.satellites.find((s) => s.id === id);
    if (!sat) return;
    this.selectedId = id;
    this._renderList();
    this._renderDetail(sat);
  }

  _renderDetail(sat) {
    this._detailEl.style.display = 'block';
    const p = sat.orbitParams;

    this._detailContent.innerHTML = [
      `<div><b>名称：</b>${sat.name}</div>`,
      `<div><b>ID：</b>${sat.id}</div>`,
      `<div style="margin-top:4px;"><b>轨道半径：</b>${(p.radius / 1000).toFixed(0)} km</div>`,
      `<div><b>轨道倾角：</b>${Cesium.Math.toDegrees(p.inclination).toFixed(1)}°</div>`,
      `<div><b>升交点赤经：</b>${Cesium.Math.toDegrees(p.raan).toFixed(1)}°</div>`,
    ].join('');
  }
}
