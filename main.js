import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import { TOKEN } from './constant';
import { SatellitePanel } from './ui/SatellitePanel.js';

// 设置 Cesium Ion 访问令牌
Cesium.Ion.defaultAccessToken = TOKEN;

// 初始化 Viewer（3D 地球场景）
const viewer = new Cesium.Viewer('cesiumContainer', {
  terrain: Cesium.Terrain.fromWorldTerrain(),
  animation: true,
  timeline: true,
  baseLayerPicker: false,
  geocoder: false,
  homeButton: true,
  sceneModePicker: true,
  navigationHelpButton: false,
});

// 设置初始相机视角：从太空俯视地球
viewer.camera.setView({
  destination: Cesium.Cartesian3.fromDegrees(105, 30, 25000000),
  orientation: {
    heading: 0,
    pitch: Cesium.Math.toRadians(-90),
    roll: 0,
  },
});

// 隐藏左下角 Cesium logo
viewer.cesiumWidget.creditContainer.style.display = 'none';

// 时钟配置：控制动画时间范围与播放速度
const startTime = Cesium.JulianDate.now();
const stopTime = Cesium.JulianDate.addHours(startTime, 2, new Cesium.JulianDate());

viewer.clock.startTime = startTime.clone();
viewer.clock.stopTime = stopTime.clone();
viewer.clock.currentTime = startTime.clone();
viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP;
viewer.clock.multiplier = 100;

// 初始化卫星管理面板（左上角 UI）
const panel = new SatellitePanel();
panel.init(viewer);

// 添加一颗示例卫星
panel.addSatellite({ id: 'SAT-EXAMPLE', name: '示例卫星' });

// 暴露到全局，方便控制台调试
window.panel = panel;
window.viewer = viewer;
