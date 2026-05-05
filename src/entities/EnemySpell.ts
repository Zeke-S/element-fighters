import Phaser from 'phaser'
import { Element, ELEMENTS, BOSS_CONFIG } from '../config'

export class EnemySpell extends Phaser.GameObjects.Container {
  public element: Element
  public damage: number = 35  // 增加伤害

  private lifeTimer: number = 6000
  private glowGraphic: Phaser.GameObjects.Graphics
  private velocityX: number = 0
  private velocityY: number = 0

  constructor(
    scene: Phaser.Scene,
    x: number, y: number,
    element: Element,
    targetX: number, targetY: number
  ) {
    super(scene, x, y)
    this.element = element

    const color = ELEMENTS[element].color

    // Outer glow
    this.glowGraphic = scene.add.graphics()
    this.glowGraphic.fillStyle(color, 0.22)
    this.glowGraphic.fillCircle(0, 0, 24)
    this.add(this.glowGraphic)

    // Dark core ring
    const ring = scene.add.graphics()
    ring.lineStyle(2, color, 0.7)
    ring.strokeCircle(0, 0, 16)
    this.add(ring)

    // Inner orb
    const orb = scene.add.graphics()
    orb.fillStyle(0x1a0035, 1)
    orb.fillCircle(0, 0, 13)
    orb.fillStyle(color, 0.85)
    orb.fillCircle(0, 0, 9)
    orb.fillStyle(0xffffff, 0.55)
    orb.fillCircle(-3, -3, 3)
    this.add(orb)

    scene.tweens.add({
      targets: this.glowGraphic,
      scaleX: 1.6, scaleY: 1.6, alpha: 0.08,
      duration: 350, yoyo: true, repeat: -1
    })
    scene.tweens.add({ targets: ring, angle: 360, duration: 900, repeat: -1 })

    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setSize(26, 26)
    body.setOffset(-13, -13)
    body.allowGravity = false

    const speed = BOSS_CONFIG.spellSpeed || 220  // 使用配置的速度
    const angle = Phaser.Math.Angle.Between(x, y, targetX, targetY)
    this.velocityX = Math.cos(angle) * speed
    this.velocityY = Math.sin(angle) * speed
  }

  update(delta: number) {
    // 手动更新位置
    this.x += this.velocityX * (delta / 1000)
    this.y += this.velocityY * (delta / 1000)

    this.lifeTimer -= delta
    if (this.lifeTimer <= 0) this.destroy()
  }

  deflect() {
    const burst = this.scene.add.graphics()
    burst.fillStyle(ELEMENTS[this.element].color, 0.9)
    burst.fillCircle(0, 0, 16)
    burst.setPosition(this.x, this.y)
    this.scene.tweens.add({
      targets: burst, scaleX: 4, scaleY: 4, alpha: 0,
      duration: 280, onComplete: () => burst.destroy()
    })
    this.destroy()
  }
}
