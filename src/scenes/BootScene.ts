import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT, ELEMENTS, Element } from '../config'
import { TextureGenerator } from '../graphics/TextureGenerator'

export class BootScene extends Phaser.Scene {
  private loadingBar!: Phaser.GameObjects.Graphics
  private progressBar!: Phaser.GameObjects.Graphics
  private progressText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    this.createLoadingScreen()
    this.generateGameAssets()
  }

  private createLoadingScreen() {
    const width = GAME_WIDTH
    const height = GAME_HEIGHT

    this.cameras.main.setBackgroundColor(0x0f0f23)

    // 动态背景元素
    for (let i = 0; i < 50; i++) {
      const star = this.add.graphics()
      star.fillStyle(0xffffff, Math.random() * 0.5 + 0.2)
      star.fillCircle(0, 0, Math.random() * 2 + 1)
      star.setPosition(Math.random() * width, Math.random() * height)

      this.tweens.add({
        targets: star,
        alpha: Math.random() * 0.3 + 0.1,
        duration: Math.random() * 2000 + 1000,
        yoyo: true,
        repeat: -1
      })
    }

    // 元素图标环绕
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    const centerX = width / 2
    const centerY = height / 2 - 50

    elements.forEach((element, i) => {
      const data = ELEMENTS[element]
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2
      const radius = 150

      const icon = this.add.text(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
        data.emoji,
        { fontSize: '48px' }
      ).setOrigin(0.5)

      this.tweens.add({
        targets: icon,
        y: icon.y - 10,
        duration: 1000 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })

      // 连线
      const line = this.add.graphics()
      line.lineStyle(2, data.color, 0.3)
      line.beginPath()
      line.moveTo(centerX, centerY)
      line.lineTo(icon.x, icon.y)
      line.strokePath()
    })

    // 标题
    const title = this.add.text(centerX, centerY, '元素战士', {
      fontSize: '72px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5)

    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // 副标题
    this.add.text(centerX, centerY + 60, '亲子格斗游戏', {
      fontSize: '28px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)

    // 加载条背景
    this.loadingBar = this.add.graphics()
    this.loadingBar.fillStyle(0x222222, 1)
    this.loadingBar.fillRoundedRect(centerX - 200, height - 120, 400, 30, 15)

    // 加载条进度
    this.progressBar = this.add.graphics()

    // 加载文字
    this.progressText = this.add.text(centerX, height - 70, '正在生成资源...', {
      fontSize: '20px',
      color: '#888888',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
  }

  private generateGameAssets() {
    const generator = new TextureGenerator(this)

    // 定义生成步骤
    const steps = [
      { name: '玩家纹理', fn: () => this.generatePlayerTextures(generator) },
      { name: '敌人纹理', fn: () => this.generateEnemyTextures(generator) },
      { name: '子弹纹理', fn: () => this.generateBulletTextures(generator) },
      { name: '粒子纹理', fn: () => this.generateParticleTextures(generator) },
      { name: 'UI纹理', fn: () => this.generateUITextures(generator) }
    ]

    let currentStep = 0

    // 逐步生成，更新进度
    const generateNext = () => {
      if (currentStep >= steps.length) {
        this.onGenerationComplete()
        return
      }

      const step = steps[currentStep]
      this.progressText.setText(`正在生成${step.name}...`)
      this.updateProgress(currentStep / steps.length)

      // 执行生成
      step.fn()
      currentStep++

      // 下一帧继续
      this.time.delayedCall(10, generateNext)
    }

    generateNext()
  }

  private generatePlayerTextures(generator: TextureGenerator) {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    elements.forEach(element => {
      // 身体纹理
      const bodyKey = `player_body_${element}`
      if (!this.textures.exists(bodyKey)) {
        const graphics = this.add.graphics()
        const elementData = ELEMENTS[element]
        graphics.fillStyle(elementData.color, 1)
        graphics.fillRoundedRect(20, 5, 50, 80, 15)
        graphics.fillStyle(0xffffff, 0.4)
        graphics.fillRoundedRect(25, 10, 15, 30, 8)
        graphics.generateTexture(bodyKey, 90, 90)
        graphics.destroy()
      }

      // 光晕纹理
      const glowKey = `player_glow_${element}`
      if (!this.textures.exists(glowKey)) {
        const graphics = this.add.graphics()
        const elementData = ELEMENTS[element]
        graphics.fillStyle(elementData.color, 0.3)
        graphics.fillCircle(60, 60, 45)
        graphics.generateTexture(glowKey, 120, 120)
        graphics.destroy()
      }
    })
  }

  private generateEnemyTextures(_generator: TextureGenerator) {
    // 乾坤法师纹理预生成
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']

    elements.forEach(element => {
      const key = `sorcerer_qiankun_${element}`
      if (this.textures.exists(key)) return

      const g = this.add.graphics()
      const c = ELEMENTS[element].color

      const tw = 170, th = 210, bw = 96, bh = 135

      const cx = tw / 2
      const baseY = th - 10
      const robeTop = baseY - bh
      const robeHalfTop = bw * 0.28
      const robeHalfBot = bw * 0.52
      const robeColor = 0x1e0040
      const robeMid   = 0x2e006e

      // 外发光
      g.fillStyle(c, 0.2)
      g.fillCircle(cx, baseY - bh * 0.55, bw * 0.8)

      // 法袍
      g.fillStyle(robeColor, 1)
      g.fillTriangle(cx - robeHalfBot, baseY, cx + robeHalfBot, baseY, cx, robeTop - bh * 0.08)
      g.fillStyle(robeMid, 1)
      g.fillRect(cx - robeHalfTop, robeTop, robeHalfTop * 2, bh)
      g.fillStyle(robeColor, 1)
      g.fillRect(cx - robeHalfBot, baseY - bh * 0.25, robeHalfBot * 2, bh * 0.25)

      // 法袍纹路
      g.lineStyle(2, c, 0.7)
      g.beginPath(); g.moveTo(cx, robeTop + bh * 0.08); g.lineTo(cx, baseY); g.strokePath()
      g.lineStyle(2.5, c, 0.9)
      g.beginPath()
      g.moveTo(cx - robeHalfTop * 0.9, robeTop + bh * 0.45)
      g.lineTo(cx + robeHalfTop * 0.9, robeTop + bh * 0.45)
      g.strokePath()
      g.lineStyle(1.5, c, 0.4)
      g.beginPath()
      g.moveTo(cx - robeHalfTop * 0.7, robeTop + bh * 0.65)
      g.lineTo(cx + robeHalfTop * 0.7, robeTop + bh * 0.65)
      g.strokePath()

      // 头部
      const headR = bw * 0.32
      const headCY = robeTop - headR * 0.65
      g.fillStyle(0xffddcc, 1)
      g.fillCircle(cx, headCY, headR)
      g.fillStyle(0xf5c5a3, 1)
      g.fillCircle(cx, headCY + headR * 0.2, headR * 0.9)

      // 法帽
      const hatBrimW = headR * 2.4
      const hatBrimH = headR * 0.38
      const hatTipH = headR * 2.4
      g.fillStyle(0x0d001f, 1)
      g.fillEllipse(cx, headCY - headR * 0.6, hatBrimW, hatBrimH)
      g.fillStyle(robeColor, 1)
      g.fillTriangle(
        cx - hatBrimW * 0.42, headCY - headR * 0.6,
        cx + hatBrimW * 0.42, headCY - headR * 0.6,
        cx, headCY - headR * 0.6 - hatTipH
      )
      g.lineStyle(2, c, 0.4)
      g.beginPath()
      g.moveTo(cx - hatBrimW * 0.2, headCY - headR * 0.6 - hatTipH * 0.3)
      g.lineTo(cx + hatBrimW * 0.12, headCY - headR * 0.6 - hatTipH * 0.7)
      g.strokePath()
      g.fillStyle(c, 1)
      this.drawBootStar(g, cx, headCY - headR * 0.6 - hatTipH * 0.55, headR * 0.2, headR * 0.1, 5)

      // 眼睛
      const eyeY = headCY - headR * 0.08
      const eyeSpacing = headR * 0.48
      const eyeR = headR * 0.25
      g.fillStyle(0xffffff, 1)
      g.fillCircle(cx - eyeSpacing, eyeY, eyeR)
      g.fillCircle(cx + eyeSpacing, eyeY, eyeR)
      g.fillStyle(c, 1)
      g.fillCircle(cx - eyeSpacing, eyeY, eyeR * 0.68)
      g.fillCircle(cx + eyeSpacing, eyeY, eyeR * 0.68)
      g.fillStyle(0x000000, 1)
      g.fillCircle(cx - eyeSpacing + eyeR * 0.18, eyeY, eyeR * 0.32)
      g.fillCircle(cx + eyeSpacing + eyeR * 0.18, eyeY, eyeR * 0.32)
      g.fillStyle(0xffffff, 0.9)
      g.fillCircle(cx - eyeSpacing + eyeR * 0.35, eyeY - eyeR * 0.32, eyeR * 0.16)
      g.fillCircle(cx + eyeSpacing + eyeR * 0.35, eyeY - eyeR * 0.32, eyeR * 0.16)

      // 嘴
      g.lineStyle(1.5, 0x660000, 1)
      g.beginPath(); g.arc(cx, headCY + headR * 0.38, headR * 0.3, 0.15, Math.PI - 0.15); g.strokePath()
      g.fillStyle(0xffffff, 1)
      g.fillTriangle(cx - headR * 0.1, headCY + headR * 0.38, cx - headR * 0.03, headCY + headR * 0.38, cx - headR * 0.065, headCY + headR * 0.5)
      g.fillTriangle(cx + headR * 0.03, headCY + headR * 0.38, cx + headR * 0.1, headCY + headR * 0.38, cx + headR * 0.065, headCY + headR * 0.5)

      // 法杖
      const sx = cx + robeHalfBot * 0.88
      g.lineStyle(5, 0x6b4f12, 1)
      g.beginPath(); g.moveTo(sx, baseY - 5); g.lineTo(sx, robeTop - bh * 0.25); g.strokePath()
      g.lineStyle(3, 0xd4a017, 1)
      g.beginPath(); g.moveTo(sx, baseY - 5); g.lineTo(sx, robeTop - bh * 0.25); g.strokePath()
      g.fillStyle(c, 1)
      g.fillCircle(sx, robeTop - bh * 0.25 - 12, 12)
      g.fillStyle(0xffffff, 0.5)
      g.fillCircle(sx - 4, robeTop - bh * 0.25 - 15, 5)
      g.fillStyle(c, 0.4)
      g.fillCircle(sx, robeTop - bh * 0.25 - 12, 18)

      g.generateTexture(key, tw, th)
      g.destroy()
    })
  }

  private drawBootStar(g: Phaser.GameObjects.Graphics, cx: number, cy: number, outer: number, inner: number, points: number) {
    const step = Math.PI / points
    g.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner
      const angle = i * step - Math.PI / 2
      if (i === 0) g.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
      else g.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
    }
    g.closePath()
    g.fillPath()
  }

  private generateBulletTextures(generator: TextureGenerator) {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']

    elements.forEach(element => {
      for (let level = 0; level <= 3; level++) {
        const elementData = ELEMENTS[element]
        const size = 10 + level * 5

        // 主体
        const bodyKey = `bullet_body_${element}_${level}`
        if (!this.textures.exists(bodyKey)) {
          const graphics = this.add.graphics()
          const textureSize = size * 2 + 10
          graphics.fillStyle(elementData.color, 1)
          graphics.fillCircle(textureSize / 2, textureSize / 2, size)
          graphics.fillStyle(0xffffff, 0.9)
          graphics.fillCircle(textureSize / 2 - size / 3, textureSize / 2 - size / 3, size / 2.5)
          graphics.generateTexture(bodyKey, textureSize, textureSize)
          graphics.destroy()
        }

        // 光晕
        const glowKey = `bullet_glow_${element}_${level}`
        if (!this.textures.exists(glowKey)) {
          const graphics = this.add.graphics()
          const glowSize = size + 10
          const textureSize = glowSize * 2 + 20
          graphics.fillStyle(elementData.color, 0.4)
          graphics.fillCircle(textureSize / 2, textureSize / 2, glowSize)
          graphics.generateTexture(glowKey, textureSize, textureSize)
          graphics.destroy()
        }

        // 环
        if (level >= 1) {
          const ringKey = `bullet_ring_${element}_${level}`
          if (!this.textures.exists(ringKey)) {
            const graphics = this.add.graphics()
            const textureSize = (size + 10) * 2 + 10
            graphics.lineStyle(2 + level, elementData.color, 0.8)
            graphics.strokeCircle(textureSize / 2, textureSize / 2, size + 5)
            graphics.generateTexture(ringKey, textureSize, textureSize)
            graphics.destroy()
          }
        }

        // 光柱
        if (level >= 3) {
          const beamKey = `bullet_beam_${element}`
          if (!this.textures.exists(beamKey)) {
            const graphics = this.add.graphics()
            graphics.fillStyle(elementData.color, 0.5)
            graphics.fillRect(0, 0, 30, 100)
            graphics.fillStyle(elementData.color, 0.3)
            graphics.fillRect(5, 0, 20, 100)
            graphics.fillStyle(0xffffff, 0.2)
            graphics.fillRect(10, 0, 10, 100)
            graphics.generateTexture(beamKey, 30, 100)
            graphics.destroy()
          }
        }
      }
    })
  }

  private generateParticleTextures(generator: TextureGenerator) {
    // 白色粒子（通用）
    if (!this.textures.exists('particle_white')) {
      const graphics = this.add.graphics()
      graphics.fillStyle(0xffffff, 1)
      graphics.fillCircle(8, 8, 8)
      graphics.fillStyle(0xffffff, 0.5)
      graphics.fillCircle(6, 6, 3)
      graphics.generateTexture('particle_white', 16, 16)
      graphics.destroy()
    }

    // 星星粒子
    if (!this.textures.exists('particle_star')) {
      const graphics = this.add.graphics()
      graphics.fillStyle(0xffffff, 1)
      // 手动绘制星星形状
      const cx = 16, cy = 16, points = 5, outer = 12, inner = 6
      const step = Math.PI / points
      graphics.beginPath()
      for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outer : inner
        const angle = i * step - Math.PI / 2
        const x = cx + Math.cos(angle) * radius
        const y = cy + Math.sin(angle) * radius
        if (i === 0) graphics.moveTo(x, y)
        else graphics.lineTo(x, y)
      }
      graphics.closePath()
      graphics.fillPath()
      graphics.generateTexture('particle_star', 32, 32)
      graphics.destroy()
    }

    // 各元素粒子
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    elements.forEach(element => {
      const key = `particle_${element}`
      if (!this.textures.exists(key)) {
        const graphics = this.add.graphics()
        graphics.fillStyle(ELEMENTS[element].color, 1)
        graphics.fillCircle(8, 8, 8)
        graphics.generateTexture(key, 16, 16)
        graphics.destroy()
      }
    })
  }

  private generateUITextures(generator: TextureGenerator) {
    // 进度条背景
    if (!this.textures.exists('progress_bg')) {
      const graphics = this.add.graphics()
      graphics.fillStyle(0x333333, 1)
      graphics.fillRoundedRect(0, 0, 100, 12, 6)
      graphics.generateTexture('progress_bg', 100, 12)
      graphics.destroy()
    }

    // 进度条填充
    if (!this.textures.exists('progress_fill')) {
      const graphics = this.add.graphics()
      graphics.fillStyle(0x00ff00, 1)
      graphics.fillRoundedRect(0, 0, 100, 12, 6)
      graphics.fillStyle(0xffffff, 0.3)
      graphics.fillRoundedRect(0, 0, 100, 6, { tl: 6, tr: 6, bl: 0, br: 0 })
      graphics.generateTexture('progress_fill', 100, 12)
      graphics.destroy()
    }
  }

  private updateProgress(value: number) {
    const width = GAME_WIDTH
    const height = GAME_HEIGHT

    this.progressBar.clear()

    // 渐变色
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(
      { r: 72, g: 219, b: 251 },
      { r: 254, g: 202, b: 87 },
      100,
      value * 100
    )

    this.progressBar.fillStyle(
      Phaser.Display.Color.GetColor(color.r, color.g, color.b),
      1
    )
    this.progressBar.fillRoundedRect(
      width / 2 - 195,
      height - 115,
      390 * value,
      20,
      10
    )
  }

  private onGenerationComplete() {
    this.updateProgress(1)
    this.progressText.setText('加载完成！')

    this.time.delayedCall(500, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0)
      this.time.delayedCall(500, () => {
        this.scene.start('MenuScene')
      })
    })
  }
}
