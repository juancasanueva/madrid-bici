import { defineConfig, mergeConfig } from 'vitest/config'
import base from './vite.config.ts'

// Many tests build a whole city or walk a crowd through it for a minute and a half. On a computer that is
// busy with something else that takes longer than the usual five seconds, and says nothing about the game.
export default mergeConfig(base, defineConfig({ test: { testTimeout: 20000 } }))
