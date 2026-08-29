const getEnvVar = (key: string, fallback: string = ''): string => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key]
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key] || fallback
  }
  return fallback
}

export const CONTACT_CONFIG = {
  WHATSAPP_NUMBER: getEnvVar('NEXT_PUBLIC_WHATSAPP_NUMBER', getEnvVar('VITE_WHATSAPP_NUMBER', '')),
  CONTACT_EMAIL: getEnvVar('NEXT_PUBLIC_CONTACT_EMAIL', getEnvVar('VITE_CONTACT_EMAIL', 'hello@barincairo.com')),
  DEFAULT_WA_MESSAGE: 'Hey! I am on barincairo.com and would love to organize a curated bar crawl!',
}

