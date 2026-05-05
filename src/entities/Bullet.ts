import Phaser from 'phaser'
import { Element, ELEMENTS } from '../config'
import { ParticleManager } from '../graphics/ParticleManager'

export class Bullet extends Phaser.GameObjects.Container {
  public element: Element
  public damage: number = 10
  public speed: number = 500
  public chargeLevel: number = 0
  private bodySprite: Phaser.GameObjects.Sprite
  private glow: Phaser.GameObjects.Sprite
  private ring?: Phaser.GameObjects.Sprite
  private beam?: Phaser.GameObjects.Sprite
  private scene: Phaser.Scene
  private trailTimer: Phaser.Time.TimerEvent | null = null  // 存引用，销毁时清理
  private static particleManager: ParticleManager

  constructor(scene: Phaser.Scene, x: number, y: number, element: Element, chargeLevel: number = 0) {
    super(scene, x, y)
    this.scene = scene
    this.element = element
    this.chargeLevel = chargeLevel

    if (!Bullet.particleManager) {
      Bullet.particleManager = new ParticleManager(scene)
    }

    this.damage = 10 + chargeLevel * 15
    const size = 10 + chargeLevel * 5
    const elementData = ELEMENTS[element]

    // 光晕
    const glowKey = `bullet_glow_${element}_${chargeLevel}`
    this.glow = scene.add.sprite(0, 0,
      scene.textures.exists(glowKey) ? glowKey : this.createGlowTexture(element, chargeLevel))
    this.add(this.glow)

    // 主体
    const bodyKey = `bullet_body_${element}_${chargeLevel}`
    this.bodySprite = scene.add.sprite(0, 0,
      scene.textures.exists(bodyKey) ? bodyKey : this.createBodyTexture(element, chargeLevel))
    this.add(this.bodySprite)

    // 蓄力1级：外环
    if (chargeLevel >= 1) {
      const ringKey = `bullet_ring_${element}_${chargeLevel}`
      this.ring = scene.add.sprite(0, 0,
        scene.textures.exists(ringKey) ? ringKey : this.createRingTexture(element, chargeLevel))
      this.add(this.ring)
    }

    // 蓄力2级：旋转
    if (chargeLevel >= 2) {
      this.scene.tweens.add({
        targets: this,
        angle: 360,
        duration: 1000,
        repeat: -1
      })
    }

    // 蓄力3级：光柱
    if (chargeLevel >= 3) {
      const beamKey = `bullet_beam_${element}`
      this.beam = scene.add.sprite(0, -50,
        scene.textures.exists(beamKey) ? beamKey : this.createBeamTexture(element))
      this.add(this.beam)
    }

    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setSize(size * 2, size * 2)
    // ★ 关键修复：物理体居中对齐视觉中心
    body.setOffset(-size, -size)

    scene.tweens.add({
      targets: this.glow,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0.2,
      duration: 200,
      yoyo: true,
      repeat: -1
    })

    this.startTrailEffect()
  }

  private createGlowTexture(element: Element, chargeLevel: number): string {
    const key = `bullet_glow_${element}_${chargeLevel}`
    const g = this.scene.add.graphics()
    const size = 10 + chargeLevel * 5
    const glowSize = size + 10
    const textureSize = glowSize * 2 + 20
    g.fillStyle(ELEMENTS[element].color, 0.4)
    g.fillCircle(textureSize / 2, textureSize / 2, glowSize)
    g.generateTexture(key, textureSize, textureSize)
    g.destroy()
    return key
  }

  private createBodyTexture(element: Element, chargeLevel: number): string {
    const key = `bullet_body_${element}_${chargeLevel}`
    const g = this.scene.add.graphics()
    const size = 10 + chargeLevel * 5
    const textureSize = size * 2 + 10
    g.fillStyle(ELEMENTS[element].color, 1)
    g.fillCircle(textureSize / 2, textureSize / 2, size)
    g.fillStyle(0xffffff, 0.9)
    g.fillCircle(textureSize / 2 - size / 3, textureSize / 2 - size / 3, size / 2.5)
    g.generateTexture(key, textureSize, textureSize)
    g.destroy()
    return key
  }

  private createRingTexture(element: Element, chargeLevel: number): string {
    const key = `bullet_ring_${element}_${chargeLevel}`
    const g = this.scene.add.graphics()
    const size = 10 + chargeLevel * 5
    const textureSize = (size + 10) * 2 + 10
    g.lineStyle(2 + chargeLevel, ELEMENTS[element].color, 0.8)
    g.strokeCircle(textureSize / 2, textureSize / 2, size + 5)
    g.generateTexture(key, textureSize, textureSize)
    g.destroy()
    return key
  }

  private createBeamTexture(element: Element): string {
    const key = `bullet_beam_${element}`
    const g = this.scene.add.graphics()
    g.fillStyle(ELEMENTS[element].color, 0.5)
    g.fillRect(0, 0, 30, 100)
    g.fillStyle(ELEMENTS[element].color, 0.3)
    g.fillRect(5, 0, 20, 100)
    g.fillStyle(0xffffff, 0.2)
    g.fillRect(10, 0, 10, 100)
    g.generateTexture(key, 30, 100)
    g.destroy()
    return key
  }

  private startTrailEffect(): void {
    // 存储 timer 引用，子弹销毁时一并移除
    this.trailTimer = this.scene.time.addEvent({
      delay: 30,
      callback: () => {
        if (this.active && this.scene) {
          Bullet.particleManager.emitTrail(this.x, this.y, this.element, this.chargeLevel)
        }
      },
      repeat: -1
    })
  }

  public damageMult: number = 1.0  // set to 1.5 when player is resonating
  private velocityX: number = 0
  private velocityY: number = 0

  fire() {
    this.velocityY = -this.speed
  }

  update(_delta: number) {
    // 手动更新位置（Container 物理体不会自动移动）
    this.x += this.velocityX * (_delta / 1000)
    this.y += this.velocityY * (_delta / 1000)
  }

  // Mild homing toward nearest enemy (called by GameScene each frame)
  homingTick(nearestX: number, nearestY: number) {
    const targetAngle = Phaser.Math.Angle.Between(this.x, this.y, nearestX, nearestY)
    const currentAngle = Math.atan2(this.velocityY, this.velocityX)
    const diff = Phaser.Math.Angle.Wrap(targetAngle - currentAngle)
    const corrected = currentAngle + diff * 0.12  // 12% correction per frame
    const spd = Math.sqrt(this.velocityX ** 2 + this.velocityY ** 2)
    this.velocityX = Math.cos(corrected) * spd
    this.velocityY = Math.sin(corrected) * spd
  }

  hitEnemy() {
    Bullet.particleManager.emitExplosion(this.x, this.y, this.element, this.chargeLevel)

    if (this.chargeLevel >= 2) {
      this.createShockwave()
    }

    this.destroy()
  }

  private createShockwave(): void {
    const shockwave = this.scene.add.graphics()
    shockwave.lineStyle(3, ELEMENTS[this.element].color, 0.8)
    shockwave.strokeCircle(0, 0, 10)
    shockwave.setPosition(this.x, this.y)

    this.scene.tweens.add({
      targets: shockwave,
      scaleX: 6,
      scaleY: 6,
      alpha: 0,
      duration: 400,
      onComplete: () => shockwave.destroy()
    })
  }

  destroy(): this {
    // 子弹销毁时停止 trail timer，防止悬空引用
    if (this.trailTimer) {
      this.trailTimer.remove()
      this.trailTimer = null
    }
    return super.destroy()
  }
}
