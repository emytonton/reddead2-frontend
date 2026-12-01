import { useContext } from 'react'

import { LanguageContext } from './context'
import { messages } from './messages'

export function useI18n() {
  const language = useContext(LanguageContext)
  return { language, t: messages[language] }
}
