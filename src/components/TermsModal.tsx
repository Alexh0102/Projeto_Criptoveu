import { Capacitor } from '@capacitor/core'
import { Compass, ShieldCheck, Smartphone, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'

import {
  hasCompletedTutorial,
  markTutorialCompleted,
  useTutorial,
} from '../context/tutorial'
import { isNativeApp } from '../lib/platform'
import { GOOGLE_PLAY_STORE_URL, GooglePlayIcon } from './ui/GooglePlayBadge'

const TERMS_STORAGE_KEY = 'criptoveu_accepted_terms'
const ANDROID_LAUNCH_SEEN_KEY = 'criptoveu_android_launch_seen'

const TERMS_ITEMS = [
  'Privacidade Total: Seus arquivos e senhas nunca saem do seu navegador. Não possuímos servidores ou bancos de dados.',
  'Responsabilidade do Usuário: Você é o único responsável legal pelo conteúdo processado e pela guarda de sua senha.',
  'Sem Recuperação: Por ser um sistema Zero-Knowledge, a perda da senha resultará na perda irreversível dos dados.',
  'Conformidade Legal: Você se compromete a utilizar esta ferramenta apenas para fins lícitos.',
]

function hasSeenAndroidLaunch(): boolean {
  if (typeof window === 'undefined') {
    return true
  }

  try {
    return window.localStorage.getItem(ANDROID_LAUNCH_SEEN_KEY) === 'true'
  } catch {
    return false
  }
}

function markAndroidLaunchSeen() {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(ANDROID_LAUNCH_SEEN_KEY, 'true')
  } catch {
    // Se o navegador bloquear localStorage, o fechamento ainda vale na sessão atual.
  }
}

export default function TermsModal() {
  const { t } = useTranslation()
  const { startTutorial } = useTutorial()
  const location = useLocation()
  const isNativePlatform = Capacitor.isNativePlatform() || isNativeApp()
  const [shouldShow, setShouldShow] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }

    try {
      return window.localStorage.getItem(TERMS_STORAGE_KEY) !== 'true'
    } catch {
      return true
    }
  })
  const [showAndroidLaunch, setShowAndroidLaunch] = useState(() => {
    if (typeof window === 'undefined' || isNativePlatform) {
      return false
    }

    try {
      const termsAccepted = window.localStorage.getItem(TERMS_STORAGE_KEY) === 'true'
      return termsAccepted && !hasSeenAndroidLaunch()
    } catch {
      return false
    }
  })
  const [showTutorialOffer, setShowTutorialOffer] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }

    try {
      const termsAccepted = window.localStorage.getItem(TERMS_STORAGE_KEY) === 'true'
      if (!termsAccepted) {
        return false
      }
      if (!isNativePlatform && !hasSeenAndroidLaunch()) {
        return false
      }
      return !hasCompletedTutorial()
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!showAndroidLaunch && !showTutorialOffer) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }
      if (showAndroidLaunch) {
        markAndroidLaunchSeen()
        setShowAndroidLaunch(false)
        if (!hasCompletedTutorial()) {
          setShowTutorialOffer(true)
        }
      } else if (showTutorialOffer) {
        markTutorialCompleted()
        setShowTutorialOffer(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showAndroidLaunch, showTutorialOffer])

  function acceptTerms() {
    try {
      window.localStorage.setItem(TERMS_STORAGE_KEY, 'true')
    } catch {
      // Se o navegador bloquear localStorage, o aceite ainda fecha o modal na sessão atual.
    }

    setShouldShow(false)

    if (!isNativePlatform && !hasSeenAndroidLaunch()) {
      setShowAndroidLaunch(true)
      return
    }

    if (!hasCompletedTutorial()) {
      setShowTutorialOffer(true)
    }
  }

  function dismissAndroidLaunch() {
    markAndroidLaunchSeen()
    setShowAndroidLaunch(false)

    if (!hasCompletedTutorial()) {
      setShowTutorialOffer(true)
    }
  }

  function handleSkipTutorial() {
    markTutorialCompleted()
    setShowTutorialOffer(false)
  }

  function handleStartTutorial() {
    markTutorialCompleted()
    setShowTutorialOffer(false)
    startTutorial()
  }

  if (location.pathname === '/termos' || location.pathname === '/termos-de-uso') {
    return null
  }

  if (shouldShow) {
    return (
      <div
        className="fixed inset-0 z-[9999] flex h-[100dvh] items-center justify-center bg-black/90 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-[calc(env(safe-area-inset-top)+1rem)] backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
      >
        <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#121212] shadow-2xl shadow-emerald-900/20">
          {/* Cabeçalho fixo */}
          <div className="flex shrink-0 items-start gap-3 px-6 pt-6">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-200">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/80">
                CriptoVéu
              </p>
              <h2 id="terms-modal-title" className="mt-2 text-xl font-bold text-white sm:text-2xl">
                Termos de Uso e Responsabilidade
              </h2>
            </div>
          </div>

          {/* Conteúdo rolável: apenas o texto rola, o botão permanece visível */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 px-6">
            <p className="text-sm leading-7 text-zinc-300">
              Ao utilizar o CriptoVéu, você declara estar ciente de que esta é uma ferramenta de processamento estritamente local.
            </p>

            <ul className="mt-5 space-y-3 text-sm leading-6 text-zinc-300">
              {TERMS_ITEMS.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Rodapé fixo com respeito à safe-area da barra de navegação do Android */}
          <div className="shrink-0 border-t border-white/5 px-6 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4">
            <button
              type="button"
              onClick={acceptTerms}
              className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white transition-all hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-[#121212]"
            >
              Li e aceito os termos
            </button>

            <Link
              to="/termos"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center text-sm font-medium text-zinc-400 transition hover:text-emerald-200 hover:underline"
            >
              Ler mais sobre os termos
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!isNativePlatform && showAndroidLaunch) {
    return (
      <div
        className="fixed inset-0 z-[9999] flex h-[100dvh] items-center justify-center bg-black/85 px-4 py-6 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="android-launch-modal-title"
      >
        <button
          type="button"
          className="absolute inset-0 cursor-default"
          aria-label="Fechar anúncio do aplicativo Android"
          onClick={dismissAndroidLaunch}
        />

        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#121212] p-6 shadow-2xl shadow-emerald-950/50">
          <button
            type="button"
            onClick={dismissAndroidLaunch}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" />
            Novidade oficial
          </div>

          <div className="mt-4 flex items-start gap-3.5">
            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/12 p-3 text-emerald-300">
              <Smartphone className="h-6 w-6" />
            </div>

            <div className="min-w-0 pr-6">
              <h2
                id="android-launch-modal-title"
                className="text-xl font-bold leading-snug text-white"
              >
                CriptoVéu agora disponível no Android!
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Baixe o aplicativo oficial na Google Play e proteja seus arquivos, fotos, vídeos e notas com criptografia Zero-Knowledge 100% offline direto no seu celular.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={GOOGLE_PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={dismissAndroidLaunch}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_14px_34px_rgba(16,185,129,0.28)] transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-[#121212]"
            >
              <GooglePlayIcon className="h-4 w-4 shrink-0" />
              Baixar na Google Play
            </a>

            <button
              type="button"
              onClick={dismissAndroidLaunch}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              Continuar no navegador
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (showTutorialOffer) {
    return (
      <div
        className="fixed inset-0 z-[9999] flex h-[100dvh] items-center justify-center bg-black/85 px-4 py-6 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-offer-modal-title"
      >
        <button
          type="button"
          className="absolute inset-0 cursor-default"
          aria-label={t('tutorial.offer.skip')}
          onClick={handleSkipTutorial}
        />

        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#121212] p-6 shadow-2xl shadow-cyan-950/50">
          <button
            type="button"
            onClick={handleSkipTutorial}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            aria-label={t('common.close')}
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            {t('tutorial.offer.badge')}
          </div>

          <div className="mt-4 flex items-start gap-3.5">
            <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/12 p-3 text-cyan-300">
              <Compass className="h-6 w-6" />
            </div>

            <div className="min-w-0 pr-6">
              <h2
                id="tutorial-offer-modal-title"
                className="text-xl font-bold leading-snug text-white"
              >
                {t('tutorial.offer.title')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                {t('tutorial.offer.description')}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleStartTutorial}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_14px_34px_rgba(16,185,129,0.28)] transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-[#121212]"
            >
              {t('tutorial.offer.start')}
            </button>

            <button
              type="button"
              onClick={handleSkipTutorial}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              {t('tutorial.offer.skip')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
