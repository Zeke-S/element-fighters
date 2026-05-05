import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT, Element, ELEMENTS, LEARN_CONFIG } from '../config'
import { getRandomQuestions, HanziQuestion } from '../data/hanzi'

interface PlayerData {
  element: Element
  lives: number
  maxLives: number
  health: number
  maxHealth: number
}

interface LearnSceneData {
  players: PlayerData[]
  score: number
}

export class LearnScene extends Phaser.Scene {
  private players!: PlayerData[]
  private score!: number
  private correctCount: number = 0
  private totalAttempts: number = 0
  private currentQuestion!: HanziQuestion
  private questionIndex: number = 0
  private questionAnswered: boolean = false
  private progressText!: Phaser.GameObjects.Text
  private questionContainer!: Phaser.GameObjects.Container

  constructor() {
    super({ key: 'LearnScene' })
  }

  create(data: LearnSceneData) {
    this.players = data.players
    this.score = data.score
    this.correctCount = 0
    this.totalAttempts = 0
    this.questionIndex = 0

    this.cameras.main.setBackgroundColor(0x1a1a2e)

    this.createTitle()
    this.createProgressUI()
    this.createCenterArea()
    this.showNextQuestion()
  }

  private createTitle() {
    const title = this.add.text(GAME_WIDTH / 2, 40, '📚 学习时间！答对补血！', {
      fontSize: '36px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5)

    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1
    })

    this.add.text(GAME_WIDTH / 2, 85, '答对题目可以恢复战士的生命值！', {
      fontSize: '20px',
      color: '#aaaaaa',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
  }

  private createProgressUI() {
    // 进度条背景
    const bg = this.add.graphics()
    bg.fillStyle(0x333344, 1)
    bg.fillRoundedRect(GAME_WIDTH / 2 - 200, 115, 400, 30, 8)
    bg.lineStyle(2, 0x666688, 1)
    bg.strokeRoundedRect(GAME_WIDTH / 2 - 200, 115, 400, 30, 8)

    // 进度文字
    this.progressText = this.add.text(GAME_WIDTH / 2, 130, `0 / ${LEARN_CONFIG.requiredCorrect}`, {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
  }

  private updateProgressUI() {
    this.progressText.setText(`${this.correctCount} / ${LEARN_CONFIG.requiredCorrect}`)

    // 更新进度条
    const progress = this.correctCount / LEARN_CONFIG.requiredCorrect
    const bar = this.add.graphics()
    bar.fillStyle(0x00b894, 1)
    bar.fillRoundedRect(GAME_WIDTH / 2 - 198, 117, 396 * progress, 26, 7)
  }

  private createCenterArea() {
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT - 100

    // 玩家状态显示
    const statusBg = this.add.graphics()
    statusBg.fillStyle(0x2d3436, 0.9)
    statusBg.fillRoundedRect(centerX - 300, centerY - 35, 600, 70, 15)

    this.players.forEach((p, i) => {
      const x = centerX + (i - 1) * 180
      const elem = ELEMENTS[p.element]
      const livesText = p.lives > 0 ? `${elem.emoji} ${p.lives}命` : `${elem.emoji} 已阵亡`
      const color = p.lives > 0 ? '#ffffff' : '#666666'

      this.add.text(x, centerY, livesText, {
        fontSize: '22px',
        color,
        fontFamily: 'ZCOOL KuaiLe, cursive'
      }).setOrigin(0.5)
    })
  }

  private showNextQuestion() {
    if (this.correctCount >= LEARN_CONFIG.requiredCorrect) {
      this.showCompletion()
      return
    }

    this.questionAnswered = false
    this.questionIndex++

    const questions = getRandomQuestions(1)
    this.currentQuestion = questions[0]

    // 创建问题容器
    if (this.questionContainer) {
      this.questionContainer.destroy()
    }
    this.questionContainer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30)

    // 背景
    const bg = this.add.graphics()
    bg.fillStyle(0x2d3436, 0.95)
    bg.fillRoundedRect(-220, -150, 440, 300, 20)
    bg.lineStyle(4, 0xfeca57)
    bg.strokeRoundedRect(-220, -150, 440, 300, 20)
    this.questionContainer.add(bg)

    // 问题序号
    this.questionContainer.add(this.add.text(0, -120, `第 ${this.questionIndex} 题`, {
      fontSize: '22px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5))

    // 图片 emoji
    const imageText = this.add.text(0, -40, this.getImageEmoji(this.currentQuestion.image), {
      fontSize: '80px'
    }).setOrigin(0.5)
    this.questionContainer.add(imageText)

    this.tweens.add({
      targets: imageText,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 500,
      yoyo: true,
      repeat: -1
    })

    // 选项按钮
    const btnY = 80
    const btnPositions = [-130, 0, 130]
    this.currentQuestion.options.forEach((option, index) => {
      this.createOptionButton(this.questionContainer, btnPositions[index], btnY, option, index)
    })

    // 结果文字
    const resultText = this.add.text(0, 130, '', {
      fontSize: '24px',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    resultText.setName('result')
    this.questionContainer.add(resultText)
  }

  private getImageEmoji(image: string): string {
    const emojiMap: Record<string, string> = {
      sun: '☀️', moon: '🌙', star: '⭐', cloud: '☁️', rain: '🌧️',
      mountain: '⛰️', water: '💧', fire: '🔥',
      eye: '👁️', ear: '👂', mouth: '👄', hand: '✋', foot: '🦶', head: '👤',
      dog: '🐕', cat: '🐱', bird: '🐦', fish: '🐟',
      flower: '🌸', tree: '🌳', grass: '🌿',
      person: '👤', big: '👆', small: '👇',
      one: '1️⃣', two: '2️⃣', three: '3️⃣',
      red: '🔴', yellow: '🟡', blue: '🔵',
      rice: '🍚', fruit: '🍎'
    }
    return emojiMap[image] || '❓'
  }

  private createOptionButton(
    container: Phaser.GameObjects.Container,
    x: number, y: number,
    option: string,
    index: number
  ) {
    const btnContainer = this.add.container(x, y)
    container.add(btnContainer)

    const btnW = 100
    const btnH = 60

    const btnBg = this.add.graphics()
    btnBg.fillStyle(0x555577, 1)
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12)
    btnContainer.add(btnBg)

    const text = this.add.text(0, 0, option, {
      fontSize: '36px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    btnContainer.add(text)

    const hitArea = this.add.rectangle(0, 0, btnW, btnH, 0x000000, 0)
    hitArea.setInteractive({ useHandCursor: true })
    btnContainer.add(hitArea)

    hitArea.on('pointerover', () => {
      if (this.questionAnswered) return
      btnBg.clear()
      btnBg.fillStyle(0x7777bb, 1)
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12)
      this.tweens.add({ targets: btnContainer, scaleX: 1.1, scaleY: 1.1, duration: 80 })
    })

    hitArea.on('pointerout', () => {
      btnBg.clear()
      btnBg.fillStyle(0x555577, 1)
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12)
      this.tweens.add({ targets: btnContainer, scaleX: 1, scaleY: 1, duration: 80 })
    })

    hitArea.on('pointerdown', () => {
      this.checkAnswer(index)
    })
  }

  private checkAnswer(selectedIndex: number) {
    if (this.questionAnswered) return
    this.questionAnswered = true
    this.totalAttempts++

    const resultText = this.questionContainer.getByName('result') as Phaser.GameObjects.Text
    const isCorrect = this.currentQuestion.options[selectedIndex] === this.currentQuestion.word

    if (isCorrect) {
      this.correctCount++
      resultText.setText('✅ 太棒了！')
      resultText.setColor('#00ff00')
      this.createCelebration(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30)
      this.healPlayers()

      this.updateProgressUI()
    } else {
      resultText.setText(`正确答案：${this.currentQuestion.word}`)
      resultText.setColor('#ff6b6b')
    }

    // 短暂延迟后显示下一题
    this.time.delayedCall(1200, () => {
      this.showNextQuestion()
    })
  }

  private healPlayers() {
    // 每个存活的玩家补血
    this.players.forEach((p, i) => {
      if (p.lives > 0) {
        // 恢复血量
        p.health = Math.min(p.maxHealth, p.health + LEARN_CONFIG.healAmount)
        // 如果血量满了，也恢复一条命
        if (p.health >= p.maxHealth && p.lives < p.maxLives) {
          p.lives = Math.min(p.maxLives, p.lives + 1)
        }
      }
    })

    // 显示补血效果
    const healText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 100, `+${LEARN_CONFIG.healAmount} 血量！`, {
      fontSize: '28px',
      color: '#00ff88',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5)

    this.tweens.add({
      targets: healText,
      y: healText.y - 50,
      alpha: 0,
      duration: 800,
      onComplete: () => healText.destroy()
    })
  }

  private createCelebration(x: number, y: number) {
    const emojis = ['🎉', '⭐', '🌟', '✨', '👏', '💪', '🏆', '💫']
    for (let i = 0; i < 10; i++) {
      const emoji = this.add.text(
        x + Phaser.Math.Between(-150, 150),
        y + Phaser.Math.Between(-100, 100),
        emojis[Math.floor(Math.random() * emojis.length)],
        { fontSize: '32px' }
      ).setOrigin(0.5)

      this.tweens.add({
        targets: emoji,
        y: emoji.y - 100,
        alpha: 0,
        duration: 1000,
        delay: i * 50,
        ease: 'Cubic.easeOut',
        onComplete: () => emoji.destroy()
      })
    }
  }

  private showCompletion() {
    // 清除问题容器
    if (this.questionContainer) {
      this.questionContainer.destroy()
    }

    // 显示完成界面
    const completionContainer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30)

    const bg = this.add.graphics()
    bg.fillStyle(0x1a4428, 0.95)
    bg.fillRoundedRect(-250, -120, 500, 240, 20)
    bg.lineStyle(4, 0x00b894)
    bg.strokeRoundedRect(-250, -120, 500, 240, 20)
    completionContainer.add(bg)

    completionContainer.add(this.add.text(0, -80, '🎉 学习完成！', {
      fontSize: '42px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5))

    completionContainer.add(this.add.text(0, -20, `答对 ${this.correctCount} / ${this.totalAttempts} 题`, {
      fontSize: '26px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5))

    completionContainer.add(this.add.text(0, 20, `⭐ 总得分: ${this.score}`, {
      fontSize: '22px',
      color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5))

    // 继续按钮
    const btnBg = this.add.graphics()
    btnBg.fillStyle(0x00b894, 1)
    btnBg.fillRoundedRect(-100, 55, 200, 50, 12)
    completionContainer.add(btnBg)

    const btnText = this.add.text(0, 80, '继续 ➡️', {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    completionContainer.add(btnText)

    const hitArea = this.add.rectangle(0, 80, 200, 50, 0x000000, 0)
    hitArea.setInteractive({ useHandCursor: true })
    completionContainer.add(hitArea)

    hitArea.on('pointerover', () => {
      btnBg.clear()
      btnBg.fillStyle(0x00d9a5, 1)
      btnBg.fillRoundedRect(-100, 55, 200, 50, 12)
    })
    hitArea.on('pointerout', () => {
      btnBg.clear()
      btnBg.fillStyle(0x00b894, 1)
      btnBg.fillRoundedRect(-100, 55, 200, 50, 12)
    })
    hitArea.on('pointerdown', () => this.goToResult())

    // 入场动画
    completionContainer.setScale(0)
    this.tweens.add({
      targets: completionContainer,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut'
    })
  }

  private goToResult() {
    this.scene.start('ResultScene', {
      players: this.players,
      score: this.score,
      correctCount: this.correctCount,
      totalAttempts: this.totalAttempts
    })
  }
}
