// The row of System Settings > Privacy & Security that lets Grip read keys and move windows. macOS renamed it twice,
// and since 27.3 its "Accessibility" is another row, for assistive apps only.
import { t } from './i18n.ts'

/** The macOS that runs, such as "27.2.1": a window has it from the preload. A plain node test has none. */
const version = () => globalThis.window?.studio.macos ?? globalThis.process?.getSystemVersion?.() ?? ''

/** The row's name on this Mac. */
export function accessibilityRow(): string {
  const [major, minor = 0] = version().split('.').map(Number)
  if (major < 27) return t('Accessibility')
  return major === 27 && minor < 3 ? t('Device Control and Data Access') : t('System & App Protection Override')
}
