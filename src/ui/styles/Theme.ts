/**
 * 主题样式常量
 */
export const Theme = {
  // 颜色
  colors: {
    // 主色调
    primary: 0x48dbfb,
    secondary: 0x00b894,
    danger: 0xff6b6b,
    warning: 0xfeca57,

    // 背景色
    background: 0x0f0f23,
    backgroundLight: 0x1a1a2e,
    backgroundDark: 0x0a0a15,

    // 文字色
    textPrimary: 0xffffff,
    textSecondary: 0xaaaaaa,
    textMuted: 0x666666,

    // 血条颜色
    healthHigh: 0x00ff00,
    healthMedium: 0xffff00,
    healthLow: 0xff0000,

    // 元素色（从config导入）
    metal: 0xffd700,
    wood: 0x228b22,
    water: 0x1e90ff,
    fire: 0xff4500,
    earth: 0x8b4513
  },

  // 字体
  fonts: {
    primary: "'ZCOOL KuaiLe', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",
    fallback: "Arial, sans-serif"
  },

  // 字号
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 18,
    lg: 24,
    xl: 32,
    xxl: 48,
    huge: 64
  },

  // 间距
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32
  },

  // 圆角
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 999
  },

  // 动画时长
  duration: {
    fast: 100,
    normal: 200,
    slow: 300,
    verySlow: 500
  }
}

/**
 * 文字样式预设
 */
export const TextStyles = {
  title: {
    fontSize: '64px',
    fontFamily: Theme.fonts.primary,
    color: '#ffffff',
    stroke: '#000000',
    strokeThickness: 4
  },

  subtitle: {
    fontSize: '28px',
    fontFamily: Theme.fonts.primary,
    color: '#feca57',
    stroke: '#000000',
    strokeThickness: 2
  },

  body: {
    fontSize: '18px',
    fontFamily: Theme.fonts.primary,
    color: '#ffffff'
  },

  button: {
    fontSize: '24px',
    fontFamily: Theme.fonts.primary,
    color: '#ffffff',
    stroke: '#000000',
    strokeThickness: 2
  },

  label: {
    fontSize: '14px',
    fontFamily: Theme.fonts.primary,
    color: '#aaaaaa'
  },

  damage: {
    fontSize: '22px',
    fontFamily: Theme.fonts.primary,
    color: '#ffffff',
    stroke: '#000000',
    strokeThickness: 3
  },

  critical: {
    fontSize: '28px',
    fontFamily: Theme.fonts.primary,
    color: '#ffff00',
    stroke: '#000000',
    strokeThickness: 3
  }
}

/**
 * 按钮样式预设
 */
export const ButtonStyles = {
  primary: {
    backgroundColor: Theme.colors.primary,
    hoverScale: 1.05,
    pressScale: 0.95
  },

  secondary: {
    backgroundColor: Theme.colors.secondary,
    hoverScale: 1.05,
    pressScale: 0.95
  },

  danger: {
    backgroundColor: Theme.colors.danger,
    hoverScale: 1.05,
    pressScale: 0.95
  }
}
