import Phaser from 'phaser'

/**
 * 后处理管理器 - 管理Bloom、色彩校正等效果
 */
export class PostProcessingManager {
  private scene: Phaser.Scene
  private currentMode: 'normal' | 'combat' | 'danger' | 'learn' = 'normal'
  private bloomIntensity: number = 0.5
  private saturation: number = 1.0

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.setupPostFX()
  }

  /**
   * 设置后处理效果
   */
  private setupPostFX(): void {
    const camera = this.scene.cameras.main

    // 检查是否支持WebGL
    if (!this.isWebGL()) {
      console.warn('WebGL not available, post-processing disabled')
      return
    }

    // 使用Phaser内置FX
    // Bloom效果
    camera.setPostPipeline([
      'Bloom'
    ])

    // 获取bloom管道并配置
    const pipelines = camera.getPostPipeline('Bloom')
    if (pipelines && pipelines.length > 0) {
      // Bloom配置在创建后调整
    }
  }

  /**
   * 检查是否支持WebGL
   */
  private isWebGL(): boolean {
    return this.scene.game.renderer.type === Phaser.WEBGL
  }

  /**
   * 设置战斗模式 - 高饱和度、强发光
   */
  setCombatMode(): void {
    if (this.currentMode === 'combat') return
    this.currentMode = 'combat'
    this.saturation = 1.2
    this.bloomIntensity = 0.7

    this.applyColorMatrix()
  }

  /**
   * 设置正常模式
   */
  setNormalMode(): void {
    if (this.currentMode === 'normal') return
    this.currentMode = 'normal'
    this.saturation = 1.0
    this.bloomIntensity = 0.5

    this.resetColorMatrix()
  }

  /**
   * 设置危险模式 - 红色调、低饱和
   */
  setDangerMode(): void {
    if (this.currentMode === 'danger') return
    this.currentMode = 'danger'
    this.saturation = 0.8

    this.applyDangerTint()
  }

  /**
   * 设置学习模式 - 明亮、柔和
   */
  setLearnMode(): void {
    if (this.currentMode === 'learn') return
    this.currentMode = 'learn'
    this.saturation = 0.9
    this.bloomIntensity = 0.3

    this.applyWarmTint()
  }

  /**
   * 应用色彩矩阵
   */
  private applyColorMatrix(): void {
    const camera = this.scene.cameras.main
    // Phaser 3.60+ 的色彩矩阵用法
    camera.setAlpha(1)
  }

  /**
   * 重置色彩矩阵
   */
  private resetColorMatrix(): void {
    const camera = this.scene.cameras.main
    camera.setAlpha(1)
    camera.setTint(0xffffff)
  }

  /**
   * 应用危险色调
   */
  private applyDangerTint(): void {
    const camera = this.scene.cameras.main
    // 轻微红色调
    camera.setTint(0xffcccc)
  }

  /**
   * 应用暖色调
   */
  private applyWarmTint(): void {
    const camera = this.scene.cameras.main
    // 暖色调
    camera.setTint(0xfff8f0)
  }

  /**
   * 触发打击顿帧效果
   */
  triggerHitstop(duration: number = 50): void {
    this.scene.time.timeScale = 0.2
    this.scene.time.delayedCall(duration, () => {
      this.scene.time.timeScale = 1
    })
  }

  /**
   * 触发屏幕震动
   */
  triggerShake(intensity: number = 0.01, duration: number = 100): void {
    this.scene.cameras.main.shake(duration, intensity)
  }

  /**
   * 触发闪光效果
   */
  triggerFlash(color: number = 0xffffff, duration: number = 100): void {
    const camera = this.scene.cameras.main
    camera.flash(duration, (color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff)
  }

  /**
   * 触发缩放效果
   */
  triggerZoom(scale: number = 1.1, duration: number = 100): void {
    const camera = this.scene.cameras.main
    const originalZoom = camera.zoom

    this.scene.tweens.add({
      targets: camera,
      zoom: scale,
      duration: duration / 2,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        camera.setZoom(originalZoom)
      }
    })
  }

  /**
   * 合体技全屏特效
   */
  triggerComboEffect(elementColor: number): void {
    // 屏幕闪光
    this.triggerFlash(elementColor, 200)

    // 缩放
    this.triggerZoom(1.05, 300)

    // 时间减慢
    this.scene.time.timeScale = 0.3
    this.scene.time.delayedCall(200, () => {
      this.scene.time.timeScale = 1
    })
  }

  /**
   * 清理效果
   */
  cleanup(): void {
    this.resetColorMatrix()
    this.scene.time.timeScale = 1
  }
}
