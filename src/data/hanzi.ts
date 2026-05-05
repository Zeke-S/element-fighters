// 汉字题库
export interface HanziQuestion {
  id: number
  image: string
  word: string
  options: string[]
  hint?: string
  difficulty: 'easy' | 'normal' | 'hard'
}

// 基础汉字题库
export const HANZI_QUESTIONS: HanziQuestion[] = [
  // === 简单 (3-4岁) ===
  // 自然
  { id: 1, image: 'sun', word: '日', options: ['日', '月', '星'], hint: '天上最亮的', difficulty: 'easy' },
  { id: 2, image: 'moon', word: '月', options: ['日', '月', '云'], hint: '晚上出来的', difficulty: 'easy' },
  { id: 3, image: 'water', word: '水', options: ['火', '水', '土'], hint: '可以喝的', difficulty: 'easy' },
  { id: 4, image: 'fire', word: '火', options: ['水', '火', '木'], hint: '热热的红色的', difficulty: 'easy' },
  { id: 5, image: 'mountain', word: '山', options: ['山', '水', '田'], hint: '高高的', difficulty: 'easy' },

  // 身体
  { id: 6, image: 'hand', word: '手', options: ['足', '手', '头'], hint: '用来拿东西的', difficulty: 'easy' },
  { id: 7, image: 'mouth', word: '口', options: ['口', '手', '足'], hint: '用来吃东西的', difficulty: 'easy' },
  { id: 8, image: 'eye', word: '眼', options: ['眼', '耳', '口'], hint: '用来看东西的', difficulty: 'easy' },

  // 动物
  { id: 9, image: 'dog', word: '狗', options: ['猫', '狗', '兔'], hint: '汪汪叫的', difficulty: 'easy' },
  { id: 10, image: 'cat', word: '猫', options: ['狗', '猫', '虎'], hint: '喵喵叫的', difficulty: 'easy' },
  { id: 11, image: 'bird', word: '鸟', options: ['鱼', '鸟', '虫'], hint: '会飞的', difficulty: 'easy' },
  { id: 12, image: 'fish', word: '鱼', options: ['鸟', '虾', '鱼'], hint: '在水里游的', difficulty: 'easy' },

  // 数量
  { id: 13, image: 'one', word: '一', options: ['一', '二', '三'], hint: '数字第一个', difficulty: 'easy' },
  { id: 14, image: 'two', word: '二', options: ['一', '二', '三'], hint: '数字第二个', difficulty: 'easy' },
  { id: 15, image: 'three', word: '三', options: ['一', '二', '三'], hint: '数字第三个', difficulty: 'easy' },

  // 人物
  { id: 16, image: 'person', word: '人', options: ['人', '大', '天'], hint: '你我就是', difficulty: 'easy' },
  { id: 17, image: 'big', word: '大', options: ['大', '小', '人'], hint: '很大的意思', difficulty: 'easy' },
  { id: 18, image: 'small', word: '小', options: ['大', '小', '少'], hint: '很小的意思', difficulty: 'easy' },

  // === 普通 (4-5岁) ===
  // 自然
  { id: 19, image: 'star', word: '星', options: ['月', '星', '日'], hint: '一闪一闪的', difficulty: 'normal' },
  { id: 20, image: 'cloud', word: '云', options: ['云', '雨', '风'], hint: '天上飘的', difficulty: 'normal' },
  { id: 21, image: 'rain', word: '雨', options: ['雪', '雨', '云'], hint: '从天上落下的水', difficulty: 'normal' },
  { id: 22, image: 'tree', word: '树', options: ['花', '草', '树'], hint: '高高的绿色植物', difficulty: 'normal' },
  { id: 23, image: 'flower', word: '花', options: ['草', '花', '树'], hint: '香香的漂亮的', difficulty: 'normal' },
  { id: 24, image: 'grass', word: '草', options: ['树', '草', '花'], hint: '绿绿的矮矮的', difficulty: 'normal' },

  // 身体
  { id: 25, image: 'ear', word: '耳', options: ['眼', '耳', '鼻'], hint: '用来听声音的', difficulty: 'normal' },
  { id: 26, image: 'foot', word: '足', options: ['手', '足', '身'], hint: '用来走路的', difficulty: 'normal' },
  { id: 27, image: 'head', word: '头', options: ['头', '手', '足'], hint: '在身体最上面', difficulty: 'normal' },

  // 颜色
  { id: 28, image: 'red', word: '红', options: ['红', '黄', '蓝'], hint: '苹果的颜色', difficulty: 'normal' },
  { id: 29, image: 'yellow', word: '黄', options: ['红', '黄', '绿'], hint: '香蕉的颜色', difficulty: 'normal' },
  { id: 30, image: 'blue', word: '蓝', options: ['绿', '蓝', '红'], hint: '天空的颜色', difficulty: 'normal' },

  // 食物
  { id: 31, image: 'rice', word: '米', options: ['米', '面', '饭'], hint: '白白的粮食', difficulty: 'normal' },
  { id: 32, image: 'fruit', word: '果', options: ['果', '瓜', '菜'], hint: '树上结的', difficulty: 'normal' },

  // === 困难 (5-6岁) ===
  // 自然现象
  { id: 33, image: 'wind', word: '风', options: ['风', '雨', '云'], hint: '看不见但能感觉到', difficulty: 'hard' },
  { id: 34, image: 'snow', word: '雪', options: ['雨', '雪', '冰'], hint: '冬天白色的', difficulty: 'hard' },

  // 方位
  { id: 35, image: 'up', word: '上', options: ['上', '下', '中'], hint: '头在上面', difficulty: 'hard' },
  { id: 36, image: 'down', word: '下', options: ['上', '下', '中'], hint: '脚在下面', difficulty: 'hard' },

  // 时间
  { id: 37, image: 'day', word: '天', options: ['天', '地', '人'], hint: '一日就是一天', difficulty: 'hard' },
  { id: 38, image: 'year', word: '年', options: ['月', '日', '年'], hint: '过完春节长一岁', difficulty: 'hard' },

  // 家庭
  { id: 39, image: 'father', word: '父', options: ['父', '母', '子'], hint: '爸爸', difficulty: 'hard' },
  { id: 40, image: 'mother', word: '母', options: ['父', '母', '子'], hint: '妈妈', difficulty: 'hard' },

  // 动作
  { id: 41, image: 'go', word: '走', options: ['走', '跑', '跳'], hint: '用脚移动', difficulty: 'hard' },
  { id: 42, image: 'run', word: '跑', options: ['走', '跑', '跳'], hint: '快速移动', difficulty: 'hard' },
]

// 根据难度获取题目
export function getRandomQuestions(count: number, difficulty: 'easy' | 'normal' | 'hard' = 'normal'): HanziQuestion[] {
  let filtered = HANZI_QUESTIONS

  // 可以根据难度筛选
  if (difficulty === 'easy') {
    filtered = HANZI_QUESTIONS.filter(q => q.difficulty === 'easy' || q.difficulty === 'normal')
  } else if (difficulty === 'hard') {
    filtered = HANZI_QUESTIONS
  }

  const shuffled = [...filtered].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
