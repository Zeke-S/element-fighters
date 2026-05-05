import Phaser from 'phaser'
import { Theme } from '../styles/Theme'

export interface ProgressBarConfig {
  width?: number
  height?: number
  backgroundColor?: number
  fillColor?: number
  borderColor?: number
  animated?: boolean
  showValue?: boolean
  maxValue?: number
}

/**
 * 可复用进度条组件
 */
export class ProgressBar extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics
  private fill: Phaser.GameObjects.Graphics
  private border: Phaser.GameObjects.Graphics
  private valueText?: Phaser.GameObjects.Text
  private config: ProgressBarConfig
  private _value: number = 1
  private _maxValue: number = 100
  private _currentValue: number = 100

  constructor(scene: Phaser.Scene, x: number, y: number, config: ProgressBarConfig = {}) {
    super(scene, x, y)
    this.config = {
      width: 100,
      height: 12,
      backgroundColor: Theme.colors.backgroundLight,
      fillColor: Theme.colors.healthHigh,
      animated: true,
      showValue: false,
      maxValue: 100,
      ...config
    }
    this._maxValue = this.config.maxValue!

    const width = this.config.width!
    const height = this.config.height!

    // 背景
    this.bg = scene.add.graphics()
    this.bg.fillStyle(this.config.backgroundColor!, 1)
    this.bg.fillRoundedRect(-width / 2, -height / 2, width, height, height / 2)
    this.add(this.bg)

    // 填充
    this.fill = scene.add.graphics()
    this.add(this.fill)

    // 边框
    this.border = scene.add.graphics()
    this.border.lineStyle(1, this.config.borderColor || 0xffffff, 0.3)
    this.border.strokeRoundedRect(-width / 2, -height / 2, width, height, height / 2)
    this.add(this.border)

    // 数值文字
    if (this.config.showValue) {
      this.valueText = scene.add.text(0, 0, '', {
        fontSize: `${height - 4}px`,
        fontFamily: Theme.fonts.primary,
        color: '#ffffff'
      }).setOrigin(0.5)
      this.add(this.valueText)
    }

    this.drawFill()
  }

  private drawFill(): void {
    const width = this.config.width!
    const height = this.config.height!
    const fillWidth = width * this._value

    this.fill.clear()

    if (fillWidth > 0) {
      // 根据百分比选择颜色
      let color = this.config.fillColor
      if (this.config.fillColor === Theme.colors.healthHigh) {
        if (this._value <= 0.25) {
          color = Theme.colors.healthLow
        } else if (this._value <= 0.5) {
          color = Theme.colors.healthMedium
        }
      }

      this.fill.fillStyle(color, 1)
      this.fill.fillRoundedRect(-width / 2, -height / 2, fillWidth, height, height / 2)

      // 高光
      this.fill.fillStyle(0xffffff, 0.3)
      this.fill.fillRoundedRect(-width / 2, -height / 2, fillWidth, height / 2, { tl: height / 2, tr: height / 2, bl: 0, br: 0 })
    }
  }

  /**
   * 设置进度值 (0-1)
   */
  set value(v: number) {
    const newValue = Phaser.Math.Clamp(v, 0, 1)

    if (this.config.animated && this._value !== newValue) {
      this.scene.tweens.add({
        targets: this,
        _value: newValue,
        duration: 200,
        ease: 'Cubic.easeOut',
        onUpdate: () => this.drawFill()
      })
    } else {
      this._value = newValue
      this.drawFill()
    }

    // 更新文字
    if (this.valueText) {
      this._currentValue = Math.floor(newValue * this._maxValue)
      this.valueText.setText(`${this._currentValue}/${this._maxValue}`)
    }
  }

  get value(): number {
    return this._value
  }

  /**
   * 设置实际数值
   */
  setCurrentValue(current: number, max?: number): void {
    if (max !== undefined) {
      this._maxValue = max
    }
    this._currentValue = Phaser.Math.Clamp(current, 0, this._maxValue)
    this.value = this._currentValue / this._maxValue
  }

  /**
   * 设置填充颜色
   */
  setColor(color: number): this {
    this.config.fillColor = color
    this.drawFill()
    return this
  }

  /**
   * 闪烁效果（低血量警告）
   */
  startWarning(): void {
    this.scene.tweens.add({
      targets: this.fill,
      alpha: 0.5,
      duration: 200,
      yoyo: true,
      repeat: -1
    })
  }

  /**
   * 停止闪烁
   */
  stopWarning(): void {
    this.scene.tweens.killTweensOf(this.fill)
    this.fill.setAlpha(1)
  }
}
