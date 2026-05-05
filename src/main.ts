import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT } from './config'
import { BootScene } from './scenes/BootScene'
import { MenuScene } from './scenes/MenuScene'
import { GameScene } from './scenes/GameScene'
import { LearnScene } from './scenes/LearnScene'
import { ResultScene } from './scenes/ResultScene'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#0f0f23',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [BootScene, MenuScene, GameScene, LearnScene, ResultScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    zoom: 1,
    resolution: 1  // 固定分辨率，避免高清屏问题
  },
  render: {
    pixelArt: false,
    antialias: true,
    antialiasGL: true,
    roundPixels: false,
    batchSize: 4096
  },
  audio: {
    disableWebAudio: false
  }
}

window.addEventListener('load', () => {
  new Phaser.Game(config)
})
