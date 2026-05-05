import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT, Element, ELEMENTS } from '../config'

interface PlayerData {
  element: Element
  lives: number
  maxLives: number
  health: number
  maxHealth: number
}

interface ResultSceneData {
  players: PlayerData[]
  score: number
  correctCount: number
  totalAttempts: number
}

export class ResultScene extends Phaser.Scene {
  private players!: PlayerData[]
  private score!: number
  private correctCount!: number
  private totalAttempts!: number

  constructor() {
    super({ key: 'ResultScene' })
  }

  create(data: ResultSceneData) {
    this.players = data.players
    this.score = data.score
    this.correctCount = data.correctCount
    this.totalAttempts = data.totalAttempts

    this.cameras.main.setBackgroundColor(0x0a0a1a)

    this.createBackground()
    this.createResultPanel()
    this.createButtons()
  }

  private createBackground() {
    // 星空背景
    for (let i = 0; i < 60; i++) {
      const star = this.add.graphics()
      star.fillStyle(0xffffff, 0.6)
      star.fillCircle(0, 0, Math.random() * 1.5 + 0.5)
      star.setPosition(Math.random() * GAME_WIDTH, Math.random() * GAME_HEIGHT)
    }

    // 光晕效果
    const glow = this.add.graphics()
    glow.fillStyle(0x4400ff, 0.1)
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, 300)
    glow.fillStyle(0x6600ff, 0.05)
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, 400)
  }

  private createResultPanel() {
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT / 2 - 50

    // 主面板背景
    const panel = this.add.graphics()
    panel.fillStyle(0x1a1a2e, 0.95)
    panel.fillRoundedRect(centerX - 320, centerY - 180, 640, 360, 25)
    panel.lineStyle(4, 0xfeca57)
    panel.strokeRoundedRect(centerX - 320, centerY - 180, 640, 360, 25)

    // 标题
    this.add.text(centerX, centerY - 140, '🎮 本局完成！', {
      fontSize: '48px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5)

    // 分数
    this.add.text(centerX, centerY - 60, `⭐ 得分: ${this.score}`, {
      fontSize: '32px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)

    // 汉字学习统计
    const rate = this.totalAttempts > 0 ? Math.round(this.correctCount / this.totalAttempts * 100) : 0
    this.add.text(centerX, centerY, `📚 汉字学习: ${this.correctCount}/${this.totalAttempts} (${rate}%)`, {
      fontSize: '24px',
      color: rate >= 70 ? '#00ff88' : rate >= 50 ? '#feca57' : '#ff6b6b',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)

    // 玩家状态
    this.add.text(centerX, centerY + 50, '─── 战士状态 ───', {
      fontSize: '20px',
      color: '#888888',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)

    const labels = ['👧 左边', '👨 中间', '👦 右边']
    this.players.forEach((p, i) => {
      const x = centerX + (i - 1) * 180
      const y = centerY + 95
      const elem = ELEMENTS[p.element]
      const statusColor = p.lives > 0 ? '#00ff88' : '#ff4444'
      const status = p.lives > 0 ? `${p.lives}命存活` : '已阵亡'

      this.add.text(x, y, elem.emoji, { fontSize: '36px' }).setOrigin(0.5)
      this.add.text(x, y + 35, status, {
        fontSize: '18px',
        color: statusColor,
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
    })
  }

  private createButtons() {
    const centerX = GAME_WIDTH / 2
    const btnY = GAME_HEIGHT / 2 + 200

    // 再来一局按钮
    const retryContainer = this.add.container(centerX - 160, btnY)
    const retryBg = this.add.graphics()
    retryBg.fillStyle(0x2244cc, 1)
    retryBg.fillRoundedRect(-120, -30, 240, 60, 12)
    retryBg.lineStyle(2, 0x88aaff)
    retryBg.strokeRoundedRect(-120, -30, 240, 60, 12)
    retryContainer.add(retryBg)

    const retryText = this.add.text(0, 0, '🔄 再来一局', {
      fontSize: '26px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    retryContainer.add(retryText)

    const retryHit = this.add.rectangle(0, 0, 240, 60, 0x000000, 0)
    retryHit.setInteractive({ useHandCursor: true })
    retryContainer.add(retryHit)

    retryHit.on('pointerover', () => {
      retryBg.clear()
      retryBg.fillStyle(0x4466ff, 1)
      retryBg.fillRoundedRect(-120, -30, 240, 60, 12)
    })
    retryHit.on('pointerout', () => {
      retryBg.clear()
      retryBg.fillStyle(0x2244cc, 1)
      retryBg.fillRoundedRect(-120, -30, 240, 60, 12)
    })
    retryHit.on('pointerdown', () => this.startNewGame())

    // 返回主菜单按钮
    const menuContainer = this.add.container(centerX + 160, btnY)
    const menuBg = this.add.graphics()
    menuBg.fillStyle(0x444466, 1)
    menuBg.fillRoundedRect(-120, -30, 240, 60, 12)
    menuBg.lineStyle(2, 0x888899)
    menuBg.strokeRoundedRect(-120, -30, 240, 60, 12)
    menuContainer.add(menuBg)

    const menuText = this.add.text(0, 0, '🏠 返回菜单', {
      fontSize: '26px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    menuContainer.add(menuText)

    const menuHit = this.add.rectangle(0, 0, 240, 60, 0x000000, 0)
    menuHit.setInteractive({ useHandCursor: true })
    menuContainer.add(menuHit)

    menuHit.on('pointerover', () => {
      menuBg.clear()
      menuBg.fillStyle(0x666688, 1)
      menuBg.fillRoundedRect(-120, -30, 240, 60, 12)
    })
    menuHit.on('pointerout', () => {
      menuBg.clear()
      menuBg.fillStyle(0x444466, 1)
      menuBg.fillRoundedRect(-120, -30, 240, 60, 12)
    })
    menuHit.on('pointerdown', () => this.goToMenu())

    // 入场动画
    retryContainer.setY(btnY + 100)
    menuContainer.setY(btnY + 100)
    this.tweens.add({ targets: retryContainer, y: btnY, duration: 400, ease: 'Back.easeOut', delay: 100 })
    this.tweens.add({ targets: menuContainer, y: btnY, duration: 400, ease: 'Back.easeOut', delay: 200 })
  }

  private startNewGame() {
    this.scene.start('GameScene', {
      elements: this.players.map(p => p.element)
    })
  }

  private goToMenu() {
    this.scene.start('MenuScene')
  }
}
