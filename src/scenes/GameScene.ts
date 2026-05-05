import Phaser from 'phaser'
import {
  GAME_WIDTH, GAME_HEIGHT, Element, ELEMENTS, ELEMENT_COMBOS,
  DIFFICULTY_LEVELS, DifficultyConfig, PLAYER_LIVES, BOSS_CONFIG
} from '../config'
import { Player } from '../entities/Player'
import { Enemy } from '../entities/Enemy'
import { Bullet } from '../entities/Bullet'
import { EnemySpell } from '../entities/EnemySpell'

interface PlayerSaveData { element: Element; lives: number; health: number; maxHealth: number }
interface GameSceneData {
  elements: Element[]
  playerData?: PlayerSaveData[]
}

export class GameScene extends Phaser.Scene {
  private players: Player[] = []
  private bullets: Bullet[] = []
  private spells: EnemySpell[] = []

  // The ONE boss
  private activeBoss: Enemy | null = null
  private bossSpawned: boolean = false

  private score: number = 0
  private gameEnding: boolean = false

  private bulletGroup!: Phaser.Physics.Arcade.Group
  private enemyGroup!: Phaser.Physics.Arcade.Group
  private spellGroup!: Phaser.Physics.Arcade.Group

  private difficulty: DifficultyConfig

  // Boss HP bar UI
  private bossBarBg!: Phaser.GameObjects.Graphics
  private bossBarFill!: Phaser.GameObjects.Graphics
  private bossBarGlow!: Phaser.GameObjects.Graphics
  private bossNameText!: Phaser.GameObjects.Text
  private bossHpText!: Phaser.GameObjects.Text
  private bossPhaseIcons!: Phaser.GameObjects.Text
  private bossBarContainer!: Phaser.GameObjects.Container

  // Score UI
  private scoreText!: Phaser.GameObjects.Text
  private streakText!: Phaser.GameObjects.Text

  // Combo
  private comboAttackActive: boolean = false
  private comboFireCount: number = 0
  private comboFireTimer: number = 0

  // Kill streak
  private killStreak: number = 0
  private killStreakTimer: number = 0

  // Resonance
  private resonanceTimer: number = 0

  // KO tracking
  private koCount: number = 0

  constructor() {
    super({ key: 'GameScene' })
    this.difficulty = DIFFICULTY_LEVELS.normal
  }

  create(data: GameSceneData) {
    // 清理旧场景资源
    this.tweens.killAll()
    this.time.removeAllEvents()

    this.events.off('player-fire')
    this.events.off('shield-activate')
    this.events.off('enemy-killed')
    this.events.off('player-ko')
    this.events.off('enemy-cast-spell')

    // 销毁旧对象
    this.bullets.forEach(b => b.destroy())
    this.spells.forEach(s => s.destroy())
    if (this.activeBoss) this.activeBoss.destroy()
    this.players.forEach(p => p.destroy())

    this.players = []
    this.bullets = []
    this.spells = []
    this.activeBoss = null
    this.bossSpawned = false
    this.score = 0
    this.gameEnding = false
    this.comboAttackActive = false
    this.comboFireCount = 0
    this.killStreak = 0
    this.koCount = 0
    this.resonanceTimer = 0

    this.cameras.main.setBackgroundColor(0x08081a)

    this.createBackground()
    this.createPlayers(data.elements, data.playerData)
    this.createHUD()
    this.createBossBar()
    this.setupCollisions()
    this.setupEvents()

    this.time.delayedCall(1200, () => this.announceBattle())
  }

  // ─────────────────────────────────────────────────────
  //  Background
  // ─────────────────────────────────────────────────────
  private createBackground() {
    // Sky gradient layers
    const skyColors = [0x08081a, 0x0d0d28, 0x100828, 0x0c0c22]
    skyColors.forEach((c, i) => {
      const g = this.add.graphics().setDepth(-10 + i)
      g.fillStyle(c, 1)
      const h = GAME_HEIGHT * (i + 1) / skyColors.length
      g.fillRect(0, 0, GAME_WIDTH, h)
    })

    // Stars
    const starLayers = [
      { count: 80, maxSize: 1.0, alpha: [0.3, 0.6] },
      { count: 60, maxSize: 1.6, alpha: [0.5, 0.9] },
      { count: 30, maxSize: 2.2, alpha: [0.7, 1.0] }
    ]
    starLayers.forEach((layer, li) => {
      for (let i = 0; i < layer.count; i++) {
        const star = this.add.graphics().setDepth(-9 + li)
        const size = Math.random() * layer.maxSize + 0.3
        star.fillStyle(0xffffff, 1)
        star.fillCircle(0, 0, size)
        star.setPosition(Math.random() * GAME_WIDTH, Math.random() * GAME_HEIGHT * 0.85)
        const [aMin, aMax] = layer.alpha
        this.tweens.add({
          targets: star,
          alpha: aMin + Math.random() * (aMax - aMin) * 0.3,
          duration: Math.random() * 2500 + 800,
          yoyo: true, repeat: -1,
          delay: Math.random() * 2000
        })
      }
    })

    // Floating nebula blobs
    const nebulaColors = [0x220044, 0x001133, 0x1a0033, 0x003322]
    for (let i = 0; i < 8; i++) {
      const g = this.add.graphics().setDepth(-8)
      const c = nebulaColors[i % nebulaColors.length]
      const rx = Math.random() * GAME_WIDTH
      const ry = Math.random() * GAME_HEIGHT * 0.7
      const rad = 60 + Math.random() * 100
      g.fillStyle(c, 0.12)
      g.fillCircle(rx, ry, rad)
      g.fillStyle(c, 0.06)
      g.fillCircle(rx, ry, rad * 1.5)
      this.tweens.add({
        targets: g, x: Phaser.Math.Between(-20, 20), y: Phaser.Math.Between(-15, 15),
        duration: 4000 + Math.random() * 3000, yoyo: true, repeat: -1, delay: Math.random() * 2000
      })
    }

    // Boss arena ring
    const arenaRing = this.add.graphics().setDepth(-5)
    const arenaX = GAME_WIDTH / 2
    const arenaY = 200
    for (let r = 3; r >= 1; r--) {
      arenaRing.lineStyle(r * 1.5, 0x8844ff, 0.15 - r * 0.03)
      arenaRing.strokeCircle(arenaX, arenaY, 220 + r * 30)
    }
    arenaRing.lineStyle(2, 0xaa66ff, 0.35)
    arenaRing.strokeCircle(arenaX, arenaY, 230)
    this.tweens.add({ targets: arenaRing, angle: 360, duration: 25000, repeat: -1 })

    // Ground platform
    const platform = this.add.graphics().setDepth(-1)
    platform.fillStyle(0x0d1a10, 1)
    platform.fillRoundedRect(50, GAME_HEIGHT - 62, GAME_WIDTH - 100, 52, 10)
    platform.fillStyle(0x1a4428, 1)
    platform.fillRoundedRect(50, GAME_HEIGHT - 62, GAME_WIDTH - 100, 16, { tl: 10, tr: 10, bl: 0, br: 0 })
    platform.lineStyle(2, 0x3dff6a, 0.5)
    platform.strokeRoundedRect(50, GAME_HEIGHT - 62, GAME_WIDTH - 100, 52, 10)
  }

  // ─────────────────────────────────────────────────────
  //  Players
  // ─────────────────────────────────────────────────────
  private createPlayers(elements: Element[], savedData?: PlayerSaveData[]) {
    const positions = [
      { x: 230,              y: GAME_HEIGHT - 112 },
      { x: GAME_WIDTH / 2,  y: GAME_HEIGHT - 112 },
      { x: GAME_WIDTH - 230, y: GAME_HEIGHT - 112 }
    ]
    elements.forEach((element, i) => {
      const savedLives = savedData?.[i]?.lives ?? PLAYER_LIVES
      const p = new Player(this, positions[i].x, positions[i].y,
        i === 0 ? 'left' : i === 1 ? 'center' : 'right',
        element, savedLives)
      // 恢复血量
      if (savedData?.[i]?.health) {
        p.health = savedData[i].health
      }
      this.players.push(p)
    })
  }

  // ─────────────────────────────────────────────────────
  //  HUD
  // ─────────────────────────────────────────────────────
  private createHUD() {
    this.scoreText = this.add.text(16, 12, `⭐ ${this.score}`, {
      fontSize: '20px', color: '#feca57',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setDepth(12)

    this.streakText = this.add.text(GAME_WIDTH / 2, 310, '', {
      fontSize: '28px', color: '#ff8855',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(12)

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 20,
      '⚡ 三人靠近同时攻击 = 合体技！  元素相克 = 伤害翻倍！', {
      fontSize: '13px', color: '#555577',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(0.5).setDepth(12)
  }

  // ─────────────────────────────────────────────────────
  //  Boss HP Bar
  // ─────────────────────────────────────────────────────
  private createBossBar() {
    this.bossBarContainer = this.add.container(0, 0).setDepth(15).setVisible(false)

    const panel = this.add.graphics()
    panel.fillStyle(0x000000, 0.7)
    panel.fillRoundedRect(GAME_WIDTH / 2 - 330, 4, 660, 50, 8)
    panel.lineStyle(1, 0x660099, 0.8)
    panel.strokeRoundedRect(GAME_WIDTH / 2 - 330, 4, 660, 50, 8)
    this.bossBarContainer.add(panel)

    this.bossBarGlow = this.add.graphics()
    this.bossBarContainer.add(this.bossBarGlow)

    this.bossBarBg = this.add.graphics()
    this.bossBarBg.fillStyle(0x1a0033, 1)
    this.bossBarBg.fillRoundedRect(GAME_WIDTH / 2 - 300, 14, 600, 22, 6)
    this.bossBarContainer.add(this.bossBarBg)

    this.bossBarFill = this.add.graphics()
    this.bossBarContainer.add(this.bossBarFill)

    this.bossNameText = this.add.text(GAME_WIDTH / 2 - 300, 9, '', {
      fontSize: '14px', color: '#ddaaff',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setDepth(0)
    this.bossBarContainer.add(this.bossNameText)

    this.bossHpText = this.add.text(GAME_WIDTH / 2 + 300, 24, '', {
      fontSize: '13px', color: '#ffffff',
      fontFamily: 'ZCOOL KuaiLe, cursive'
    }).setOrigin(1, 0.5).setDepth(0)
    this.bossBarContainer.add(this.bossHpText)

    this.bossPhaseIcons = this.add.text(GAME_WIDTH / 2, 8, '', {
      fontSize: '16px'
    }).setOrigin(0.5).setDepth(0)
    this.bossBarContainer.add(this.bossPhaseIcons)
  }

  private showBossBar(boss: Enemy) {
    this.bossBarContainer.setVisible(true)
    const elem = ELEMENTS[boss.element]
    this.bossNameText.setText(`${elem.emoji} ${BOSS_CONFIG.name}  【${elem.name}属性】`)
    this.updateBossBar(boss)
  }

  private updateBossBar(boss: Enemy) {
    if (!boss) return
    const pct = boss.health / boss.maxHealth
    const barW = 600
    const fillW = Math.max(0, barW * pct)

    const fillColor = pct > 0.5 ? 0x9b59b6 : pct > 0.25 ? 0xff8800 : 0xff2200

    this.bossBarFill.clear()
    if (fillW > 0) {
      this.bossBarFill.fillStyle(fillColor, 1)
      this.bossBarFill.fillRoundedRect(GAME_WIDTH / 2 - 300, 14, fillW, 22, 6)
      this.bossBarFill.fillStyle(0xffffff, 0.15)
      this.bossBarFill.fillRoundedRect(GAME_WIDTH / 2 - 300, 14, fillW, 10, { tl: 6, tr: fillW > 10 ? 6 : 0, bl: 0, br: 0 })
    }

    this.bossBarGlow.clear()
    this.bossBarGlow.lineStyle(4, fillColor, 0.3)
    this.bossBarGlow.strokeRoundedRect(GAME_WIDTH / 2 - 300, 14, 600, 22, 6)

    this.bossHpText.setText(`${Math.ceil(boss.health)}`)

    const phase = boss.bossPhase
    this.bossPhaseIcons.setText(phase === 2 ? '🔴🔴🔴' : phase === 1 ? '🟡🟡' : '🟢')
  }

  private hideBossBar() {
    this.tweens.add({ targets: this.bossBarContainer, alpha: 0, duration: 600 })
  }

  // ─────────────────────────────────────────────────────
  //  Battle announcement
  // ─────────────────────────────────────────────────────
  private announceBattle() {
    const waveName = `${BOSS_CONFIG.name}现身！`

    const flash = this.add.graphics().setDepth(50)
    flash.fillStyle(0x880088, 0.4)
    flash.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    this.tweens.add({ targets: flash, alpha: 0, duration: 500, onComplete: () => flash.destroy() })

    const banner = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, waveName, {
      fontSize: '44px', color: '#ffddff',
      fontFamily: 'ZCOOL KuaiLe, cursive',
      stroke: '#440066', strokeThickness: 5
    }).setOrigin(0.5).setDepth(50).setScale(0)

    this.tweens.add({ targets: banner, scaleX: 1, scaleY: 1, duration: 350, ease: 'Back.easeOut' })
    this.tweens.add({
      targets: banner, alpha: 0, duration: 400,
      delay: 1500, onComplete: () => banner.destroy()
    })

    this.time.delayedCall(2000, () => this.spawnBoss())
  }

  // ─────────────────────────────────────────────────────
  //  Boss spawn
  // ─────────────────────────────────────────────────────
  private spawnBoss() {
    if (this.gameEnding) return
    this.bossSpawned = true

    const boss = new Enemy(this, GAME_WIDTH / 2, -120)
    // 使用固定血量
    boss.health = BOSS_CONFIG.health
    boss.maxHealth = BOSS_CONFIG.health

    this.activeBoss = boss
    this.enemyGroup.add(boss)

    const flash = this.add.graphics().setDepth(48)
    flash.fillStyle(0x440088, 0.6)
    flash.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    this.tweens.add({ targets: flash, alpha: 0, duration: 350, onComplete: () => flash.destroy() })

    const targetY = 165
    boss.setY(-120)
    this.tweens.add({
      targets: boss, y: targetY, duration: 800, ease: 'Cubic.easeOut',
      onComplete: () => {
        boss.enterBossMode(GAME_WIDTH / 2, targetY)
        this.showBossBar(boss)
        this.bossBarContainer.setAlpha(0)
        this.tweens.add({ targets: this.bossBarContainer, alpha: 1, duration: 400 })
      }
    })

    // Lightning effect
    this.time.delayedCall(300, () => {
      for (let i = 0; i < 4; i++) {
        this.time.delayedCall(i * 80, () => {
          const bolt = this.add.graphics().setDepth(49)
          bolt.lineStyle(2 + Math.random() * 2, 0xcc88ff, 1)
          const sx = GAME_WIDTH / 2 + Phaser.Math.Between(-60, 60)
          bolt.beginPath()
          bolt.moveTo(sx, 0)
          for (let y = 0; y < targetY; y += 30) {
            bolt.lineTo(sx + Phaser.Math.Between(-25, 25), y)
          }
          bolt.strokePath()
          this.tweens.add({ targets: bolt, alpha: 0, duration: 200, onComplete: () => bolt.destroy() })
        })
      }
    })
  }

  // ─────────────────────────────────────────────────────
  //  Collisions & events
  // ─────────────────────────────────────────────────────
  private setupCollisions() {
    this.bulletGroup = this.physics.add.group()
    this.enemyGroup  = this.physics.add.group()
    this.spellGroup  = this.physics.add.group()

    this.physics.add.overlap(
      this.bulletGroup, this.enemyGroup,
      this.onBulletHitEnemy as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this
    )
    this.physics.add.overlap(
      this.bulletGroup, this.spellGroup,
      this.onBulletDeflectSpell as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this
    )
  }

  private setupEvents() {
    this.events.on('player-fire', (player: Player, chargeLevel: number) => {
      this.fireBullet(player, chargeLevel)
      this.checkComboAttack()
    })
    this.events.on('shield-activate', (player: Player) => this.activateShield(player))
    this.events.on('enemy-killed', (enemy: Enemy) => this.handleEnemyKilled(enemy))
    this.events.on('player-ko', () => {
      this.koCount++
      if (this.koCount >= this.players.length) this.triggerGameOver()
    })
    this.events.on('enemy-cast-spell', (enemy: Enemy, tx: number, ty: number) => {
      this.spawnEnemySpell(enemy, tx, ty)
    })
  }

  private fireBullet(player: Player, chargeLevel: number) {
    const bullet = new Bullet(this, player.x, player.y - 55, player.element, chargeLevel)
    bullet.damageMult = player.resonating ? 1.5 : 1.0
    bullet.damage = Math.floor(bullet.damage * bullet.damageMult)
    bullet.fire()
    this.bullets.push(bullet)
    this.bulletGroup.add(bullet)
    this.tweens.add({ targets: player, scaleY: 0.86, duration: 55, yoyo: true })

    if (player.resonating) {
      const ring = this.add.graphics().setDepth(8)
      ring.fillStyle(ELEMENTS[player.element].color, 0.3)
      ring.fillCircle(player.x, player.y - 55, 16)
      this.tweens.add({ targets: ring, scaleX: 3.5, scaleY: 3.5, alpha: 0, duration: 240, onComplete: () => ring.destroy() })
    }
  }

  private spawnEnemySpell(enemy: Enemy, tx: number, ty: number) {
    const spell = new EnemySpell(this, enemy.x, enemy.y, enemy.element, tx, ty)
    this.spells.push(spell)
    this.spellGroup.add(spell)
  }

  // ─────────────────────────────────────────────────────
  //  Combo attack
  // ─────────────────────────────────────────────────────
  private checkComboAttack() {
    if (this.comboAttackActive) return
    const [left, center, right] = this.players
    if (!left.isAlive || !center.isAlive || !right.isAlive) return
    if (!left.isNear(center, 210) || !center.isNear(right, 210)) {
      this.comboFireCount = 0; return
    }
    this.comboFireCount++
    this.comboFireTimer = 3000
    if (this.comboFireCount === 1) this.showComboReady()
    if (this.comboFireCount >= 3) this.executeComboAttack()
  }

  private showComboReady() {
    const [left, center, right] = this.players
    const t = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 90, '⚡ 合体技蓄力！继续攻击！', {
      fontSize: '28px', color: '#feca57', fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(20)
    this.tweens.add({ targets: t, scaleX: 1.08, scaleY: 1.08, alpha: 0.5, duration: 280, yoyo: true, repeat: 2, onComplete: () => t.destroy() })
    const line = this.add.graphics().setDepth(20)
    line.lineStyle(3, 0xfeca57, 0.75)
    line.beginPath(); line.moveTo(left.x, left.y); line.lineTo(center.x, center.y); line.lineTo(right.x, right.y); line.strokePath()
    this.tweens.add({ targets: line, alpha: 0, duration: 650, onComplete: () => line.destroy() })
  }

  private executeComboAttack() {
    if (!this.activeBoss) return
    this.comboAttackActive = true
    this.comboFireCount = 0

    const [left, center, right] = this.players
    const key = `${center.element}+${left.element}`
    const combo = ELEMENT_COMBOS[key] || { name: '三元冲击', damage: 80, effect: '全屏伤害' }

    const nameT = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 150, `🌟 ${combo.name}！`, {
      fontSize: '56px', color: '#ffdd00', fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 5
    }).setOrigin(0.5).setDepth(32)
    this.tweens.add({ targets: nameT, scaleX: 1.22, scaleY: 1.22, duration: 260, yoyo: true, onComplete: () => nameT.destroy() })

    const flash = this.add.graphics().setDepth(31)
    flash.fillStyle(0xffffff, 0.8)
    flash.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    this.tweens.add({ targets: flash, alpha: 0, duration: 500, onComplete: () => flash.destroy() })

    const wave = this.add.graphics().setDepth(30)
    wave.fillStyle(ELEMENTS[center.element].color, 0.5)
    wave.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 60)
    this.tweens.add({ targets: wave, scaleX: 26, scaleY: 26, alpha: 0, duration: 800, onComplete: () => wave.destroy() })

    ;[left, center, right].forEach((p, i) => {
      this.tweens.add({ targets: p, y: p.y - 45, duration: 200, yoyo: true, delay: i * 60 })
    })

    this.time.timeScale = 0.18
    this.time.delayedCall(80, () => { this.time.timeScale = 1 })

    if (this.activeBoss && this.activeBoss.active) {
      this.activeBoss.takeDamage(combo.damage, center.element)
      this.updateBossBar(this.activeBoss)
    }
    this.spells.forEach(s => { if (s.active) s.deflect() })

    this.score += 60
    this.scoreText.setText(`⭐ ${this.score}`)
    this.time.delayedCall(2500, () => { this.comboAttackActive = false })
  }

  // ─────────────────────────────────────────────────────
  //  Shield / rescue
  // ─────────────────────────────────────────────────────
  private activateShield(adult: Player) {
    const koKid = this.players.find(p => p.isKO && p !== adult)
    if (koKid && adult.isNear(koKid, 210)) {
      this.tweens.add({
        targets: adult, x: koKid.x, duration: 280, ease: 'Cubic.easeOut',
        onComplete: () => {
          adult.activateShield()
          koKid.revive()
          this.koCount = Math.max(0, this.koCount - 1)
          const h = this.add.text((adult.x + koKid.x) / 2, adult.y - 90, '❤️', { fontSize: '44px' }).setOrigin(0.5).setDepth(25)
          this.tweens.add({ targets: h, y: h.y - 55, alpha: 0, duration: 900, onComplete: () => h.destroy() })
        }
      })
      return
    }
    const sosKid = this.players.find(p => p.isCallingForHelp && p !== adult)
    if (sosKid) {
      this.tweens.add({
        targets: adult, x: sosKid.x, duration: 280, ease: 'Cubic.easeOut',
        onComplete: () => {
          adult.activateShield()
          sosKid.stopCallingForHelp()
          sosKid.heal(0, true)
          const h = this.add.text((adult.x + sosKid.x) / 2, adult.y - 90, '💖', { fontSize: '38px' }).setOrigin(0.5).setDepth(25)
          this.tweens.add({ targets: h, y: h.y - 55, alpha: 0, duration: 900, onComplete: () => h.destroy() })
        }
      })
      return
    }
    adult.activateShield()
  }

  // ─────────────────────────────────────────────────────
  //  Collision handlers
  // ─────────────────────────────────────────────────────
  private onBulletHitEnemy(bulletObj: Phaser.GameObjects.GameObject, enemyObj: Phaser.GameObjects.GameObject) {
    const bullet = bulletObj as Bullet
    const enemy  = enemyObj  as Enemy
    if (!bullet.active || !enemy.active) return

    const dmg = enemy.takeDamage(bullet.damage, bullet.element)
    bullet.hitEnemy()
    const bi = this.bullets.indexOf(bullet)
    if (bi > -1) this.bullets.splice(bi, 1)

    if (enemy === this.activeBoss && enemy.active && dmg > 0) {
      this.updateBossBar(enemy)
      this.checkBossPhase(enemy)
    }
  }

  private onBulletDeflectSpell(bulletObj: Phaser.GameObjects.GameObject, spellObj: Phaser.GameObjects.GameObject) {
    const bullet = bulletObj as Bullet
    const spell  = spellObj  as EnemySpell
    if (!bullet.active || !spell.active) return

    spell.deflect()
    bullet.hitEnemy()
    const bi = this.bullets.indexOf(bullet)
    if (bi > -1) this.bullets.splice(bi, 1)
    const si = this.spells.indexOf(spell)
    if (si > -1) this.spells.splice(si, 1)

    this.score += 8
    this.scoreText.setText(`⭐ ${this.score}`)

    const t = this.add.text(spell.x, spell.y - 30, '击落！+8', {
      fontSize: '18px', color: '#48dbfb', fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(22)
    this.tweens.add({ targets: t, y: t.y - 35, alpha: 0, duration: 600, onComplete: () => t.destroy() })
  }

  private checkBossPhase(boss: Enemy) {
    const pct = boss.health / boss.maxHealth
    if (pct <= 0.25 && boss.bossPhase < 2) {
      boss.setBossPhase(2)
      this.showPhaseChange('⚠️ 乾坤法师 狂暴了！！', '#ff4400')
    } else if (pct <= 0.5 && boss.bossPhase < 1) {
      boss.setBossPhase(1)
      this.showPhaseChange('⚡ 乾坤法师 发怒了！', '#ff8800')
    }
  }

  private showPhaseChange(msg: string, color: string) {
    const t = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, msg, {
      fontSize: '36px', color, fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(35).setScale(0)
    this.tweens.add({ targets: t, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.easeOut' })
    this.tweens.add({ targets: t, alpha: 0, duration: 400, delay: 1800, onComplete: () => t.destroy() })
    this.cameras.main.shake(350, 0.022)
  }

  // ─────────────────────────────────────────────────────
  //  Enemy killed
  // ─────────────────────────────────────────────────────
  private handleEnemyKilled(enemy: Enemy) {
    this.enemyGroup.remove(enemy)

    if (enemy === this.activeBoss) {
      this.activeBoss = null
      this.hideBossBar()
      this.endGame()
    }
  }

  // ─────────────────────────────────────────────────────
  //  Game end
  // ─────────────────────────────────────────────────────
  private endGame() {
    if (this.gameEnding) return
    this.gameEnding = true

    this.cameras.main.shake(300, 0.02)

    const text = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '🎉 乾坤法师被击败！', {
      fontSize: '56px', color: '#ffd700',
      fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 5
    }).setOrigin(0.5).setDepth(35).setScale(0)
    this.tweens.add({ targets: text, scaleX: 1, scaleY: 1, duration: 400, ease: 'Back.easeOut' })

    this.showVictoryCelebration()

    this.time.delayedCall(2200, () => {
      text.destroy()
      // 进入学习场景
      this.scene.start('LearnScene', {
        players: this.players.map(p => ({
          element: p.element, lives: p.lives, maxLives: p.maxLives,
          health: p.health, maxHealth: p.maxHealth
        })),
        score: this.score
      })
    })
  }

  private showVictoryCelebration() {
    const [left, center, right] = this.players
    if (left.isAlive)  this.tweens.add({ targets: left,  x: center.x - 85, duration: 400 })
    if (right.isAlive) this.tweens.add({ targets: right, x: center.x + 85, duration: 400 })

    this.time.delayedCall(500, () => {
      const icons = ['🎉', '⭐', '🌟', '✨', '💥', '🏆']
      for (let i = 0; i < 8; i++) {
        const h = this.add.text(
          center.x + Phaser.Math.Between(-120, 120), center.y - 80,
          icons[i % icons.length], { fontSize: '32px' }
        ).setOrigin(0.5).setDepth(22)
        this.tweens.add({ targets: h, y: h.y - 100, alpha: 0, duration: 1200, delay: i * 100, onComplete: () => h.destroy() })
      }
    })
  }

  // ─────────────────────────────────────────────────────
  //  Game Over
  // ─────────────────────────────────────────────────────
  private triggerGameOver() {
    if (this.gameEnding) return
    this.gameEnding = true

    const overlay = this.add.graphics().setDepth(42)
    overlay.fillStyle(0x000000, 0)
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    this.tweens.add({ targets: overlay, fillAlpha: 0.78, duration: 900 })

    this.time.delayedCall(700, () => {
      const panel = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(43)

      const bg = this.add.graphics()
      bg.fillStyle(0x080818, 0.98)
      bg.fillRoundedRect(-270, -180, 540, 360, 22)
      bg.lineStyle(3, 0xff4444)
      bg.strokeRoundedRect(-270, -180, 540, 360, 22)
      panel.add(bg)

      panel.add(this.add.text(0, -140, '💀 全员倒下！', {
        fontSize: '44px', color: '#ff4444', fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 4
      }).setOrigin(0.5))
      panel.add(this.add.text(0, -70, `⭐ 得分：${this.score}`, { fontSize: '30px', color: '#feca57', fontFamily: 'ZCOOL KuaiLe, cursive' }).setOrigin(0.5))

      // Restart button
      const rbg = this.add.graphics()
      rbg.fillStyle(0x2244cc, 1); rbg.fillRoundedRect(-120, 20, 240, 58, 12)
      rbg.lineStyle(2, 0x88aaff); rbg.strokeRoundedRect(-120, 20, 240, 58, 12)
      const rt = this.add.text(0, 49, '🔄 再来一次！', { fontSize: '28px', color: '#ffffff', fontFamily: 'ZCOOL KuaiLe, cursive' }).setOrigin(0.5)
      const rz = this.add.zone(-120, 20, 240, 58).setOrigin(0).setInteractive({ useHandCursor: true })
      rz.on('pointerover', () => { rbg.clear(); rbg.fillStyle(0x4466ff, 1); rbg.fillRoundedRect(-120, 20, 240, 58, 12) })
      rz.on('pointerout',  () => { rbg.clear(); rbg.fillStyle(0x2244cc, 1); rbg.fillRoundedRect(-120, 20, 240, 58, 12) })
      rz.on('pointerdown', () => this.scene.start('MenuScene'))
      panel.add([rbg, rt, rz])

      const mz = this.add.zone(-80, 95, 160, 42).setOrigin(0).setInteractive({ useHandCursor: true })
      mz.on('pointerdown', () => this.scene.start('MenuScene'))
      const mt = this.add.text(0, 116, '🏠 返回选择', { fontSize: '20px', color: '#8888aa', fontFamily: 'ZCOOL KuaiLe, cursive' }).setOrigin(0.5)
      panel.add([mz, mt])

      panel.setScale(0)
      this.tweens.add({ targets: panel, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.easeOut' })
    })
  }

  private showFloatingText(x: number, y: number, msg: string, color: string, size: string) {
    const t = this.add.text(x, y, msg, {
      fontSize: size, color, fontFamily: 'ZCOOL KuaiLe, cursive', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(32)
    this.tweens.add({ targets: t, y: t.y - 60, alpha: 0, duration: 1100, onComplete: () => t.destroy() })
  }

  // ─────────────────────────────────────────────────────
  //  Update loop
  // ─────────────────────────────────────────────────────
  update(_time: number, delta: number) {
    if (this.gameEnding) return

    this.players.forEach(p => p.update(delta))

    // Resonance check
    this.resonanceTimer -= delta
    if (this.resonanceTimer <= 0) {
      this.resonanceTimer = 180
      this.updateResonance()
    }

    // Combo fire timer decay
    if (this.comboFireTimer > 0) {
      this.comboFireTimer -= delta
      if (this.comboFireTimer <= 0) this.comboFireCount = 0
    }

    // Kill streak timer
    if (this.killStreakTimer > 0) {
      this.killStreakTimer -= delta
      if (this.killStreakTimer <= 0) {
        this.killStreak = 0
        this.streakText.setText('')
      }
    }

    // Boss AI update
    if (this.activeBoss?.active && this.bossSpawned) {
      const nearestPlayer = this.getNearestPlayer(this.activeBoss.x, this.activeBoss.y)
      if (nearestPlayer) {
        this.activeBoss.bossAIUpdate(delta, nearestPlayer.x, nearestPlayer.y)
      }
      this.activeBoss.update(delta)
    }

    // Spells update
    const adult = this.players.find(p => p.playerType === 'center')
    for (let i = this.spells.length - 1; i >= 0; i--) {
      const spell = this.spells[i]
      if (!spell.active) { this.spells.splice(i, 1); continue }
      spell.update(delta)

      if (adult?.hasShield && adult.isAlive) {
        const dist = Phaser.Math.Distance.Between(spell.x, spell.y, adult.x, adult.y)
        if (dist < adult.shieldRadius) { spell.deflect(); this.spells.splice(i, 1); continue }
      }

      let spellConsumed = false
      for (const player of this.players) {
        if (!player.isAlive || player.isInvincible) continue
        const dist = Phaser.Math.Distance.Between(spell.x, spell.y, player.x, player.y)
        if (dist < 36) {
          const result = player.takeDamage(spell.damage)
          spell.deflect()
          this.spells.splice(i, 1)
          if (result === 'ko') this.checkGameOver()
          spellConsumed = true
          break
        }
      }
      if (spellConsumed) continue

      if (spell.x < -80 || spell.x > GAME_WIDTH + 80 || spell.y < -80 || spell.y > GAME_HEIGHT + 80) {
        spell.destroy(); this.spells.splice(i, 1)
      }
    }

    // Bullets update
    this.bullets = this.bullets.filter(b => {
      if (!b.active) return false
      b.update(delta)  // 更新子弹位置
      if (b.y < -90 || b.y > GAME_HEIGHT + 60) { b.destroy(); return false }
      return true
    })
  }

  private updateResonance() {
    const alive = this.players.filter(p => p.isAlive)
    const RADIUS = 195
    alive.forEach(player => {
      const nearAlly = alive.some(o => o !== player && Phaser.Math.Distance.Between(player.x, player.y, o.x, o.y) < RADIUS)
      player.setResonating(nearAlly)
    })
  }

  private getNearestPlayer(fromX: number, fromY: number): Player | null {
    let nearest: Player | null = null; let min = Infinity
    for (const p of this.players) {
      if (!p.isAlive) continue
      const d = Phaser.Math.Distance.Between(fromX, fromY, p.x, p.y)
      if (d < min) { min = d; nearest = p }
    }
    return nearest
  }

  private checkGameOver() {
    if (this.players.every(p => p.isKO)) this.triggerGameOver()
  }
}
