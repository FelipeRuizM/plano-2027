import { useId, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Button } from '../../components/Button'
import { Label } from '../../components/Label'
import { Section } from '../../components/Section'
import { useTwoTaps } from '../../components/useTwoTaps'
import type { ISODate } from '../../lib/dates'
import { describeState } from '../../lib/progress'
import { backupFileName, parseBackup, serializeBackup } from '../../lib/storage'
import { useStore } from '../../state/useStore'

type Notice = { tone: 'done' | 'error'; text: string } | null

/** Saves the JSON as plano-2027-backup-AAAA-MM-DD.json (CLAUDE.md §4). */
function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Backup (CLAUDE.md §4): copy the JSON, download it, or import one, pasted or from a
 * file. An import is checked whole, shows what it holds, and replaces the data only on
 * a second tap; the current data is copied aside first (D-25).
 */
export function BackupSection({ today }: { today: ISODate }) {
  const { state, replace } = useStore()
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [text, setText] = useState('')
  const [notice, setNotice] = useState<Notice>(null)
  const { armed, tap, reset } = useTwoTaps<'import'>()
  const file = useRef<HTMLInputElement>(null)
  const pasteId = useId()
  const manualId = useId()

  const parsed = text.trim() === '' ? null : parseBackup(text)

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializeBackup(state))
      setCopy('copied')
    } catch {
      // No clipboard here (as on http in the local network): the text is shown instead.
      setCopy('manual')
    }
  }

  const changeText = (next: string) => {
    setText(next)
    setNotice(null)
    reset()
  }

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0]
    event.target.value = ''
    if (!chosen) return
    try {
      changeText(await chosen.text())
    } catch {
      setNotice({ tone: 'error', text: 'Não deu para ler o arquivo.' })
    }
  }

  const importBackup = () => {
    if (!parsed?.ok || !tap('import')) return
    if (replace(parsed.state)) {
      setText('')
      setNotice({
        tone: 'done',
        text: 'Backup importado. Os dados de antes ficaram guardados neste aparelho.',
      })
    } else {
      setNotice({
        tone: 'error',
        text: 'Nada foi importado: este aparelho não está salvando.',
      })
    }
  }

  return (
    <Section title="Backup">
      <p>
        No iPhone, o app da tela de início guarda dados separado do Safari: use sempre o
        ícone e faça backup toda semana.
      </p>
      <p className="mt-2 text-sm text-ink-2">Neste aparelho: {describeState(state)}.</p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => void copyJson()}>Copiar</Button>
        <Button onClick={() => download(serializeBackup(state), backupFileName(today))}>
          Baixar arquivo
        </Button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-2">
        {copy === 'copied' && 'Copiado.'}
        {copy === 'manual' && 'Selecione o texto abaixo e copie.'}
      </p>
      {copy === 'manual' && (
        <>
          <label htmlFor={manualId} className="sr-only">
            Backup em JSON
          </label>
          <textarea
            id={manualId}
            readOnly
            rows={6}
            value={serializeBackup(state)}
            onFocus={(event) => event.target.select()}
            className="mt-1 w-full rounded-sm border border-ink-3 bg-transparent p-3 font-mono text-ink-1"
          />
        </>
      )}

      <Label as="h3" className="mt-6 block">
        Importar
      </Label>
      <label htmlFor={pasteId} className="mt-2 block text-sm text-ink-2">
        Cole o texto de um backup ou escolha o arquivo.
      </label>
      <textarea
        id={pasteId}
        rows={4}
        value={text}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => changeText(event.target.value)}
        aria-invalid={parsed !== null && !parsed.ok}
        className="mt-2 w-full rounded-sm border border-ink-3 bg-transparent p-3 font-mono text-ink-1 aria-invalid:border-accent"
      />
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => void readFile(event)}
      />
      <Button className="mt-3" onClick={() => file.current?.click()}>
        Escolher arquivo
      </Button>

      {parsed !== null && !parsed.ok && (
        <p className="mt-3 text-sm text-accent">{parsed.error}</p>
      )}
      {parsed?.ok && (
        <div className="mt-4">
          <p>
            O backup tem {describeState(parsed.state)}. Ele substitui tudo o que está
            neste aparelho.
          </p>
          <Button
            variant={armed === 'import' ? 'confirm' : 'secondary'}
            className="mt-3"
            onClick={importBackup}
          >
            {armed === 'import'
              ? 'Toque de novo para substituir'
              : 'Substituir os dados'}
          </Button>
        </div>
      )}
      <p
        aria-live="polite"
        className={`mt-3 min-h-5 text-sm ${notice?.tone === 'error' ? 'text-accent' : 'text-ink-1'}`}
      >
        {notice?.text}
      </p>
    </Section>
  )
}
