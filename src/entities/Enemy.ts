import Phaser from 'phaser'
import { Element, ELEMENTS, ELEMENT_COUNTERS, GAME_WIDTH, BOSS_CONFIG } from '../config'
import { ProgressBar } from '../ui/components/ProgressBar'
import { ParticleManager } from '../graphics/ParticleManager'

export type EnemyType = 'qiankun_sorcerer'

export class Enemy extends Phaser.GameObjects.Container {
  public health: number
  public maxHealth: number
  public speed: number
  public damage: number
  public enemyType: EnemyType = 'qiankun_sorcerer'
  public element: Element
  public isSlowed: boolean = false
  public slowTimer: number = 0

  // Boss mode
  public isBossMode: boolean = false
  private bossTargetX: number = GAME_WIDTH / 2
  private bossTargetY: number = 180
  private bossPatrolTimer: number = 0
  private _bossPhase: 0 | 1 | 2 = 0
  private bossAura: Phaser.GameObjects.Graphics | null = null
  private bossStunTimer: number = 0
  private spellTimer: number = 0
  private bossSpellInterval: number = BOSS_CONFIG.spellInterval

  private bodySprite: Phaser.GameObjects.Sprite
  private healthBar: ProgressBar
  private hitFlash: Phaser.GameObjects.Graphics
  private nameLabel: Phaser.GameObjects.Text
  private isDead: boolean = false

  private static particleManager: ParticleManager

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y)

    if (!Enemy.particleManager) {
      Enemy.particleManager = new ParticleManager(scene)
    }

    // 使用固定配置
    this.health = BOSS_CONFIG.health
    this.maxHealth = BOSS_CONFIG.health
    this.speed = BOSS_CONFIG.speed
    this.damage = BOSS_CONFIG.damage

    const elements: Element[] = ['metal', 'wood', 'water', 'fire', 'earth']
    this.element = elements[Math.floor(Math.random() * elements.length)]

    const textureKey = `sorcerer_qiankun_${this.element}`
    const key = scene.textures.exists(textureKey)
      ? textureKey
      : this.createSorcererTexture(this.element)
    this.bodySprite = scene.add.sprite(0, 0, key)
    this.add(this.bodySprite)

    this.hitFlash = new Phaser.GameObjects.Graphics(scene)
    this.add(this.hitFlash)

    const size = this.getSize()

    this.nameLabel = scene.add.text(0, size.height / 2 + 10, BOSS_CONFIG.name, {
      fontSize: '16px',
      color: '#ffddaa',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5)
    this.add(this.nameLabel)

    // Health bar (hidden in boss mode, uses screen UI)
    this.healthBar = new ProgressBar(scene, 0, -size.height / 2 - 14, {
      width: size.width * 1.3, height: 6,
      fillColor: 0x9b59b6
    })
    this.add(this.healthBar)

    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    const bw = size.width * 0.85
    const bh = size.height * 0.9
    body.setSize(bw, bh)
    body.setOffset(-bw / 2, -bh / 2)
    body.allowGravity = false

    this.startEntrance()
  }

  get bossPhase(): 0 | 1 | 2 { return this._bossPhase }

  private getSize() {
    return { width: 130, height: 165 }
  }

  // ──────────────────── Boss Mode ────────────────────

  enterBossMode(targetX: number, targetY: number) {
    this.isBossMode = true
    this.bossTargetX = targetX
    this.bossTargetY = targetY
    this.bossPatrolTimer = 3000
    this.spellTimer = 2500

    this.healthBar.setVisible(false)
    this.nameLabel.setVisible(false)

    this.bossAura = this.scene.add.graphics()
    this.refreshBossAura()
    this.addAt(this.bossAura, 0)

    this.scene.tweens.add({
      targets: this.bossAura, scaleX: 1.15, scaleY: 1.15, alpha: 0.6,
      duration: 800, yoyo: true, repeat: -1
    })
  }

  private refreshBossAura() {
    if (!this.bossAura) return
    this.bossAura.clear()
    const size = this.getSize()
    const c = this._bossPhase === 2 ? 0xff2200 : this._bossPhase === 1 ? 0xff8800 : ELEMENTS[this.element].color

    this.bossAura.fillStyle(c, 0.06)
    this.bossAura.fillCircle(0, 0, size.width * 1.4)
    this.bossAura.fillStyle(c, 0.1)
    this.bossAura.fillCircle(0, 0, size.width * 1.0)
    this.bossAura.fillStyle(c, 0.18)
    this.bossAura.fillCircle(0, 0, size.width * 0.65)
    this.bossAura.lineStyle(2, c, 0.5)
    this.bossAura.strokeCircle(0, 0, size.width * 1.0)
    this.bossAura.lineStyle(1.5, c, 0.3)
    this.bossAura.strokeCircle(0, 0, size.width * 1.4)
  }

  setBossPhase(phase: 0 | 1 | 2) {
    if (this._bossPhase === phase) return
    this._bossPhase = phase
    this.refreshBossAura()

    if (phase === 2) {
      this.bodySprite.setTint(0xff6633)
      this.bossSpellInterval = 1000  // 更快施法
    } else if (phase === 1) {
      this.bodySprite.setTint(0xffaa66)
      this.bossSpellInterval = 1500  // 更快施法
    }

    const size = this.getSize()
    const ring = this.scene.add.graphics()
    const c = phase === 2 ? 0xff2200 : 0xff8800
    ring.lineStyle(4, c, 1)
    ring.strokeCircle(0, 0, size.width * 0.8)
    ring.setPosition(this.x, this.y)
    this.scene.tweens.add({ targets: ring, scaleX: 6, scaleY: 6, alpha: 0, duration: 600, onComplete: () => ring.destroy() })
  }

  stunBoss(duration: number) {
    this.bossStunTimer = duration
    const size = this.getSize()
    const stunRing = this.scene.add.graphics()
    stunRing.lineStyle(3, 0x00ffff, 0.8)
    stunRing.strokeCircle(0, 0, size.width * 0.7)
    stunRing.setPosition(this.x, this.y)
    this.scene.tweens.add({ targets: stunRing, scaleX: 1.1, alpha: 0.3, duration: 300, yoyo: true, repeat: Math.floor(duration / 600), onComplete: () => stunRing.destroy() })
  }

  bossAIUpdate(delta: number, targetX: number, targetY: number) {
    if (!this.isBossMode || this.isDead) return
    const body = this.body as Phaser.Physics.Arcade.Body

    if (this.bossStunTimer > 0) {
      this.bossStunTimer -= delta
      body.setVelocity(0, 0)
      return
    }

    const dx = this.bossTargetX - this.x
    const dy = this.bossTargetY - this.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    const moveSpeed = this._bossPhase === 2 ? 220 : this._bossPhase === 1 ? 160 : 110

    if (dist > 10) {
      body.setVelocity((dx / dist) * moveSpeed, (dy / dist) * moveSpeed)
    } else {
      body.setVelocity(0, 0)
      this.bossPatrolTimer -= delta
      if (this.bossPatrolTimer <= 0) {
        this.pickNewBossTarget()
        this.bossPatrolTimer = Phaser.Math.Between(1800, 3800)
      }
    }

    this.spellTimer -= delta
    if (this.spellTimer <= 0) {
      this.spellTimer = this.bossSpellInterval
      this.castBossSpells(targetX, targetY)
    }
  }

  private pickNewBossTarget() {
    const margin = 180
    const yRange = this._bossPhase === 2 ? [100, 280] : [110, 240]
    this.bossTargetX = Phaser.Math.Between(margin, GAME_WIDTH - margin)
    this.bossTargetY = Phaser.Math.Between(yRange[0], yRange[1])
  }

  private castBossSpells(targetX: number, targetY: number) {
    if (this.isDead) return
    const baseAngle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY)

    // 增加弹幕数量
    const offsets: number[] = this._bossPhase === 0
      ? [-15, 0, 15]  // 初始阶段发射3发
      : this._bossPhase === 1
        ? [-30, -10, 10, 30]  // 阶段1发射4发
        : [-45, -30, -15, 0, 15, 30, 45]  // 阶段2发射7发

    offsets.forEach((deg, i) => {
      this.scene.time.delayedCall(i * 160, () => {
        if (!this.active || this.isDead) return
        const angle = baseAngle + (deg * Math.PI / 180)
        const tx = this.x + Math.cos(angle) * 1200
        const ty = this.y + Math.sin(angle) * 1200
        this.scene.events.emit('enemy-cast-spell', this, tx, ty)
      })
    })

    if (this._bossPhase === 2) {
      this.scene.time.delayedCall(700, () => {
        if (this.active && !this.isDead) {
          this.scene.events.emit('enemy-cast-spell', this, targetX, targetY)
        }
      })
    }
  }

  // ──────────────────── Standard Enemy ────────────────────

  private startEntrance() {
    this.setScale(0)
    this.scene.tweens.add({
      targets: this, scaleX: 1, scaleY: 1, duration: 350, ease: 'Back.easeOut',
      onComplete: () => {
        const body = this.body as Phaser.Physics.Arcade.Body
        body.setVelocityY(this.speed)
        this.startSway()
      }
    })
  }

  private startSway() {
    const toggle = () => {
      if (!this.active || this.isDead) return
      const body = this.body as Phaser.Physics.Arcade.Body
      body.setVelocityX(Phaser.Math.Between(18, 45) * (Math.random() < 0.5 ? 1 : -1))
      this.scene.time.delayedCall(Phaser.Math.Between(900, 2200), toggle)
    }
    toggle()
  }

  // ──────────────────── Damage ────────────────────

  takeDamage(amount: number, bulletElement: Element): number {
    if (this.isDead) return 0

    let finalDamage = amount
    let isCounter = false
    if (ELEMENT_COUNTERS[bulletElement] === this.element) {
      finalDamage = Math.floor(amount * 2)
      isCounter = true
      this.showCritical()
    }

    this.health = Math.max(0, this.health - finalDamage)
    if (!this.isBossMode) this.healthBar.value = this.health / this.maxHealth

    this.showHitFlash()

    if (!this.isBossMode) {
      const body = this.body as Phaser.Physics.Arcade.Body
      const vy = body.velocity.y
      body.setVelocityY(Math.max(vy - 60, -100))
      this.scene.time.delayedCall(200, () => {
        if (this.active && !this.isDead) body.setVelocityY(this.speed)
      })
    }

    if (finalDamage >= 30) this.scene.cameras.main.shake(80, 0.008)
    this.scene.time.timeScale = 0.25
    this.scene.time.delayedCall(40, () => { this.scene.time.timeScale = 1 })

    this.showDamageNumber(finalDamage, isCounter)
    if (this.health <= 0) this.die()
    return finalDamage
  }

  private showHitFlash() {
    this.hitFlash.clear()
    const size = this.getSize()
    this.hitFlash.fillStyle(0xffffff, 0.9)
    this.hitFlash.fillRoundedRect(-size.width / 2, -size.height / 2, size.width, size.height, 10)
    this.scene.tweens.add({ targets: this.hitFlash, alpha: 0, duration: 100, onComplete: () => this.hitFlash.clear() })
  }

  private showDamageNumber(damage: number, isCounter: boolean) {
    const isLarge = damage >= 50
    const text = this.scene.add.text(this.x + Phaser.Math.Between(-20, 20), this.y - 55,
      isCounter ? `克制! -${damage}` : `-${damage}`, {
      fontSize: isCounter ? '32px' : isLarge ? '28px' : '22px',
      color: isCounter ? '#ffff00' : isLarge ? '#ff8800' : '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(20)
    this.scene.tweens.add({ targets: text, y: text.y - 60, alpha: 0, duration: 750, ease: 'Cubic.easeOut', onComplete: () => text.destroy() })
  }

  private showCritical() {
    const text = this.scene.add.text(this.x, this.y - 85, '⚔️ 克制!', {
      fontSize: '26px', color: '#ffff00', fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(21)
    this.scene.tweens.add({ targets: text, scaleX: 1.5, scaleY: 1.5, alpha: 0, duration: 400, onComplete: () => text.destroy() })
  }

  applySlow(duration: number) {
    this.isSlowed = true
    this.slowTimer = duration
    this.speed *= 0.5
    this.bodySprite.setAlpha(0.7)
    const body = this.body as Phaser.Physics.Arcade.Body
    if (!this.isBossMode) body.setVelocityY(this.speed)
  }

  die() {
    if (this.isDead) return
    this.isDead = true

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setVelocity(0, 0)
    this.scene.tweens.killTweensOf(this)
    if (this.bossAura) this.scene.tweens.killTweensOf(this.bossAura)

    Enemy.particleManager.emitDeath(this.x, this.y, this.element, true)

    const ring = this.scene.add.graphics()
    ring.lineStyle(5, ELEMENTS[this.element].color, 1)
    ring.strokeCircle(0, 0, 20)
    ring.setPosition(this.x, this.y)
    this.scene.tweens.add({ targets: ring, scaleX: 12, scaleY: 12, alpha: 0, duration: 600, onComplete: () => ring.destroy() })

    const label = this.scene.add.text(this.x, this.y, BOSS_CONFIG.name, {
      fontSize: '22px', color: '#cc99ff',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5)
    this.scene.tweens.add({ targets: label, y: this.y - 90, alpha: 0, duration: 1000, onComplete: () => label.destroy() })

    this.scene.tweens.add({
      targets: this, scaleX: 1.4, scaleY: 0, alpha: 0, duration: 280,
      onComplete: () => {
        this.scene.events.emit('enemy-killed', this)
        super.destroy()
      }
    })
  }

  update(delta: number) {
    if (this.isDead) return

    if (this.isSlowed) {
      this.slowTimer -= delta
      if (this.slowTimer <= 0) {
        this.isSlowed = false
        this.speed *= 2
        this.bodySprite.setAlpha(1)
        if (!this.isBossMode) {
          const body = this.body as Phaser.Physics.Arcade.Body
          body.setVelocityY(this.speed)
        }
      }
    }
  }

  // ──────────────────── Texture ────────────────────

  private createSorcererTexture(element: Element): string {
    const key = `sorcerer_qiankun_${element}`
    const g = this.scene.add.graphics()
    const c = ELEMENTS[element].color

    const tw = 170, th = 210, bw = 96, bh = 135

    const cx = tw / 2
    const baseY = th - 10
    const robeTop = baseY - bh
    const robeHalfTop = bw * 0.28
    const robeHalfBot = bw * 0.52
    const robeColor = 0x1e0040
    const robeMid   = 0x2e006e

    // Outer glow
    g.fillStyle(c, 0.2)
    g.fillCircle(cx, baseY - bh * 0.55, bw * 0.8)

    // Robe layers
    g.fillStyle(robeColor, 1)
    g.fillTriangle(cx - robeHalfBot, baseY, cx + robeHalfBot, baseY, cx, robeTop - bh * 0.08)
    g.fillStyle(robeMid, 1)
    g.fillRect(cx - robeHalfTop, robeTop, robeHalfTop * 2, bh)
    g.fillStyle(robeColor, 1)
    g.fillRect(cx - robeHalfBot, baseY - bh * 0.25, robeHalfBot * 2, bh * 0.25)

    // Robe trim
    g.lineStyle(2, c, 0.7)
    g.beginPath(); g.moveTo(cx, robeTop + bh * 0.08); g.lineTo(cx, baseY); g.strokePath()
    g.lineStyle(2.5, c, 0.9)
    g.beginPath()
    g.moveTo(cx - robeHalfTop * 0.9, robeTop + bh * 0.45)
    g.lineTo(cx + robeHalfTop * 0.9, robeTop + bh * 0.45)
    g.strokePath()
    g.lineStyle(1.5, c, 0.4)
    g.beginPath()
    g.moveTo(cx - robeHalfTop * 0.7, robeTop + bh * 0.65)
    g.lineTo(cx + robeHalfTop * 0.7, robeTop + bh * 0.65)
    g.strokePath()

    // Head
    const headR = bw * 0.32
    const headCY = robeTop - headR * 0.65
    g.fillStyle(0xffddcc, 1)
    g.fillCircle(cx, headCY, headR)
    g.fillStyle(0xf5c5a3, 1)
    g.fillCircle(cx, headCY + headR * 0.2, headR * 0.9)

    // Hat
    const hatBrimW = headR * 2.4; const hatBrimH = headR * 0.38; const hatTipH = headR * 2.4
    g.fillStyle(0x0d001f, 1)
    g.fillEllipse(cx, headCY - headR * 0.6, hatBrimW, hatBrimH)
    g.fillStyle(robeColor, 1)
    g.fillTriangle(
      cx - hatBrimW * 0.42, headCY - headR * 0.6,
      cx + hatBrimW * 0.42, headCY - headR * 0.6,
      cx, headCY - headR * 0.6 - hatTipH
    )
    g.lineStyle(2, c, 0.4)
    g.beginPath()
    g.moveTo(cx - hatBrimW * 0.2, headCY - headR * 0.6 - hatTipH * 0.3)
    g.lineTo(cx + hatBrimW * 0.12, headCY - headR * 0.6 - hatTipH * 0.7)
    g.strokePath()
    g.fillStyle(c, 1)
    this.drawStar(g, cx, headCY - headR * 0.6 - hatTipH * 0.55, headR * 0.2, headR * 0.1, 5)

    // Eyes
    const eyeY = headCY - headR * 0.08
    const eyeSpacing = headR * 0.48
    const eyeR = headR * 0.25
    g.fillStyle(0xffffff, 1)
    g.fillCircle(cx - eyeSpacing, eyeY, eyeR)
    g.fillCircle(cx + eyeSpacing, eyeY, eyeR)
    g.fillStyle(c, 1)
    g.fillCircle(cx - eyeSpacing, eyeY, eyeR * 0.68)
    g.fillCircle(cx + eyeSpacing, eyeY, eyeR * 0.68)
    g.fillStyle(0x000000, 1)
    g.fillCircle(cx - eyeSpacing + eyeR * 0.18, eyeY, eyeR * 0.32)
    g.fillCircle(cx + eyeSpacing + eyeR * 0.18, eyeY, eyeR * 0.32)
    g.fillStyle(0xffffff, 0.9)
    g.fillCircle(cx - eyeSpacing + eyeR * 0.35, eyeY - eyeR * 0.32, eyeR * 0.16)
    g.fillCircle(cx + eyeSpacing + eyeR * 0.35, eyeY - eyeR * 0.32, eyeR * 0.16)

    // Mouth
    g.lineStyle(1.5, 0x660000, 1)
    g.beginPath(); g.arc(cx, headCY + headR * 0.38, headR * 0.3, 0.15, Math.PI - 0.15); g.strokePath()
    g.fillStyle(0xffffff, 1)
    g.fillTriangle(cx - headR * 0.1, headCY + headR * 0.38, cx - headR * 0.03, headCY + headR * 0.38, cx - headR * 0.065, headCY + headR * 0.5)
    g.fillTriangle(cx + headR * 0.03, headCY + headR * 0.38, cx + headR * 0.1, headCY + headR * 0.38, cx + headR * 0.065, headCY + headR * 0.5)

    // Staff
    const sx = cx + robeHalfBot * 0.88
    g.lineStyle(5, 0x6b4f12, 1)
    g.beginPath(); g.moveTo(sx, baseY - 5); g.lineTo(sx, robeTop - bh * 0.25); g.strokePath()
    g.lineStyle(3, 0xd4a017, 1)
    g.beginPath(); g.moveTo(sx, baseY - 5); g.lineTo(sx, robeTop - bh * 0.25); g.strokePath()
    g.fillStyle(c, 1)
    g.fillCircle(sx, robeTop - bh * 0.25 - 12, 12)
    g.fillStyle(0xffffff, 0.5)
    g.fillCircle(sx - 4, robeTop - bh * 0.25 - 15, 5)
    g.fillStyle(c, 0.4)
    g.fillCircle(sx, robeTop - bh * 0.25 - 12, 18)

    g.generateTexture(key, tw, th)
    g.destroy()
    return key
  }

  private drawStar(g: Phaser.GameObjects.Graphics, cx: number, cy: number, outer: number, inner: number, points: number) {
    const step = Math.PI / points
    g.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner
      const a = i * step - Math.PI / 2
      if (i === 0) g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      else g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
    g.closePath(); g.fillPath()
  }
}
