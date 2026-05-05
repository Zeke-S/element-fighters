import Phaser from 'phaser'
import { Element, PlayerType, PLAYER_CONFIG, ELEMENTS, PLAYER_LIVES } from '../config'
import { ParticleManager } from '../graphics/ParticleManager'

export class Player extends Phaser.GameObjects.Container {
  public playerType: PlayerType
  public element: Element
  public health: number = 100
  public maxHealth: number = 100
  public lives: number
  public maxLives: number
  public speed: number = 350

  // State flags
  public isKO: boolean = false            // all lives lost, permanently down until revived
  public isInvincible: boolean = false    // brief window after losing a life
  public resonating: boolean = false      // set by GameScene when near ally

  // Charging
  public isCharging: boolean = false
  public chargeLevel: number = 0
  public chargeStartTime: number = 0

  // Shield (adult only)
  public hasShield: boolean = false
  public shieldCooldown: number = 0
  public shieldRadius: number = 110

  // SOS
  public isCallingForHelp: boolean = false
  private helpCooldown: number = 0

  // Auto fire (for kids)
  private autoFire: boolean = false
  private autoFireInterval: number = 800
  private autoFireTimer: number = 0

  private bodySprite: Phaser.GameObjects.Sprite
  private glowSprite: Phaser.GameObjects.Sprite
  private face: Phaser.GameObjects.Graphics
  private mouth: Phaser.GameObjects.Graphics
  private elementText: Phaser.GameObjects.Text
  private characterName: Phaser.GameObjects.Text
  private heartsRow: Phaser.GameObjects.Container
  private chargeBarBg: Phaser.GameObjects.Graphics
  private chargeBarFill: Phaser.GameObjects.Graphics
  private shieldSprite: Phaser.GameObjects.Graphics | null = null
  private resonanceRing: Phaser.GameObjects.Graphics | null = null
  private helpIcon: Phaser.GameObjects.Text | null = null
  private koLabel: Phaser.GameObjects.Text | null = null

  private keyLeft!: Phaser.Input.Keyboard.Key
  private keyRight!: Phaser.Input.Keyboard.Key
  private keyAction?: Phaser.Input.Keyboard.Key
  private keySkill?: Phaser.Input.Keyboard.Key

  private scene: Phaser.Scene
  private isBlinking: boolean = false
  private invincibleTimer: number = 0
  private dashCooldown: number = 0
  private lastDirTime: number = 0
  private lastDir: string = ''
  private dashCount: number = 0
  private isDashing: boolean = false

  private static particleManager: ParticleManager

  static readonly BODY_W = 50
  static readonly BODY_H = 80

  constructor(
    scene: Phaser.Scene,
    x: number, y: number,
    playerType: PlayerType,
    element: Element,
    startLives?: number
  ) {
    super(scene, x, y)
    this.scene = scene
    this.playerType = playerType
    this.element = element
    this.lives = startLives ?? PLAYER_LIVES
    this.maxLives = PLAYER_LIVES

    if (!Player.particleManager) {
      Player.particleManager = new ParticleManager(scene)
    }

    const config = PLAYER_CONFIG[playerType]
    const kb = scene.input.keyboard!
    this.keyLeft  = kb.addKey(config.moveKeys.left)
    this.keyRight = kb.addKey(config.moveKeys.right)
    if (config.actionKey) this.keyAction = kb.addKey(config.actionKey)
    if (config.skillKey)  this.keySkill  = kb.addKey(config.skillKey)

    // 自动发射配置
    this.autoFire = config.autoFire
    this.autoFireInterval = config.autoFireInterval
    this.autoFireTimer = config.autoFireInterval  // 立即开始蓄力

    const elementData = ELEMENTS[element]

    const glowKey = `player_glow_${element}`
    this.glowSprite = scene.add.sprite(0, 0,
      scene.textures.exists(glowKey) ? glowKey : this.createGlowTexture(element))
    this.add(this.glowSprite)

    const bodyKey = `player_body_${element}`
    this.bodySprite = scene.add.sprite(0, 0,
      scene.textures.exists(bodyKey) ? bodyKey : this.createBodyTexture(element))
    this.add(this.bodySprite)

    this.face  = new Phaser.GameObjects.Graphics(scene)
    this.mouth = new Phaser.GameObjects.Graphics(scene)
    this.add(this.face)
    this.add(this.mouth)

    this.elementText = new Phaser.GameObjects.Text(scene, 0, -55, elementData.emoji, {
      fontSize: '28px'
    }).setOrigin(0.5)
    this.add(this.elementText)

    this.characterName = new Phaser.GameObjects.Text(scene, 0, 58, elementData.characterName, {
      fontSize: '14px', color: '#ffffff', fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5)
    this.add(this.characterName)

    // Charge bar
    this.chargeBarBg = new Phaser.GameObjects.Graphics(scene)
    this.chargeBarBg.fillStyle(0x333333, 0.8)
    this.chargeBarBg.fillRoundedRect(-25, 0, 50, 6, 3)
    this.add(this.chargeBarBg)

    this.chargeBarFill = new Phaser.GameObjects.Graphics(scene)
    this.add(this.chargeBarFill)

    // Hearts row
    this.heartsRow = new Phaser.GameObjects.Container(scene, 0, -90)
    this.add(this.heartsRow)
    this.refreshHearts()

    this.drawFace('normal')

    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setCollideWorldBounds(true)
    body.setSize(Player.BODY_W, Player.BODY_H)
    body.setOffset(-Player.BODY_W / 2, -Player.BODY_H / 2)

    this.startIdleAnimation()
  }

  private refreshHearts() {
    this.heartsRow.removeAll(true)
    const spacing = 22
    for (let i = 0; i < this.maxLives; i++) {
      const hx = (i - (this.maxLives - 1) / 2) * spacing
      const heart = this.scene.add.text(hx, 0,
        i < this.lives ? '❤️' : '🖤',
        { fontSize: '18px' }
      ).setOrigin(0.5)
      this.heartsRow.add(heart)
    }
  }

  private createBodyTexture(element: Element): string {
    const key = `player_body_${element}`
    const g = this.scene.add.graphics()
    const c = ELEMENTS[element].color
    g.fillStyle(c, 1)
    g.fillRoundedRect(20, 5, 50, 80, 15)
    g.fillStyle(0xffffff, 0.4)
    g.fillRoundedRect(25, 10, 15, 30, 8)
    g.generateTexture(key, 90, 90)
    g.destroy()
    return key
  }

  private createGlowTexture(element: Element): string {
    const key = `player_glow_${element}`
    const g = this.scene.add.graphics()
    g.fillStyle(ELEMENTS[element].color, 0.3)
    g.fillCircle(60, 60, 45)
    g.generateTexture(key, 120, 120)
    g.destroy()
    return key
  }

  drawFace(expression: 'normal' | 'happy' | 'sad' | 'excited' | 'charging') {
    this.face.clear()
    this.mouth.clear()

    const eyeY = -18
    this.face.fillStyle(0xffffff, 1)
    this.face.fillCircle(-10, eyeY, 8)
    this.face.fillCircle(10, eyeY, 8)

    const pupilSize = expression === 'charging' ? 5 : 4
    this.face.fillStyle(0x000000, 1)
    this.face.fillCircle(-10, eyeY, pupilSize)
    this.face.fillCircle(10, eyeY, pupilSize)

    if (expression === 'charging') {
      this.face.fillStyle(ELEMENTS[this.element].color, 0.5)
      this.face.fillCircle(-10, eyeY, 10)
      this.face.fillCircle(10, eyeY, 10)
    }

    const mouthY = -8
    switch (expression) {
      case 'happy':
        this.mouth.lineStyle(2, 0x000000)
        this.mouth.beginPath()
        this.mouth.arc(0, mouthY, 8, 0, Math.PI)
        this.mouth.strokePath()
        break
      case 'sad':
        this.mouth.lineStyle(2, 0x000000)
        this.mouth.beginPath()
        this.mouth.arc(0, mouthY + 4, 6, Math.PI, 0)
        this.mouth.strokePath()
        break
      case 'excited':
        this.mouth.fillStyle(0x000000, 1)
        this.mouth.fillEllipse(0, mouthY, 12, 8)
        break
      case 'charging':
        this.mouth.lineStyle(2, 0x000000)
        this.mouth.beginPath()
        this.mouth.arc(0, mouthY, 6, 0, Math.PI)
        this.mouth.strokePath()
        break
      default:
        this.mouth.lineStyle(2, 0x000000)
        this.mouth.beginPath()
        this.mouth.moveTo(-6, mouthY)
        this.mouth.lineTo(6, mouthY)
        this.mouth.strokePath()
    }
  }

  private startIdleAnimation() {
    this.scene.tweens.add({
      targets: this, scaleX: 1.03, scaleY: 0.97,
      duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    })
    this.scene.tweens.add({
      targets: this.glowSprite, alpha: 0.6, scaleX: 1.1, scaleY: 1.1,
      duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    })
    this.scene.time.addEvent({
      delay: 3000, callback: () => this.blink(), loop: true
    })
  }

  private blink() {
    if (this.isBlinking || this.isKO) return
    this.isBlinking = true
    this.face.clear()
    this.face.fillStyle(0xffffff, 1)
    this.face.fillCircle(-10, -18, 8)
    this.face.fillCircle(10, -18, 8)
    this.face.fillStyle(0x000000, 1)
    this.face.fillRect(-16, -19, 12, 3)
    this.face.fillRect(4, -19, 12, 3)
    this.scene.time.delayedCall(150, () => {
      this.drawFace(this.isCharging ? 'charging' : 'normal')
      this.isBlinking = false
    })
  }

  setResonating(active: boolean) {
    if (active === this.resonating) return
    this.resonating = active

    if (active) {
      this.resonanceRing = this.scene.add.graphics()
      const c = ELEMENTS[this.element].color
      this.resonanceRing.lineStyle(3, c, 0.7)
      this.resonanceRing.strokeCircle(0, 0, 55)
      this.resonanceRing.lineStyle(1.5, c, 0.35)
      this.resonanceRing.strokeCircle(0, 0, 68)
      this.add(this.resonanceRing)

      this.scene.tweens.add({
        targets: this.resonanceRing,
        scaleX: 1.12, scaleY: 1.12, alpha: 0.4,
        duration: 600, yoyo: true, repeat: -1
      })
    } else {
      if (this.resonanceRing) {
        this.scene.tweens.killTweensOf(this.resonanceRing)
        this.remove(this.resonanceRing, true)
        this.resonanceRing = null
      }
    }
  }

  update(delta: number) {
    if (this.isKO) return

    const body = this.body as Phaser.Physics.Arcade.Body
    const now = Date.now()

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= delta
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false
        this.setAlpha(1)
      }
    }

    if (this.helpCooldown > 0) this.helpCooldown -= delta
    if (this.shieldCooldown > 0) this.shieldCooldown -= delta
    if (this.dashCooldown > 0) this.dashCooldown -= delta

    // Movement
    if (this.keyLeft.isDown) {
      body.setVelocityX(-this.speed)
      this.tryDash('left', now)
    } else if (this.keyRight.isDown) {
      body.setVelocityX(this.speed)
      this.tryDash('right', now)
    } else {
      body.setVelocityX(0)
    }

    // Auto fire (for kids - left/right players)
    if (this.autoFire) {
      this.autoFireTimer -= delta
      if (this.autoFireTimer <= 0) {
        // 发射
        this.scene.events.emit('player-fire', this, 1)  // 自动发射1级蓄力
        this.autoFireTimer = this.autoFireInterval
        this.drawFace('happy')
        this.scene.time.delayedCall(200, () => {
          if (!this.isKO) this.drawFace('normal')
        })
      }
    }
    // Manual charge attack (for adult - center player)
    else if (this.keyAction) {
      if (this.keyAction.isDown && !this.isCharging) {
        this.startCharging()
      } else if (!this.keyAction.isDown && this.isCharging) {
        this.releaseCharge()
      }

      if (this.isCharging) {
        this.chargeLevel = Math.min(3, (now - this.chargeStartTime) / 300)
        this.updateChargeBar(this.chargeLevel / 3)
        this.bodySprite.x = Math.random() < 0.5 ? -2 : 2

        if (Math.floor(this.chargeLevel) !== Math.floor(this.chargeLevel - 0.05)) {
          this.drawFace('charging')
          Player.particleManager.emitTrail(this.x, this.y - 30, this.element, Math.floor(this.chargeLevel))
        }
      } else {
        this.bodySprite.x = 0
      }
    }

    // Adult skill: shield / rescue
    if (this.keySkill && this.playerType === 'center') {
      if (Phaser.Input.Keyboard.JustDown(this.keySkill)) {
        this.scene.events.emit('shield-activate', this)
      }
    }

    // SOS trigger
    if (!this.isKO && this.lives === 1 && !this.isCallingForHelp && this.helpCooldown <= 0) {
      this.callForHelp()
    }
  }

  private tryDash(dir: string, now: number) {
    if (this.dashCooldown > 0) return
    if (dir === this.lastDir && now - this.lastDirTime < 280) {
      this.dashCount++
      if (this.dashCount >= 2 && !this.isDashing) this.executeDash()
    } else {
      this.dashCount = 1
    }
    this.lastDir = dir
    this.lastDirTime = now
  }

  private executeDash() {
    this.isDashing = true
    this.dashCooldown = 800
    this.scene.tweens.add({ targets: this, alpha: 0.7, duration: 80, yoyo: true })
    for (let i = 0; i < 3; i++) {
      this.scene.time.delayedCall(i * 45, () => {
        Player.particleManager.emitDashGhost(this.x, this.y, this.element)
      })
    }
    this.scene.time.delayedCall(200, () => {
      this.isDashing = false
      this.dashCount = 0
    })
  }

  private updateChargeBar(ratio: number) {
    this.chargeBarFill.clear()
    if (ratio <= 0) return
    const fillW = 50 * ratio
    const level = Math.floor(this.chargeLevel)
    const colors = [0x48dbfb, 0xfeca57, 0xff6b6b]
    this.chargeBarFill.fillStyle(colors[Math.min(level, 2)], 1)
    this.chargeBarFill.fillRoundedRect(-25, 0, fillW, 6, 3)
  }

  private startCharging() {
    this.isCharging = true
    this.chargeStartTime = Date.now()
    this.chargeLevel = 0
  }

  private releaseCharge() {
    if (!this.isCharging) return
    this.bodySprite.x = 0
    const level = Math.floor(this.chargeLevel)
    this.scene.events.emit('player-fire', this, level)
    this.isCharging = false
    this.chargeLevel = 0
    this.updateChargeBar(0)
    this.drawFace('happy')
    this.scene.time.delayedCall(300, () => {
      if (!this.isKO) this.drawFace('normal')
    })
  }

  private callForHelp() {
    this.isCallingForHelp = true
    this.helpIcon = this.scene.add.text(0, -110, '🆘', { fontSize: '28px' }).setOrigin(0.5)
    this.add(this.helpIcon)
    this.scene.tweens.add({ targets: this.helpIcon, alpha: 0.3, duration: 300, yoyo: true, repeat: -1 })
    this.drawFace('sad')
    this.scene.time.delayedCall(5000, () => {
      this.stopCallingForHelp()
      this.helpCooldown = 8000
    })
  }

  stopCallingForHelp() {
    this.isCallingForHelp = false
    if (this.helpIcon) {
      this.scene.tweens.killTweensOf(this.helpIcon)
      this.remove(this.helpIcon, true)
      this.helpIcon = null
    }
    if (!this.isKO) this.drawFace('normal')
  }

  activateShield() {
    if (this.playerType !== 'center') return
    if (this.shieldCooldown > 0) return

    this.hasShield = true
    this.shieldCooldown = 6000

    if (this.shieldSprite) { this.remove(this.shieldSprite, true); this.shieldSprite = null }

    this.shieldSprite = this.scene.add.graphics()
    this.shieldSprite.fillStyle(0x48dbfb, 0.18)
    this.shieldSprite.fillCircle(0, 0, this.shieldRadius)
    this.shieldSprite.lineStyle(3, 0x48dbfb, 0.85)
    this.shieldSprite.strokeCircle(0, 0, this.shieldRadius)
    this.add(this.shieldSprite)

    Player.particleManager.emitShield(this.x, this.y)

    this.scene.tweens.add({
      targets: this.shieldSprite,
      scaleX: 1.08, scaleY: 1.08, alpha: 0.5,
      duration: 500, yoyo: true, repeat: 4,
      onComplete: () => {
        this.hasShield = false
        if (this.shieldSprite) { this.remove(this.shieldSprite, true); this.shieldSprite = null }
      }
    })
  }

  takeDamage(amount: number): 'none' | 'damaged' | 'lostLife' | 'ko' {
    if (this.isKO || this.isInvincible) return 'none'
    if (this.hasShield) amount = Math.floor(amount * 0.2)

    this.health -= amount
    this.scene.tweens.add({ targets: this, alpha: 0.2, duration: 70, yoyo: true, repeat: 2 })

    if (this.health <= 0) {
      this.health = 0
      return this.loseLife()
    }
    return 'damaged'
  }

  private loseLife(): 'lostLife' | 'ko' {
    this.lives = Math.max(0, this.lives - 1)
    this.refreshHearts()

    if (this.lives <= 0) {
      this.enterKO()
      return 'ko'
    }

    // Respawn at full health with invincibility
    this.health = this.maxHealth
    this.isInvincible = true
    this.invincibleTimer = 2000
    this.scene.cameras.main.shake(200, 0.018)

    // Blink during invincibility
    this.scene.tweens.add({
      targets: this, alpha: 0.4,
      duration: 100, yoyo: true, repeat: 8,
      onComplete: () => { if (!this.isKO) this.setAlpha(1) }
    })

    this.drawFace('sad')
    this.scene.time.delayedCall(600, () => {
      if (!this.isKO) this.drawFace('normal')
    })

    const lostText = this.scene.add.text(this.x, this.y - 60, '💔 -1命', {
      fontSize: '26px', color: '#ff6b6b',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(30)
    this.scene.tweens.add({
      targets: lostText, y: lostText.y - 50, alpha: 0,
      duration: 900, onComplete: () => lostText.destroy()
    })

    return 'lostLife'
  }

  private enterKO() {
    this.isKO = true
    this.stopCallingForHelp()
    this.bodySprite.x = 0
    this.setResonating(false)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setVelocity(0, 0)

    this.scene.tweens.add({ targets: this, alpha: 0.35, angle: 90, duration: 600 })
    this.glowSprite.setTint(0x666666)

    this.koLabel = this.scene.add.text(0, -115, 'OUT!', {
      fontSize: '22px', color: '#ff4444',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5)
    this.add(this.koLabel)

    this.scene.events.emit('player-ko', this)
  }

  revive() {
    if (!this.isKO) return
    this.lives = 1
    this.health = this.maxHealth
    this.isKO = false
    this.isInvincible = true
    this.invincibleTimer = 2000
    this.setAlpha(1)
    this.setAngle(0)
    this.glowSprite.clearTint()
    this.drawFace('excited')
    this.refreshHearts()

    if (this.koLabel) { this.remove(this.koLabel, true); this.koLabel = null }

    Player.particleManager.emitHeal(this.x, this.y - 30)

    const reviveText = this.scene.add.text(this.x, this.y - 70, '✨ 复活！', {
      fontSize: '28px', color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(30)
    this.scene.tweens.add({
      targets: reviveText, y: reviveText.y - 60, alpha: 0,
      duration: 1000, onComplete: () => reviveText.destroy()
    })
  }

  heal(amount: number, asLife: boolean = false) {
    if (this.isKO) return
    if (asLife && this.lives < this.maxLives) {
      this.lives++
      this.refreshHearts()
      const text = this.scene.add.text(this.x, this.y - 70, '❤️ +1命', {
        fontSize: '26px', color: '#ff6b6b',
        fontFamily: 'ZCOOL KuaiLe, cursive',
        stroke: '#000000', strokeThickness: 3
      }).setOrigin(0.5).setDepth(30)
      this.scene.tweens.add({ targets: text, y: text.y - 50, alpha: 0, duration: 900, onComplete: () => text.destroy() })
    } else {
      this.health = Math.min(this.maxHealth, this.health + amount)
    }

    this.drawFace('excited')
    this.scene.tweens.add({
      targets: this, scaleX: 1.18, scaleY: 1.18, duration: 180, yoyo: true,
      onComplete: () => { if (!this.isKO) this.drawFace('normal') }
    })
    Player.particleManager.emitHeal(this.x, this.y - 30)
  }

  isNear(other: Player, radius: number = 150): boolean {
    return Phaser.Math.Distance.Between(this.x, this.y, other.x, other.y) < radius
  }

  get isAlive(): boolean { return !this.isKO }
}
