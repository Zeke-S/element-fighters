import Phaser from 'phaser'
import { Element, ELEMENTS } from '../config'

/**
 * 粒子管理器 - 使用Phaser原生粒子系统实现高效特效
 */
export class ParticleManager {
  private scene: Phaser.Scene
  private emitters: Map<string, Phaser.GameObjects.Particles.ParticleEmitter> = new Map()

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  /**
   * 创建子弹拖尾粒子
   */
  createBulletTrail(element: Element): Phaser.GameObjects.Particles.ParticleEmitter {
    const key = `trail_${element}`
    if (this.emitters.has(key)) return this.emitters.get(key)!

    const emitter = this.scene.add.particles(0, 0, 'particle_white', {
      speed: { min: 20, max: 50 },
      scale: { start: 0.5, end: 0.1 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 200,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })

    this.emitters.set(key, emitter)
    return emitter
  }

  /**
   * 发射拖尾粒子
   */
  emitTrail(x: number, y: number, element: Element, chargeLevel: number = 0): void {
    const emitter = this.createBulletTrail(element)
    emitter.setParticleTint(ELEMENTS[element].color)
    emitter.setScale({ start: 0.4 + chargeLevel * 0.1, end: 0 })
    emitter.emitParticle(1, x, y)
  }

  /**
   * 创建命中爆炸效果
   */
  createExplosion(element: Element, chargeLevel: number = 0): Phaser.GameObjects.Particles.ParticleEmitter {
    const key = `explosion_${element}_${chargeLevel}`
    if (this.emitters.has(key)) return this.emitters.get(key)!

    const baseSpeed = 100 + chargeLevel * 50
    const particleCount = 8 + chargeLevel * 4
    const baseScale = 0.6 + chargeLevel * 0.2

    const emitter = this.scene.add.particles(0, 0, 'particle_white', {
      speed: { min: baseSpeed, max: baseSpeed + 100 },
      angle: { min: 0, max: 360 },
      scale: { start: baseScale, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 300 + chargeLevel * 100,
      quantity: particleCount,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })

    this.emitters.set(key, emitter)
    return emitter
  }

  /**
   * 发射爆炸粒子
   */
  emitExplosion(x: number, y: number, element: Element, chargeLevel: number = 0): void {
    const emitter = this.createExplosion(element, chargeLevel)
    emitter.emitParticle(8 + chargeLevel * 4, x, y)
  }

  /**
   * 创建敌人死亡粒子
   */
  createDeathExplosion(element: Element, isBoss: boolean = false): Phaser.GameObjects.Particles.ParticleEmitter {
    const key = `death_${element}_${isBoss ? 'boss' : 'normal'}`
    if (this.emitters.has(key)) return this.emitters.get(key)!

    const particleCount = isBoss ? 30 : 15
    const speed = isBoss ? 200 : 150

    const emitter = this.scene.add.particles(0, 0, 'particle_white', {
      speed: { min: speed, max: speed + 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 500,
      quantity: particleCount,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })

    this.emitters.set(key, emitter)
    return emitter
  }

  /**
   * 发射死亡粒子
   */
  emitDeath(x: number, y: number, element: Element, isBoss: boolean = false): void {
    const emitter = this.createDeathExplosion(element, isBoss)
    emitter.emitParticle(isBoss ? 30 : 15, x, y)

    // 额外的星星粒子
    const starEmitter = this.scene.add.particles(0, 0, 'particle_star', {
      speed: { min: 50, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 600,
      quantity: isBoss ? 5 : 2,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })
    starEmitter.emitParticle(isBoss ? 5 : 2, x, y)
    starEmitter.destroy()
  }

  /**
   * 创建冲刺残影粒子
   */
  emitDashGhost(x: number, y: number, element: Element): void {
    const emitter = this.scene.add.particles(0, 0, 'particle_white', {
      speed: 0,
      scale: { start: 1.5, end: 0 },
      alpha: { start: 0.5, end: 0 },
      lifespan: 200,
      quantity: 1,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })
    emitter.emitParticle(1, x, y)
    emitter.destroy()
  }

  /**
   * 创建合体技粒子
   */
  emitComboAttack(x: number, y: number, elements: Element[]): void {
    elements.forEach((element, index) => {
      const delay = index * 100
      this.scene.time.delayedCall(delay, () => {
        const emitter = this.scene.add.particles(0, 0, 'particle_star', {
          speed: { min: 300, max: 500 },
          angle: { min: 0, max: 360 },
          scale: { start: 1, end: 0 },
          alpha: { start: 1, end: 0 },
          lifespan: 800,
          quantity: 20,
          tint: ELEMENTS[element].color,
          blendMode: 'ADD',
          emitting: false
        })
        emitter.emitParticle(20, x, y)
        emitter.destroy()
      })
    })
  }

  /**
   * 创建元素选择粒子
   */
  emitElementSelect(x: number, y: number, element: Element): void {
    const emitter = this.scene.add.particles(0, 0, 'particle_star', {
      speed: { min: 100, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 400,
      quantity: 8,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      emitting: false
    })
    emitter.emitParticle(8, x, y)
    emitter.destroy()
  }

  /**
   * 创建治愈粒子
   */
  emitHeal(x: number, y: number): void {
    const emitter = this.scene.add.particles(0, 0, 'particle_star', {
      speed: { min: 50, max: 100 },
      angle: { min: 270 - 45, max: 270 + 45 }, // 向上飘
      scale: { start: 0.6, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 600,
      quantity: 10,
      tint: 0x00ff00,
      blendMode: 'ADD',
      emitting: false
    })
    emitter.emitParticle(10, x, y)
    emitter.destroy()
  }

  /**
   * 创建蓄力粒子（环绕效果）
   */
  startChargeEffect(x: number, y: number, element: Element): Phaser.GameObjects.Particles.ParticleEmitter {
    const emitter = this.scene.add.particles(x, y, 'particle_white', {
      speed: { min: 30, max: 60 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.3, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 300,
      tint: ELEMENTS[element].color,
      blendMode: 'ADD',
      frequency: 50
    })
    return emitter
  }

  /**
   * 创建护盾粒子
   */
  emitShield(x: number, y: number): void {
    const emitter = this.scene.add.particles(0, 0, 'particle_white', {
      speed: { min: 80, max: 120 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 400,
      quantity: 15,
      tint: 0x48dbfb,
      blendMode: 'ADD',
      emitting: false
    })
    emitter.emitParticle(15, x, y)
    emitter.destroy()
  }

  /**
   * 清理所有粒子发射器
   */
  cleanup(): void {
    this.emitters.forEach(emitter => {
      emitter.destroy()
    })
    this.emitters.clear()
  }
}
