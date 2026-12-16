import { Capacitor } from '@capacitor/core'
import type { SVGProps } from 'react'

import { isNativeApp } from '../../lib/platform'

export const GOOGLE_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.criptoveu.app&pcampaignid=web_share'

export function GooglePlayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.609 1.814L13.792 12 3.61 22.186a1.97 1.97 0 0 1-.61-1.436V3.25c0-.564.236-1.073.609-1.436zm11.244 11.244l2.31 2.31-10.76 6.13 8.45-8.44zm3.433-1.958l2.587 1.474c.834.475.834 1.377 0 1.852l-2.587 1.474-2.523-2.4 2.523-2.4zM6.403 2.502l10.76 6.13-2.31 2.31-8.45-8.44z" />
    </svg>
  )
}

type GooglePlayBadgeProps = {
  variant?: 'hero' | 'footer'
  className?: string
}

export default function GooglePlayBadge({
  variant = 'hero',
  className = '',
}: GooglePlayBadgeProps) {
  if (Capacitor.isNativePlatform() || isNativeApp()) {
    return null
  }

  if (variant === 'footer') {
    return (
      <a
        href={GOOGLE_PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-100 transition hover:border-emerald-300/50 hover:bg-emerald-500/20 ${className}`}
      >
        <GooglePlayIcon className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
        <span>Disponível no Google Play</span>
      </a>
    )
  }

  return (
    <a
      href={GOOGLE_PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2.5 rounded-[20px] border border-emerald-400/35 bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-[0_14px_34px_rgba(16,185,129,0.24)] transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 active:scale-[0.98] sm:rounded-[22px] sm:px-5 sm:py-3.5 ${className}`}
    >
      <GooglePlayIcon className="h-4 w-4 shrink-0" />
      <span className="truncate">Disponível no Google Play</span>
    </a>
  )
}
