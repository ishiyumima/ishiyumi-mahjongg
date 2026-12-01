import { describe, expect, it } from 'vitest'
import { migrate } from './settings.svelte'

describe('migrate old sound settings', () => {
  it('turns the switches and the common volume into two volumes', () => {
    expect(migrate({ sound: true, music: true, volume: 0.5 })).toEqual({ soundVolume: 1, musicVolume: 0.5 })
    expect(migrate({ sound: false, music: false, volume: 0.5 })).toEqual({ soundVolume: 0, musicVolume: 0 })
  })
  it('leaves new settings alone', () => {
    expect(migrate({ soundVolume: 0.4, musicVolume: 0.2 })).toEqual({ soundVolume: 0.4, musicVolume: 0.2 })
  })
})
