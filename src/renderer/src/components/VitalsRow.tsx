import { useState, useEffect } from 'react'
import { Dices } from 'lucide-react'
import type { Character } from '../types'
import { useRolls } from '../contexts/RollContext'
import { abilityMod } from '../lib/dnd'

function VitalTile({
  label, value, onCommit, prefix, suffix, onRoll, rollTitle
}: {
  label: string
  value: number | null
  onCommit: (v: number | null) => void
  prefix?: string
  suffix?: string
  onRoll?: () => void
  rollTitle?: string
}) {
  const [text, setText] = useState(value != null ? String(value) : '')
  useEffect(() => setText(value != null ? String(value) : ''), [value])

  function commit() {
    const val = parseInt(text)
    onCommit(isNaN(val) ? null : val)
  }

  return (
    <div className="flex flex-col items-center gap-1 bg-surface-overlay border border-border rounded-lg py-2.5">
      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-medium">{label}</span>
      <div className="flex items-center gap-0.5 text-lg font-display font-semibold text-slate-100">
        {prefix && <span className="text-slate-500 text-sm">{prefix}</span>}
        <input
          className="w-10 text-center bg-transparent focus:outline-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        {suffix && <span className="text-slate-500 text-xs">{suffix}</span>}
        {onRoll && (
          <button
            onClick={onRoll}
            title={rollTitle ?? 'Roll d20 + DEX'}
            className="text-slate-600 hover:text-amber-300 transition-colors"
          >
            <Dices size={13} />
          </button>
        )}
      </div>
    </div>
  )
}

interface Props {
  character: Character
  onChange: (changes: Partial<Pick<Character, 'ac' | 'proficiency_bonus' | 'speed' | 'initiative'>>) => void
}

export function VitalsRow({ character, onChange }: Props) {
  const rolls = useRolls()
  const initiativeMod = abilityMod(character.dex_score) + character.initiative_bonus

  // Rolled here or typed in from real dice, either way the DM's tracker gets it
  // (when connected).
  function rollInitiative() {
    const entry = rolls.rollCheck('Initiative', initiativeMod, { report: { kind: 'initiative' } })
    onChange({ initiative: entry.total })
  }

  function typeInitiative(v: number | null) {
    if (v === character.initiative) return
    onChange({ initiative: v })
    if (v != null) {
      window.api.sync.sendRollResult({ label: 'Initiative', total: v, natural: 0, modifier: initiativeMod, kind: 'initiative' }).catch(() => {})
    }
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      <VitalTile label="Armor Class" value={character.ac} onCommit={(v) => onChange({ ac: v })} />
      <VitalTile label="Proficiency" value={character.proficiency_bonus} onCommit={(v) => onChange({ proficiency_bonus: v })} prefix="+" />
      <VitalTile label="Speed" value={character.speed} onCommit={(v) => onChange({ speed: v })} suffix="ft" />
      <VitalTile
        label="Initiative"
        value={character.initiative}
        onCommit={typeInitiative}
        onRoll={rollInitiative}
        rollTitle={`Roll d20 + DEX${character.initiative_bonus ? ` ${character.initiative_bonus >= 0 ? '+' : ''}${character.initiative_bonus} bonus` : ''}`}
      />
    </div>
  )
}
