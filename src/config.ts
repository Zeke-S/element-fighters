// 游戏配置
export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720
export const PLAYER_LIVES = 3          // 每位战士的初始命数

// 五行元素
export type Element = 'metal' | 'wood' | 'water' | 'fire' | 'earth'

export const ELEMENTS: Record<Element, {
  name: string;
  color: number;
  emoji: string;
  characterName: string;
  personality: string;
}> = {
  metal: {
    name: '金',
    color: 0xffd700,
    emoji: '🪙',
    characterName: '闪闪',
    personality: '勇敢的小骑士'
  },
  wood: {
    name: '木',
    color: 0x228b22,
    emoji: '🌳',
    characterName: '苗苗',
    personality: '调皮的小树苗'
  },
  water: {
    name: '水',
    color: 0x1e90ff,
    emoji: '💧',
    characterName: '泡泡',
    personality: '温柔的水滴'
  },
  fire: {
    name: '火',
    color: 0xff4500,
    emoji: '🔥',
    characterName: '火火',
    personality: '热情的小火焰'
  },
  earth: {
    name: '土',
    color: 0x8b4513,
    emoji: '🪨',
    characterName: '石头',
    personality: '稳重的小山'
  }
}

// 元素相克关系
export const ELEMENT_COUNTERS: Record<Element, Element> = {
  metal: 'wood',
  wood: 'earth',
  water: 'fire',
  fire: 'metal',
  earth: 'water'
}

// 元素共鸣组合
export const ELEMENT_COMBOS: Record<string, { name: string; damage: number; effect: string }> = {
  'fire+water': { name: '蒸汽爆发', damage: 50, effect: '全屏伤害' },
  'metal+wood': { name: '森林剑舞', damage: 40, effect: '穿透伤害' },
  'water+earth': { name: '泥石流', damage: 35, effect: '减速敌人' },
  'fire+wood': { name: '烈焰风暴', damage: 45, effect: '持续燃烧' },
  'metal+earth': { name: '山崩地裂', damage: 55, effect: '震慑效果' }
}

// 玩家类型
export type PlayerType = 'left' | 'center' | 'right'

// 玩家配置
export const PLAYER_CONFIG: Record<PlayerType, {
  moveKeys: { left: string; right: string }
  actionKey?: string
  skillKey?: string
  autoFire: boolean
  autoFireInterval: number  // 自动发射间隔(ms)
  label: string
}> = {
  left: {
    moveKeys: { left: 'A', right: 'D' },
    autoFire: true,
    autoFireInterval: 800,
    label: '👧 左边小朋友'
  },
  center: {
    moveKeys: { left: 'LEFT', right: 'RIGHT' },
    actionKey: 'UP',
    skillKey: 'DOWN',
    autoFire: false,
    autoFireInterval: 0,
    label: '👨 中间大人'
  },
  right: {
    moveKeys: { left: 'NUMPAD_FOUR', right: 'NUMPAD_SIX' },
    autoFire: true,
    autoFireInterval: 800,
    label: '👦 右边小朋友'
  }
}

// 乾坤法师固定配置
export const BOSS_CONFIG = {
  name: '乾坤法师',
  health: 2500,        // 增加血量
  speed: 70,           // 增加移动速度
  damage: 35,          // 增加伤害
  spellInterval: 1800, // 减少施法间隔，更频繁攻击
  spellSpeed: 220      // 法术飞行速度
}

// 学习场景配置
export const LEARN_CONFIG = {
  requiredCorrect: 5,  // 需要答对5个汉字
  healAmount: 20,      // 每答对一题补血量
  questionTimeout: 15000 // 答题超时(ms)
}

// 动态难度配置
export interface DifficultyConfig {
  enemyHealthMult: number
  enemySpeedMult: number
  hanziDifficulty: 'easy' | 'normal' | 'hard'
  spawnRate: number
}

export const DIFFICULTY_LEVELS: Record<string, DifficultyConfig> = {
  easy: {
    enemyHealthMult: 0.7,
    enemySpeedMult: 0.8,
    hanziDifficulty: 'easy',
    spawnRate: 0.8
  },
  normal: {
    enemyHealthMult: 1.0,
    enemySpeedMult: 1.0,
    hanziDifficulty: 'normal',
    spawnRate: 1.0
  },
  hard: {
    enemyHealthMult: 1.3,
    enemySpeedMult: 1.2,
    hanziDifficulty: 'hard',
    spawnRate: 1.2
  }
}
