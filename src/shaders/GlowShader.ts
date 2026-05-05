/**
 * 发光着色器 - 为元素能量效果添加真实的光晕
 */
export const GlowShader = {
  fragShader: `
#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform float uTime;
uniform vec3 uGlowColor;
uniform float uIntensity;

varying vec2 outTexCoord;

void main() {
  vec4 texture = texture2D(uMainSampler, outTexCoord);

  // 采样周围像素实现模糊发光
  float glow = 0.0;
  vec2 texelSize = vec2(0.01, 0.01);

  for (int i = -2; i <= 2; i++) {
    for (int j = -2; j <= 2; j++) {
      vec2 offset = vec2(float(i), float(j)) * texelSize;
      glow += texture2D(uMainSampler, outTexCoord + offset).a;
    }
  }
  glow *= 0.04 * uIntensity;

  // 脉动效果
  float pulse = sin(uTime * 3.0) * 0.1 + 1.0;
  glow *= pulse;

  vec3 glowResult = uGlowColor * glow;
  gl_FragColor = vec4(texture.rgb + glowResult, texture.a + glow * 0.5);
}
`
}

/**
 * 能量脉冲着色器 - 用于合体技和蓄力效果
 */
export const EnergyPulseShader = {
  fragShader: `
#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform float uTime;
uniform vec2 uCenter;
uniform vec3 uPulseColor;
uniform float uIntensity;

varying vec2 outTexCoord;

void main() {
  vec4 texture = texture2D(uMainSampler, outTexCoord);

  float dist = distance(outTexCoord, uCenter);

  // 多层波纹
  float wave1 = sin(dist * 20.0 - uTime * 5.0) * 0.5 + 0.5;
  float wave2 = sin(dist * 15.0 - uTime * 3.0) * 0.5 + 0.5;
  float wave = (wave1 + wave2) * 0.5;

  // 距离衰减
  float falloff = smoothstep(0.6, 0.0, dist);
  wave *= falloff * uIntensity;

  vec3 result = mix(texture.rgb, uPulseColor, wave * 0.5);
  gl_FragColor = vec4(result, texture.a + wave * 0.3);
}
`
}

/**
 * 冲击波着色器 - 用于命中效果
 */
export const ShockwaveShader = {
  fragShader: `
#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform float uTime;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uThickness;

varying vec2 outTexCoord;

void main() {
  vec2 center = uCenter;
  float dist = distance(outTexCoord, center);

  // 冲击波环
  float ring = smoothstep(uRadius - uThickness, uRadius, dist)
             - smoothstep(uRadius, uRadius + uThickness, dist);

  vec4 texture = texture2D(uMainSampler, outTexCoord);

  // 扭曲效果
  vec2 dir = normalize(outTexCoord - center);
  vec2 distortion = dir * ring * 0.02;
  vec4 distorted = texture2D(uMainSampler, outTexCoord - distortion);

  vec3 result = mix(distorted.rgb, vec3(1.0), ring * 0.3);
  gl_FragColor = vec4(result, texture.a);
}
`
}

/**
 * 渐变着色器 - 用于元素背景效果
 */
export const GradientShader = {
  fragShader: `
#ifdef GL_ES
precision mediump float;
#endif

uniform vec3 uColorTop;
uniform vec3 uColorBottom;
uniform float uTime;

varying vec2 outTexCoord;

void main() {
  float y = outTexCoord.y;

  // 动态渐变
  float wave = sin(uTime * 0.5) * 0.05;
  y = clamp(y + wave, 0.0, 1.0);

  vec3 color = mix(uColorBottom, uColorTop, y);
  gl_FragColor = vec4(color, 1.0);
}
`
}
