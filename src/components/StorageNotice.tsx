import { useStore } from '../state/useStore'
import { Label } from './Label'

/**
 * Says when this device isn't saving (CLAUDE.md §4), and when stored data couldn't be
 * read whole. That data is never thrown away (D-25).
 */
export function StorageNotice() {
  const { saving, loadStatus } = useStore()
  const damaged = loadStatus === 'repaired' || loadStatus === 'unreadable'
  if (saving && !damaged) return null

  return (
    <div role="status" className="mb-4 space-y-2 border-b border-rule pb-4 text-sm">
      {!saving && (
        <p>
          <Label tone="accent" className="block">
            Não está salvando neste aparelho
          </Label>
          <span className="mt-1 block text-ink-1">
            O que você registrar agora some quando o app fechar.
          </span>
        </p>
      )}
      {damaged && (
        <p className="text-ink-1">
          {loadStatus === 'repaired'
            ? 'Alguns registros salvos estavam com defeito e ficaram de fora.'
            : 'Os registros salvos não puderam ser lidos.'}{' '}
          O texto original continua guardado neste aparelho.
        </p>
      )}
    </div>
  )
}
