import * as Cesium from 'cesium';

// 根据卫星 id 生成不同的轨道参数，使不同卫星有不同轨道
export function getOrbitParams(satId) {
  // 用 satId 的字符码之和作为随机种子，保证同一 id 始终生成相同轨道
  const seed = [...satId].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  // 轨道半径：6500km ~ 8000km 之间变化
  const radius = 6500000 + (seed % 15) * 100000;
  // 轨道倾角：0° ~ 80° 之间变化（基于种子生成）
  const inclination = Cesium.Math.toRadians((seed * 7) % 80);
  // 升交点赤经：0° ~ 360°
  const raan = Cesium.Math.toRadians((seed * 13) % 360);

  return { radius, inclination, raan };
}

// 模拟异步获取卫星轨道数据（返回 SampledPositionProperty）
// 实际项目中替换为真实 API 调用即可
export async function fetchSatelliteOrbit(satId, startTime, durationHours = 2) {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 300));

  const { radius, inclination, raan } = getOrbitParams(satId);
  const totalSeconds = durationHours * 3600;
  const totalPoints = 60;
  const positionProperty = new Cesium.SampledPositionProperty();

  // 预计算旋转矩阵的 sin/cos 分量，将轨道从赤道平面旋转到目标倾角和升交点
  const cosInc = Math.cos(inclination);
  const sinInc = Math.sin(inclination);
  const cosRaan = Math.cos(raan);
  const sinRaan = Math.sin(raan);

  for (let i = 0; i <= totalPoints; i++) {
    const time = Cesium.JulianDate.addSeconds(
      startTime,
      (i / totalPoints) * totalSeconds,
      new Cesium.JulianDate()
    );
    const angle = (i / totalPoints) * Math.PI * 2;

    // 赤道平面上的圆形轨道
    const x0 = radius * Math.cos(angle);
    const y0 = radius * Math.sin(angle);
    const z0 = 0;

    // 绕 x 轴旋转 inclination 角
    const x1 = x0;
    const y1 = y0 * cosInc - z0 * sinInc;
    const z1 = y0 * sinInc + z0 * cosInc;

    // 绕 z 轴旋转 raan 角
    const x2 = x1 * cosRaan - y1 * sinRaan;
    const y2 = x1 * sinRaan + y1 * cosRaan;

    positionProperty.addSample(time, new Cesium.Cartesian3(x2, y2, z1));
  }

  return positionProperty;
}
