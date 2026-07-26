import { defineStore } from 'pinia'

export const useMouseStore = defineStore('mouse', {
  state: () => ({
    mouse: {
      x: 0,
      y: 0,
      isTrusted: true, // 是否是受信环境，默认为true
    },
  }),

  actions: {
    setMouse(x, y) {
      this.mouse.x = x
      this.mouse.y = y
    },

    setMouseTrusted(isTrusted) {
      this.mouse.isTrusted = isTrusted
    },
  },
})
