import { Capacitor } from '@capacitor/core'
import { KeepAwake } from '@capacitor-community/keep-awake'

let activeKeepAwakeCount = 0

async function enableKeepAwake(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return
  }

  activeKeepAwakeCount += 1

  if (activeKeepAwakeCount === 1) {
    try {
      await KeepAwake.keepAwake()
    } catch {
      // Never block encryption/decryption if native KeepAwake is unavailable.
    }
  }
}

async function disableKeepAwake(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return
  }

  if (activeKeepAwakeCount <= 0) {
    activeKeepAwakeCount = 0
    return
  }

  activeKeepAwakeCount -= 1

  if (activeKeepAwakeCount === 0) {
    try {
      await KeepAwake.allowSleep()
    } catch {
      // Ignore native KeepAwake cleanup errors.
    }
  }
}

/**
 * Keeps the screen awake on native platforms (Android/iOS) during active
 * encryption or decryption. Returns an idempotent release function that
 * guarantees `KeepAwake.allowSleep()` is called once all active jobs finish.
 */
export async function acquireKeepAwake(): Promise<() => Promise<void>> {
  let released = false
  await enableKeepAwake()

  return async () => {
    if (released) {
      return
    }
    released = true
    await disableKeepAwake()
  }
}

/**
 * Runs an async operation while keeping the native screen awake,
 * guaranteeing `KeepAwake.allowSleep()` in `finally`.
 */
export async function withKeepAwake<T>(operation: () => Promise<T>): Promise<T> {
  const release = await acquireKeepAwake()
  try {
    return await operation()
  } finally {
    await release()
  }
}
