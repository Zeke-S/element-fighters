# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

元素战士 (Element Fighters) - 亲子格斗网页游戏

三人同屏键盘操作的网页游戏，使用 Phaser 3 开发。目标用户是家庭：中间大人、两边4-5岁小孩。游戏包含战斗和汉字学习两个核心玩法。

## Commands

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## Controls

| 玩家 | 移动 | 攻击 | 技能 |
|------|------|------|------|
| 左边小孩 | A / D | S (蓄力) | - |
| 中间大人 | ← / → | ↑ | ↓ (护盾/救援) |
| 右边小孩 | 小键盘 4 / 6 | 小键盘 5 (蓄力) | - |

## Game Mechanics

### 蓄力攻击
- 按住攻击键蓄力，松开发射
- 蓄力等级越高，伤害越高，子弹越大
- 1级：普通攻击
- 2级：中型攻击，带环绕效果
- 3级：大型攻击，带光柱效果

### 冲刺系统
- 快速连续左右移动触发冲刺
- 冲刺时产生残影效果

### 护盾/救援系统 (大人专用)
- 按 ↓ 发动护盾
- 如果有孩子在求救(SOS)，大人会冲过去救援
- 救援成功：双方获得护盾，孩子恢复20血

### 合体技
- 三人靠近时同时攻击
- 发动强力的元素组合攻击
- 造成全屏伤害

### 求救系统
- 孩子血量低于30%时自动发出SOS
- 大人可以看到并冲过去救援

## Architecture

```
src/
├── main.ts              # 游戏入口，Phaser 配置
├── config.ts            # 常量、元素定义、玩家配置、难度配置
├── scenes/
│   ├── BootScene.ts     # 加载界面
│   ├── MenuScene.ts     # 元素选择菜单
│   ├── GameScene.ts     # 主战斗场景
│   └── LearnScene.ts    # 汉字学习场景
├── entities/
│   ├── Player.ts        # 玩家类（蓄力、冲刺、护盾、求救）
│   ├── Enemy.ts         # 敌人类（状态效果、死亡特效）
│   └── Bullet.ts        # 子弹类（蓄力等级、拖尾效果）
└── data/
    └── hanzi.ts         # 汉字题库（分难度）
```

## Game Flow

1. **BootScene** → 加载动画
2. **MenuScene** → 大人帮三人选择元素战士
3. **GameScene** → 战斗阶段
   - 打怪、蓄力攻击、合体技
   - 战斗中随机弹出汉字问题（实时学习）
   - 清完一波敌人进入学习场景
4. **LearnScene** → 专注学习
   - 左右分屏答题
   - 答对加血
5. 循环 3-4，波数递增

## Element System

五行元素：金、木、水、火、土

每个元素有：
- 名称、颜色、emoji
- 角色名字（闪闪、苗苗、泡泡、火火、石头）
- 性格描述

元素相克造成双倍伤害：
- 金克木、木克土、土克水、水克火、火克金

## Visual Effects

- 打击顿帧 (hitstop)
- 屏幕震动
- 粒子爆炸
- 子弹拖尾
- 角色表情动画
- 伤害数字飘字
- 合体技光效

## Dynamic Difficulty

根据答题正确率动态调整：
- 正确率 > 70% 或波数 > 5：困难模式
- 正确率 < 30% 或波数 < 3：简单模式
- 其他：普通模式

难度影响：
- 敌人血量倍率
- 敌人速度倍率
- 生成数量
