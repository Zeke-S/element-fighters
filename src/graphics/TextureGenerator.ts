import Phaser from 'phaser'
import { Element, ELEMENTS } from '../config'
import { EnemyType } from '../entities/Enemy'

/**
 * 纹理生成器 - 在游戏启动时预生成所有纹理
 * 将程序化图形缓存为可复用的精灵纹理，提升渲染性能
 */
export class TextureGenerator {
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  /**
   * 生成所有游戏纹理
   */
  generateAll(): void {
    this.generatePlayerTextures()
    this.generateEnemyTextures()
    this.generateBulletTextures()
    this.generateParticleTextures()
    this.generateUITextures()
  }

  /**
   * 生成玩家纹理
   */
  private generatePlayerTextures(): void {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']

    elements.forEach(element => {
      this.generatePlayerBody(element)
      this.generatePlayerGlow(element)
    })
  }

  /**
   * 生成玩家身体纹理
   */
  private generatePlayerBody(element: Element): string {
    const key = `player_body_${element}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]
    const size = 90

    // 身体主体
    graphics.fillStyle(elementData.color, 1)
    graphics.fillRoundedRect(20, 5, 50, 80, 15)

    // 高光
    graphics.fillStyle(0xffffff, 0.4)
    graphics.fillRoundedRect(25, 10, 15, 30, 8)

    // 生成纹理
    graphics.generateTexture(key, size, size)
    graphics.destroy()

    return key
  }

  /**
   * 生成玩家光晕纹理
   */
  private generatePlayerGlow(element: Element): string {
    const key = `player_glow_${element}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]
    const size = 120

    // 光晕
    graphics.fillStyle(elementData.color, 0.3)
    graphics.fillCircle(size / 2, size / 2, 45)

    graphics.generateTexture(key, size, size)
    graphics.destroy()

    return key
  }

  /**
   * 生成敌人纹理
   */
  private generateEnemyTextures(): void {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    const types: EnemyType[] = ['small', 'medium', 'boss']

    types.forEach(type => {
      elements.forEach(element => {
        this.generateEnemyBody(type, element)
      })
    })
  }

  /**
   * 生成敌人身体纹理
   */
  private generateEnemyBody(type: EnemyType, element: Element): string {
    const key = `enemy_${type}_${element}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]

    let size: number, textureSize: number
    switch (type) {
      case 'small':
        size = 45
        textureSize = 80
        break
      case 'medium':
        size = 65
        textureSize = 100
        break
      case 'boss':
        size = 100
        textureSize = 140
        break
    }

    const offset = (textureSize - size) / 2

    // 身体光晕
    graphics.fillStyle(elementData.color, 0.2)
    graphics.fillCircle(textureSize / 2, textureSize / 2, size / 2 + 10)

    // 身体主体
    graphics.fillStyle(elementData.color, 1)
    graphics.fillRoundedRect(offset, offset, size, size, 12)

    // 条纹装饰
    graphics.fillStyle(0x000000, 0.15)
    for (let i = 0; i < 3; i++) {
      graphics.fillRect(
        offset + 5 + i * 15,
        offset + 10,
        8,
        size - 20
      )
    }

    // 角
    graphics.fillStyle(elementData.color, 1)
    graphics.fillTriangle(
      offset + size / 3, offset,
      offset + size / 4, offset - 18,
      offset + size / 5, offset
    )
    graphics.fillTriangle(
      offset + size * 2 / 3, offset,
      offset + size * 3 / 4, offset - 18,
      offset + size * 4 / 5, offset
    )

    // 眼睛
    const eyeSize = type === 'boss' ? 14 : type === 'medium' ? 10 : 8
    const eyeY = type === 'boss' ? textureSize / 2 - 10 : textureSize / 2 - 5
    const eyeSpacing = size / 4

    // 左眼
    graphics.fillStyle(0xffffff, 1)
    graphics.fillCircle(textureSize / 2 - eyeSpacing, eyeY, eyeSize)
    graphics.fillStyle(0xff0000, 1)
    graphics.fillCircle(textureSize / 2 - eyeSpacing, eyeY, eyeSize / 2)
    graphics.fillStyle(0x000000, 1)
    graphics.fillCircle(textureSize / 2 - eyeSpacing + 2, eyeY, eyeSize / 4)

    // 右眼
    graphics.fillStyle(0xffffff, 1)
    graphics.fillCircle(textureSize / 2 + eyeSpacing, eyeY, eyeSize)
    graphics.fillStyle(0xff0000, 1)
    graphics.fillCircle(textureSize / 2 + eyeSpacing, eyeY, eyeSize / 2)
    graphics.fillStyle(0x000000, 1)
    graphics.fillCircle(textureSize / 2 + eyeSpacing + 2, eyeY, eyeSize / 4)

    graphics.generateTexture(key, textureSize, textureSize)
    graphics.destroy()

    return key
  }

  /**
   * 生成子弹纹理
   */
  private generateBulletTextures(): void {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']

    elements.forEach(element => {
      for (let level = 0; level <= 3; level++) {
        this.generateBulletBody(element, level)
        this.generateBulletGlow(element, level)
        if (level >= 1) {
          this.generateBulletRing(element, level)
        }
        if (level >= 3) {
          this.generateBulletBeam(element)
        }
      }
    })
  }

  /**
   * 生成子弹主体纹理
   */
  private generateBulletBody(element: Element, chargeLevel: number): string {
    const key = `bullet_body_${element}_${chargeLevel}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]
    const size = 10 + chargeLevel * 5
    const textureSize = size * 2 + 10

    // 子弹主体
    graphics.fillStyle(elementData.color, 1)
    graphics.fillCircle(textureSize / 2, textureSize / 2, size)

    // 高光
    graphics.fillStyle(0xffffff, 0.9)
    graphics.fillCircle(textureSize / 2 - size / 3, textureSize / 2 - size / 3, size / 2.5)

    graphics.generateTexture(key, textureSize, textureSize)
    graphics.destroy()

    return key
  }

  /**
   * 生成子弹光晕纹理
   */
  private generateBulletGlow(element: Element, chargeLevel: number): string {
    const key = `bullet_glow_${element}_${chargeLevel}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]
    const size = 10 + chargeLevel * 5
    const glowSize = size + 10
    const textureSize = glowSize * 2 + 20

    graphics.fillStyle(elementData.color, 0.4)
    graphics.fillCircle(textureSize / 2, textureSize / 2, glowSize)

    graphics.generateTexture(key, textureSize, textureSize)
    graphics.destroy()

    return key
  }

  /**
   * 生成子弹环形纹理
   */
  private generateBulletRing(element: Element, chargeLevel: number): string {
    const key = `bullet_ring_${element}_${chargeLevel}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]
    const size = 10 + chargeLevel * 5
    const textureSize = (size + 10) * 2 + 10

    graphics.lineStyle(2 + chargeLevel, elementData.color, 0.8)
    graphics.strokeCircle(textureSize / 2, textureSize / 2, size + 5)

    graphics.generateTexture(key, textureSize, textureSize)
    graphics.destroy()

    return key
  }

  /**
   * 生成子弹光柱纹理
   */
  private generateBulletBeam(element: Element): string {
    const key = `bullet_beam_${element}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const elementData = ELEMENTS[element]

    // 光柱（渐变效果）
    graphics.fillStyle(elementData.color, 0.5)
    graphics.fillRect(0, 0, 30, 100)
    graphics.fillStyle(elementData.color, 0.3)
    graphics.fillRect(5, 0, 20, 100)
    graphics.fillStyle(0xffffff, 0.2)
    graphics.fillRect(10, 0, 10, 100)

    graphics.generateTexture(key, 30, 100)
    graphics.destroy()

    return key
  }

  /**
   * 生成粒子纹理
   */
  private generateParticleTextures(): void {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']

    // 通用白色粒子（用于着色）
    this.generateParticle('white', 0xffffff)

    // 各元素粒子
    elements.forEach(element => {
      this.generateParticle(element, ELEMENTS[element].color)
    })

    // 特效粒子
    this.generateStarParticle()
    this.generateSparkParticle()
  }

  /**
   * 生成基础粒子纹理
   */
  private generateParticle(name: string, color: number): string {
    const key = `particle_${name}`
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    graphics.fillStyle(color, 1)
    graphics.fillCircle(8, 8, 8)
    graphics.fillStyle(0xffffff, 0.5)
    graphics.fillCircle(6, 6, 3)

    graphics.generateTexture(key, 16, 16)
    graphics.destroy()

    return key
  }

  /**
   * 生成星星粒子
   */
  private generateStarParticle(): string {
    const key = 'particle_star'
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    graphics.fillStyle(0xffffff, 1)
    this.drawStar(graphics, 16, 16, 5, 12, 6)

    graphics.generateTexture(key, 32, 32)
    graphics.destroy()

    return key
  }

  /**
   * 生成火花粒子
   */
  private generateSparkParticle(): string {
    const key = 'particle_spark'
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    graphics.fillStyle(0xffffff, 1)
    graphics.fillTriangle(8, 0, 0, 16, 16, 16)

    graphics.generateTexture(key, 16, 16)
    graphics.destroy()

    return key
  }

  /**
   * 绘制星星形状
   */
  private drawStar(graphics: Phaser.GameObjects.Graphics, cx: number, cy: number, points: number, outerRadius: number, innerRadius: number): void {
    const step = Math.PI / points
    graphics.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      const angle = i * step - Math.PI / 2
      const x = cx + Math.cos(angle) * radius
      const y = cy + Math.sin(angle) * radius
      if (i === 0) graphics.moveTo(x, y)
      else graphics.lineTo(x, y)
    }
    graphics.closePath()
    graphics.fillPath()
  }

  /**
   * 生成UI纹理
   */
  private generateUITextures(): void {
    this.generateButtonTextures()
    this.generateProgressBarTextures()
    this.generatePanelTexture()
  }

  /**
   * 生成按钮纹理
   */
  private generateButtonTextures(): void {
    const styles = ['primary', 'secondary', 'danger']
    const colors = [0x48dbfb, 0x00b894, 0xff6b6b]

    styles.forEach((style, index) => {
      this.generateButton(style, colors[index])
    })

    // 元素按钮
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    elements.forEach(element => {
      this.generateButton(`element_${element}`, ELEMENTS[element].color)
    })
  }

  /**
   * 生成单个按钮纹理
   */
  private generateButton(style: string, color: number): string {
    const key = `btn_${style}`
    if (this.scene.textures.exists(key)) return key

    const width = 200
    const height = 60
    const radius = 12

    const graphics = this.scene.add.graphics()

    // 按钮背景
    graphics.fillStyle(color, 1)
    graphics.fillRoundedRect(0, 0, width, height, radius)

    // 高光
    graphics.fillStyle(0xffffff, 0.2)
    graphics.fillRoundedRect(0, 0, width, height / 2, { tl: radius, tr: radius, bl: 0, br: 0 })

    // 边框
    graphics.lineStyle(2, 0xffffff, 0.3)
    graphics.strokeRoundedRect(0, 0, width, height, radius)

    graphics.generateTexture(key, width, height)
    graphics.destroy()

    return key
  }

  /**
   * 生成进度条纹理
   */
  private generateProgressBarTextures(): void {
    // 背景
    const bgKey = 'progress_bg'
    if (!this.scene.textures.exists(bgKey)) {
      const graphics = this.scene.add.graphics()
      graphics.fillStyle(0x333333, 1)
      graphics.fillRoundedRect(0, 0, 100, 12, 6)
      graphics.generateTexture(bgKey, 100, 12)
      graphics.destroy()
    }

    // 填充
    const fillKey = 'progress_fill'
    if (!this.scene.textures.exists(fillKey)) {
      const graphics = this.scene.add.graphics()
      graphics.fillStyle(0x00ff00, 1)
      graphics.fillRoundedRect(0, 0, 100, 12, 6)
      graphics.fillStyle(0xffffff, 0.3)
      graphics.fillRoundedRect(0, 0, 100, 6, { tl: 6, tr: 6, bl: 0, br: 0 })
      graphics.generateTexture(fillKey, 100, 12)
      graphics.destroy()
    }
  }

  /**
   * 生成面板纹理
   */
  private generatePanelTexture(): string {
    const key = 'panel'
    if (this.scene.textures.exists(key)) return key

    const graphics = this.scene.add.graphics()
    const width = 240
    const height = 180
    const radius = 15

    // 背景
    graphics.fillStyle(0x1a1a2e, 0.95)
    graphics.fillRoundedRect(0, 0, width, height, radius)

    // 边框
    graphics.lineStyle(3, 0x48dbfb)
    graphics.strokeRoundedRect(0, 0, width, height, radius)

    graphics.generateTexture(key, width, height)
    graphics.destroy()

    return key
  }
}
