import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT, Element, ELEMENTS } from '../config'

export class MenuScene extends Phaser.Scene {
  private selectedElements: (Element | null)[] = [null, null, null]
  private elementButtons: Phaser.GameObjects.Container[] = []
  private playerSlots: Phaser.GameObjects.Container[] = []
  private currentSelecting: number = 0
  private characterInfo: Phaser.GameObjects.Container | null = null

  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    this.cameras.main.setBackgroundColor(0x0f0f23)

    this.createTitle()
    this.createPlayerSlots()
    this.createElementButtons()
    this.createStartButton()
    this.createInstructions()
    this.createCharacterInfo()
    this.highlightCurrentSlot()
  }

  private createTitle() {
    // 动态背景元素
    for (let i = 0; i < 5; i++) {
      const element = Object.keys(ELEMENTS)[i] as Element
      const data = ELEMENTS[element]

      const circle = this.add.graphics()
      circle.fillStyle(data.color, 0.15)
      circle.fillCircle(0, 0, 50)
      circle.setPosition(120 + i * 260, 90)

      this.tweens.add({
        targets: circle,
        scaleX: 1.3,
        scaleY: 1.3,
        alpha: 0.3,
        duration: 2000 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })

      // 元素emoji
      this.add.text(120 + i * 260, 90, data.emoji, {
        fontSize: '40px'
      }).setOrigin(0.5)
    }

    // 标题
    const title = this.add.text(GAME_WIDTH / 2, 90, '⚔️ 元素战士 ⚔️', {
      fontSize: '64px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5)

    this.tweens.add({
      targets: title,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // 副标题
    this.add.text(GAME_WIDTH / 2, 160, '👨‍👧‍👦 请大人帮三位战士选择元素', {
      fontSize: '26px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
  }

  private createPlayerSlots() {
    const slotData = [
      { x: 230, label: '👧 左边小朋友', hint: 'A/D 移动\nS 蓄力攻击', keys: '左手区' },
      { x: 640, label: '👨 中间大人', hint: '←/→ 移动\n↑ 攻击\n↓ 护盾/救援', keys: '方向键' },
      { x: 1050, label: '👦 右边小朋友', hint: '小键盘\n4/6 移动\n5 蓄力攻击', keys: '右手区' }
    ]

    slotData.forEach((data, index) => {
      const container = this.add.container(data.x, 340)

      // 槽位背景
      const bg = this.add.graphics()
      bg.setName('bg')
      container.add(bg)

      // 标签
      const label = this.add.text(0, -70, data.label, {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
      container.add(label)

      // 操作提示
      const hint = this.add.text(0, -40, data.hint, {
        fontSize: '14px',
        color: '#888888',
        fontFamily: 'ZCOOL KuaiLe, cursive',
        align: 'center'
      }).setOrigin(0.5)
      container.add(hint)

      // 键区标识
      const keyBadge = this.add.text(0, 20, data.keys, {
        fontSize: '12px',
        color: '#333333',
        backgroundColor: '#666666',
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5)
      container.add(keyBadge)

      // 选中的元素显示
      const elementText = this.add.text(0, 60, '?', {
        fontSize: '64px'
      }).setOrigin(0.5)
      elementText.setName('elementText')
      container.add(elementText)

      // 元素名称
      const elementName = this.add.text(0, 110, '点击下方选择', {
        fontSize: '18px',
        color: '#666666',
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
      elementName.setName('elementName')
      container.add(elementName)

      this.playerSlots.push(container)
    })

    this.drawSlotBackground(0)
    this.drawSlotBackground(1)
    this.drawSlotBackground(2)
  }

  private drawSlotBackground(index: number) {
    const slot = this.playerSlots[index]
    const bg = slot.getByName('bg') as Phaser.GameObjects.Graphics
    const isSelected = index === this.currentSelecting && this.currentSelecting < 3
    const isComplete = this.selectedElements[index] !== null

    bg.clear()
    bg.fillStyle(isSelected ? 0x2a4a3a : 0x1a1a2e, 0.95)
    bg.fillRoundedRect(-100, -90, 200, 230, 20)
    bg.lineStyle(isSelected ? 4 : 2, isSelected ? 0x48dbfb : isComplete ? 0x00b894 : 0x333333)
    bg.strokeRoundedRect(-100, -90, 200, 230, 20)

    // 选中状态发光
    if (isSelected) {
      bg.fillStyle(0x48dbfb, 0.1)
      bg.fillRoundedRect(-100, -90, 200, 230, 20)
    }
  }

  private createElementButtons() {
    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    const startX = 180
    const spacing = 230

    elements.forEach((element, index) => {
      const data = ELEMENTS[element]
      const container = this.add.container(startX + index * spacing, 550)

      // 按钮背景
      const bg = this.add.graphics()
      bg.fillStyle(data.color, 0.9)
      bg.fillRoundedRect(-70, -50, 140, 100, 18)
      bg.lineStyle(3, 0xffffff, 0.3)
      bg.strokeRoundedRect(-70, -50, 140, 100, 18)
      container.add(bg)

      // 光晕
      const glow = this.add.graphics()
      glow.fillStyle(data.color, 0.2)
      glow.fillCircle(0, 0, 80)
      container.add(glow)

      this.tweens.add({
        targets: glow,
        scaleX: 1.2,
        scaleY: 1.2,
        alpha: 0.1,
        duration: 1500,
        yoyo: true,
        repeat: -1
      })

      // 元素图标
      const icon = this.add.text(0, -15, data.emoji, {
        fontSize: '40px'
      }).setOrigin(0.5)
      container.add(icon)

      // 元素名称
      const name = this.add.text(0, 25, data.name, {
        fontSize: '22px',
        color: '#ffffff',
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
      container.add(name)

      // 交互区域
      const hitArea = this.add.rectangle(0, 0, 140, 100, 0x000000, 0)
      hitArea.setInteractive({ useHandCursor: true })
      container.add(hitArea)

      hitArea.on('pointerover', () => {
        container.setScale(1.1)
        this.showCharacterInfo(element)
      })

      hitArea.on('pointerout', () => {
        container.setScale(1)
      })

      hitArea.on('pointerdown', () => {
        this.selectElement(element)
      })

      this.elementButtons.push(container)
    })
  }

  private createCharacterInfo() {
    this.characterInfo = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT - 50)
    this.characterInfo.setAlpha(0)
  }

  private showCharacterInfo(element: Element) {
    const data = ELEMENTS[element]

    this.characterInfo?.removeAll(true)

    const text = this.add.text(0, 0, `${data.emoji} ${data.characterName} - ${data.personality}`, {
      fontSize: '22px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      backgroundColor: '#333333',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5)

    this.characterInfo?.add(text)
    this.characterInfo?.setAlpha(1)
  }

  private selectElement(element: Element) {
    if (this.currentSelecting >= 3) return

    this.selectedElements[this.currentSelecting] = element

    const slot = this.playerSlots[this.currentSelecting]
    const elementText = slot.getByName('elementText') as Phaser.GameObjects.Text
    const elementName = slot.getByName('elementName') as Phaser.GameObjects.Text
    const data = ELEMENTS[element]

    elementText.setText(data.emoji)
    elementName.setText(data.characterName)
    elementName.setColor('#' + data.color.toString(16).padStart(6, '0'))

    // 播放动画
    this.tweens.add({
      targets: slot,
      scaleX: [1, 1.15, 1],
      scaleY: [1, 1.15, 1],
      duration: 300,
      ease: 'Back.easeOut'
    })

    // 粒子效果
    for (let i = 0; i < 8; i++) {
      const particle = this.add.graphics()
      particle.fillStyle(data.color, 1)
      particle.fillCircle(0, 0, 6)
      particle.setPosition(slot.x, slot.y)

      const angle = (i / 8) * Math.PI * 2
      this.tweens.add({
        targets: particle,
        x: slot.x + Math.cos(angle) * 60,
        y: slot.y + Math.sin(angle) * 60,
        alpha: 0,
        duration: 400,
        onComplete: () => particle.destroy()
      })
    }

    this.currentSelecting++
    this.highlightCurrentSlot()
  }

  private highlightCurrentSlot() {
    for (let i = 0; i < 3; i++) {
      this.drawSlotBackground(i)
    }
  }

  private createStartButton() {
    const btn = this.add.container(GAME_WIDTH / 2, 680)

    const bg = this.add.graphics()
    bg.fillStyle(0x00b894, 1)
    bg.fillRoundedRect(-140, -40, 280, 80, 20)
    btn.add(bg)

    const text = this.add.text(0, 0, '🚀 开始冒险！', {
      fontSize: '32px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    btn.add(text)

    const hitArea = this.add.rectangle(0, 0, 280, 80, 0x000000, 0)
    hitArea.setInteractive({ useHandCursor: true })
    btn.add(hitArea)

    hitArea.on('pointerover', () => {
      bg.clear()
      bg.fillStyle(0x00d9a5, 1)
      bg.fillRoundedRect(-140, -40, 280, 80, 20)
      btn.setScale(1.05)
    })

    hitArea.on('pointerout', () => {
      bg.clear()
      bg.fillStyle(0x00b894, 1)
      bg.fillRoundedRect(-140, -40, 280, 80, 20)
      btn.setScale(1)
    })

    hitArea.on('pointerdown', () => {
      this.startGame()
    })

    // 脉动动画
    this.tweens.add({
      targets: btn,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 800,
      yoyo: true,
      repeat: -1
    })
  }

  private createInstructions() {
    const instructions = [
      '🎯 左边小孩：A/D 移动，S 蓄力攻击',
      '🎯 中间大人：方向键移动/攻击，↓ 发动护盾救援孩子',
      '🎯 右边小孩：小键盘 4/6 移动，5 蓄力攻击',
      '💡 提示：三人靠近同时攻击可发动合体技！元素相克伤害翻倍！'
    ]

    instructions.forEach((text, i) => {
      this.add.text(GAME_WIDTH / 2, GAME_HEIGHT + 30 + i * 25, text, {
        fontSize: '15px',
        color: '#666666',
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
    })
  }

  private startGame() {
    if (this.selectedElements.some(e => e === null)) {
      const warning = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '⚠️ 请为所有战士选择元素！', {
        fontSize: '28px',
        color: '#ff6b6b',
        fontFamily: 'ZCOOL KuaiLe, cursive',
        backgroundColor: '#333333',
        padding: { x: 20, y: 10 }
      }).setOrigin(0.5)

      this.tweens.add({
        targets: warning,
        alpha: 0,
        duration: 1500,
        delay: 800,
        onComplete: () => warning.destroy()
      })
      return
    }

    // 开始动画
    this.cameras.main.fadeOut(500, 0, 0, 0)
    this.time.delayedCall(500, () => {
      this.scene.start('GameScene', { elements: this.selectedElements })
    })
  }
}
