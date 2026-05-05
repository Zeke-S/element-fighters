import Phaser from 'phaser'
import { Theme, TextStyles } from '../styles/Theme'
import { Element, ELEMENTS } from '../../config'

export interface ButtonConfig {
  text: string
  style?: 'primary' | 'secondary' | 'danger'
  width?: number
  height?: number
  element?: Element
  fontSize?: number
}

/**
 * 可复用按钮组件
 */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics
  private label: Phaser.GameObjects.Text
  private config: ButtonConfig
  private isHovered: boolean = false
  private isPressed: boolean = false

  constructor(scene: Phaser.Scene, x: number, y: number, config: ButtonConfig) {
    super(scene, x, y)
    this.config = config

    const width = config.width || 200
    const height = config.height || 60

    // 创建背景
    this.bg = this.createBackground(width, height)
    this.add(this.bg)

    // 创建文字
    this.label = scene.add.text(0, 0, config.text, {
      ...TextStyles.button,
      fontSize: config.fontSize ? `${config.fontSize}px` : TextStyles.button.fontSize
    }).setOrigin(0.5)
    this.add(this.label)

    // 设置交互
    this.setupInteraction(width, height)
  }

  private createBackground(width: number, height: number): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics()
    const color = this.getBackgroundColor()
    const radius = Theme.radius.lg

    // 背景
    graphics.fillStyle(color, 1)
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius)

    // 高光
    graphics.fillStyle(0xffffff, 0.2)
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height / 2, { tl: radius, tr: radius, bl: 0, br: 0 })

    // 边框
    graphics.lineStyle(2, 0xffffff, 0.3)
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius)

    return graphics
  }

  private getBackgroundColor(): number {
    if (this.config.element) {
      return ELEMENTS[this.config.element].color
    }

    switch (this.config.style) {
      case 'secondary':
        return Theme.colors.secondary
      case 'danger':
        return Theme.colors.danger
      default:
        return Theme.colors.primary
    }
  }

  private setupInteraction(width: number, height: number): void {
    const hitArea = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0)
    hitArea.setInteractive({ useHandCursor: true })
    this.add(hitArea)

    hitArea.on('pointerover', () => this.onPointerOver())
    hitArea.on('pointerout', () => this.onPointerOut())
    hitArea.on('pointerdown', () => this.onPointerDown())
    hitArea.on('pointerup', () => this.onPointerUp())
  }

  private onPointerOver(): void {
    this.isHovered = true
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: Theme.duration.fast
    })
  }

  private onPointerOut(): void {
    this.isHovered = false
    this.isPressed = false
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: Theme.duration.fast
    })
  }

  private onPointerDown(): void {
    this.isPressed = true
    this.scene.tweens.add({
      targets: this,
      scaleX: 0.95,
      scaleY: 0.95,
      duration: 50
    })
  }

  private onPointerUp(): void {
    if (this.isPressed) {
      this.isPressed = false
      this.scene.tweens.add({
        targets: this,
        scaleX: this.isHovered ? 1.05 : 1,
        scaleY: this.isHovered ? 1.05 : 1,
        duration: 50
      })
    }
  }

  /**
   * 设置点击回调
   */
  onClick(callback: () => void): this {
    this.on('pointerdown', callback)
    return this
  }

  /**
   * 设置文字
   */
  setText(text: string): this {
    this.label.setText(text)
    return this
  }

  /**
   * 禁用按钮
   */
  setDisabled(disabled: boolean): this {
    if (disabled) {
      this.setAlpha(0.5)
      this.disableInteractive()
    } else {
      this.setAlpha(1)
      this.setInteractive()
    }
    return this
  }
}
