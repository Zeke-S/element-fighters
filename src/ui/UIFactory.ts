import Phaser from 'phaser'
import { Button, ButtonConfig } from './components/Button'
import { ProgressBar, ProgressBarConfig } from './components/ProgressBar'
import { TextureGenerator } from '../graphics/TextureGenerator'

/**
 * UI工厂 - 统一创建UI组件
 */
export class UIFactory {
  private scene: Phaser.Scene
  private textureGenerator: TextureGenerator

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.textureGenerator = new TextureGenerator(scene)
  }

  /**
   * 生成所有UI纹理
   */
  generateTextures(): void {
    this.textureGenerator.generateAll()
  }

  /**
   * 创建按钮
   */
  createButton(x: number, y: number, config: ButtonConfig): Button {
    const button = new Button(this.scene, x, y, config)
    this.scene.add.existing(button)
    return button
  }

  /**
   * 创建主按钮
   */
  createPrimaryButton(x: number, y: number, text: string, width?: number): Button {
    return this.createButton(x, y, {
      text,
      style: 'primary',
      width: width || 200,
      height: 60
    })
  }

  /**
   * 创建危险按钮
   */
  createDangerButton(x: number, y: number, text: string): Button {
    return this.createButton(x, y, {
      text,
      style: 'danger',
      width: 160,
      height: 50
    })
  }

  /**
   * 创建元素按钮
   */
  createElementButton(x: number, y: number, element: import('../config').Element): Button {
    return this.createButton(x, y, {
      text: '',
      element,
      width: 80,
      height: 80
    })
  }

  /**
   * 创建进度条
   */
  createProgressBar(x: number, y: number, config?: ProgressBarConfig): ProgressBar {
    const bar = new ProgressBar(this.scene, x, y, config)
    this.scene.add.existing(bar)
    return bar
  }

  /**
   * 创建血条
   */
  createHealthBar(x: number, y: number, width: number = 60): ProgressBar {
    return this.createProgressBar(x, y, {
      width,
      height: 8,
      fillColor: 0x00ff00,
      animated: true
    })
  }

  /**
   * 创建蓄力条
   */
  createChargeBar(x: number, y: number): ProgressBar {
    return this.createProgressBar(x, y, {
      width: 50,
      height: 6,
      fillColor: 0x48dbfb,
      animated: false
    })
  }

  /**
   * 创建面板
   */
  createPanel(x: number, y: number, width: number, height: number): Phaser.GameObjects.Container {
    const panel = this.scene.add.container(x, y)

    const bg = this.scene.add.graphics()
    bg.fillStyle(0x1a1a2e, 0.95)
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 15)
    bg.lineStyle(3, 0x48dbfb)
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 15)
    panel.add(bg)

    return panel
  }

  /**
   * 创建标题文字
   */
  createTitle(x: number, y: number, text: string): Phaser.GameObjects.Text {
    return this.scene.add.text(x, y, text, {
      fontSize: '64px',
      fontFamily: "'ZCOOL KuaiLe', cursive",
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5)
  }

  /**
   * 创建副标题
   */
  createSubtitle(x: number, y: number, text: string): Phaser.GameObjects.Text {
    return this.scene.add.text(x, y, text, {
      fontSize: '28px',
      fontFamily: "'ZCOOL KuaiLe', cursive",
      color: '#feca57',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5)
  }

  /**
   * 创建浮动文字（伤害数字等）
   */
  createFloatingText(x: number, y: number, text: string, color: string = '#ffffff', size: number = 22): Phaser.GameObjects.Text {
    const textObj = this.scene.add.text(x, y, text, {
      fontSize: `${size}px`,
      fontFamily: "'ZCOOL KuaiLe', cursive",
      color,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5)

    this.scene.tweens.add({
      targets: textObj,
      y: y - 50,
      alpha: 0,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => textObj.destroy()
    })

    return textObj
  }
}
