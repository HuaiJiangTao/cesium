import { fetchSatelliteOrbit, getOrbitParams } from '../mock/orbitApi.js';
import { createSatelliteOptions } from '../config/satelliteStyle.js';

// 异步添加一颗卫星到场景中
// options.id      — 卫星唯一标识（用于获取轨道数据）
// options.name    — 显示名称，不传则用 id
// options.customStyle — 可选的自定义样式（与默认配置合并）
// 返回 { entity, orbitParams }，entity 为 Cesium Entity，orbitParams 为轨道原始参数
export async function addSatellite(viewer, options) {
  const { id, name, customStyle } = options;
  const satName = name ?? id;

  const startTime = viewer.clock.startTime.clone();
  const stopTime = viewer.clock.stopTime.clone();

  // 1. 从 API 获取轨道位置数据（当前为 mock）
  const positionProperty = await fetchSatelliteOrbit(id, startTime, 2);

  // 2. 合并默认样式 + 自定义样式，生成 Entity options
  const entityOptions = createSatelliteOptions(
    satName,
    positionProperty,
    startTime,
    stopTime,
    customStyle
  );

  // 3. 添加到场景，同时获取轨道原始参数
  const entity = viewer.entities.add(entityOptions);
  const orbitParams = getOrbitParams(id);

  return { entity, orbitParams };
}
