/* eslint-disable react-refresh/only-export-components */
import { Capacitor } from '@capacitor/core'
import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'
import '../styles/driver-theme.css'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'

import { isNativeApp } from '../lib/platform'

export const TUTORIAL_COMPLETED_KEY = 'criptoveu_tutorial_completed'

export function hasCompletedTutorial(): boolean {
  if (typeof window === 'undefined') {
    return true
  }

  try {
    return window.localStorage.getItem(TUTORIAL_COMPLETED_KEY) === 'true'
  } catch {
    return false
  }
}

export function markTutorialCompleted(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(TUTORIAL_COMPLETED_KEY, 'true')
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

type TutorialContextValue = {
  startTutorial: () => void
}

const TutorialContext = createContext<TutorialContextValue>({
  startTutorial: () => {},
})

function waitForElement(selector: string, maxFrames = 30): Promise<Element | null> {
  return new Promise((resolve) => {
    let frames = 0

    function check() {
      const el = document.querySelector(selector)
      if (el) {
        resolve(el)
        return
      }
      frames += 1
      if (frames >= maxFrames) {
        resolve(null)
        return
      }
      window.requestAnimationFrame(check)
    }

    check()
  })
}

export function TutorialProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const activeDriverRef = useRef<ReturnType<typeof driver> | null>(null)
  const pendingLaunchRef = useRef(false)

  const launchDriverTour = useCallback(async () => {
    const nativePlatform = Capacitor.isNativePlatform() || isNativeApp()
    if (!nativePlatform) {
      return
    }

    const firstTarget = await waitForElement('[data-tour="files-cta"]')
    if (!firstTarget) {
      return
    }

    activeDriverRef.current?.destroy()

    const steps: DriveStep[] = [
      {
        element: '[data-tour="files-cta"]',
        popover: {
          title: t('tutorial.steps.localEncryption.title'),
          description: t(
            nativePlatform
              ? 'tutorial.steps.localEncryption.descriptionNative'
              : 'tutorial.steps.localEncryption.descriptionWeb',
          ),
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="zero-knowledge-note"]',
        popover: {
          title: t('tutorial.steps.passwordRule.title'),
          description: t('tutorial.steps.passwordRule.description'),
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="tools-nav"]',
        popover: {
          title: t('tutorial.steps.toolsNav.title'),
          description: t('tutorial.steps.toolsNav.description'),
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="header-controls"]',
        popover: {
          title: t('tutorial.steps.activeProcessing.title'),
          description: t(
            nativePlatform
              ? 'tutorial.steps.activeProcessing.descriptionNative'
              : 'tutorial.steps.activeProcessing.descriptionWeb',
          ),
          side: 'bottom',
          align: 'end',
        },
      },
    ]

    const driverInstance = driver({
      showProgress: true,
      animate: true,
      smoothScroll: true,
      allowClose: true,
      overlayColor: '#03070d',
      overlayOpacity: 0.78,
      stagePadding: 8,
      stageRadius: 18,
      popoverClass: 'criptoveu-tour-popover',
      progressText: '{{current}} / {{total}}',
      nextBtnText: t('tutorial.controls.next'),
      prevBtnText: t('tutorial.controls.prev'),
      doneBtnText: t('tutorial.controls.done'),
      steps,
      onDestroyed: () => {
        markTutorialCompleted()
        if (activeDriverRef.current === driverInstance) {
          activeDriverRef.current = null
        }
      },
    })

    activeDriverRef.current = driverInstance
    driverInstance.drive()
  }, [t])

  useEffect(() => {
    if (pendingLaunchRef.current && location.pathname === '/') {
      pendingLaunchRef.current = false
      void launchDriverTour()
    }
  }, [location.pathname, launchDriverTour])

  useEffect(() => {
    return () => {
      activeDriverRef.current?.destroy()
      activeDriverRef.current = null
    }
  }, [])

  const startTutorial = useCallback(() => {
    const nativePlatform = Capacitor.isNativePlatform() || isNativeApp()
    if (!nativePlatform) {
      return
    }
    markTutorialCompleted()
    if (location.pathname !== '/') {
      pendingLaunchRef.current = true
      navigate('/')
      return
    }
    void launchDriverTour()
  }, [location.pathname, navigate, launchDriverTour])

  return (
    <TutorialContext.Provider value={{ startTutorial }}>
      {children}
    </TutorialContext.Provider>
  )
}

export function useTutorial() {
  return useContext(TutorialContext)
}
