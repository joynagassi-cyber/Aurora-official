import messages from '../registry/i18n.json'
import type { Lang, Localized } from '../types'

export type MessageKey = keyof typeof messages.fr

export function translate(lang: Lang, key: MessageKey): string {
  return messages[lang][key]
}

export function localize(value: Localized, lang: Lang): string {
  return value[lang]
}
