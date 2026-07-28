import * as Cesium from 'cesium';

// 卫星点样式的默认配置
export const DEFAULT_POINT_STYLE = {
  pixelSize: 12,
  color: Cesium.Color.YELLOW,
  outlineColor: Cesium.Color.BLACK,
  outlineWidth: 2,
};

// 卫星标签样式的默认配置
export const DEFAULT_LABEL_STYLE = {
  font: '14pt sans-serif',
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  outlineWidth: 2,
  verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
  pixelOffset: new Cesium.Cartesian2(0, -20),
  fillColor: Cesium.Color.WHITE,
};

// 轨道路径样式的默认配置
export const DEFAULT_PATH_STYLE = {
  resolution: 60,
  material: new Cesium.PolylineGlowMaterialProperty({
    glowPower: 0.2,
    color: Cesium.Color.CYAN,
  }),
  width: 3,
  leadTime: 0,
  trailTime: 3600,
};

// 将默认样式与位置数据合并，生成可直接传入 viewer.entities.add() 的 options 对象
// customStyle 可选，传入后会浅合并覆盖默认值
export function createSatelliteOptions(satName, positionProperty, startTime, stopTime, customStyle) {
  const point = { ...DEFAULT_POINT_STYLE, ...(customStyle?.point ?? {}) };
  const label = { ...DEFAULT_LABEL_STYLE, ...(customStyle?.label ?? {}) };
  const path = { ...DEFAULT_PATH_STYLE, ...(customStyle?.path ?? {}) };

  return {
    name: satName,
    availability: new Cesium.TimeIntervalCollection([
      new Cesium.TimeInterval({
        start: startTime,
        stop: stopTime,
      }),
    ]),
    position: positionProperty,
    point,
    label: { ...label, text: satName },
    path,
  };
}
