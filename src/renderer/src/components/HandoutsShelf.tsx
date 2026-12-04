import { useEffect, useState } from 'react'
import { ScrollText, Trash2, X } from 'lucide-react'
import type { SavedHandout } from '../types'
import { ModalShell } from './ModalShell'

// Everything the DM has handed out, kept so it can be reread later. The
// button only appears once there's at least one.
export function HandoutsShelf({ refreshKey }: { refreshKey: number }) {
  const [items, setItems] = useState<SavedHandout[]>([])
  const [open, setOpen] = useState(false)
  const [reading, setReading] = useState<SavedHandout | null>(null)

  useEffect(() => {
    window.api.handouts.list().then(setItems).catch(() => {})
  }, [refreshKey])

  async function remove(id: string) {
    await window.api.handouts.delete(id)
    setItems((list) => list.filter((h) => h.id !== id))
    if (reading?.id === id) setReading(null)
  }

  if (items.length === 0) return null

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-4 right-[7.75rem] z-40 w-11 h-11 flex items-center justify-center rounded-full bg-surface-raised border border-border text-slate-400 shadow-lg hover:text-amber-300 hover:border-amber-500/50 transition-colors"
        title="Handouts from the DM"
      >
        <ScrollText size={17} />
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-[10px] font-bold text-black flex items-center justify-center">
          {items.length}
        </span>
      </button>

      {open && (
        <div className="fixed bottom-[4.75rem] right-4 z-40 w-80 max-h-[32rem] bg-surface-raised border border-border shadow-2xl flex flex-col animate-popover origin-bottom-right">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Handouts</p>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-300"><X size={14} /></button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {items.map((h) => (
              <div key={h.id} className="group flex items-center gap-3 px-3 py-2 border-b border-border/50 hover:bg-white/[0.03]">
                <button onClick={() => setReading(h)} className="flex-1 flex items-center gap-3 min-w-0 text-left">
                  <span className="w-10 h-10 flex-shrink-0 bg-black/40 overflow-hidden flex items-center justify-center">
                    {h.imageDataUrl ? <img src={h.imageDataUrl} alt="" className="w-full h-full object-cover" /> : <ScrollText size={14} className="text-slate-600" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-slate-200 truncate">{h.title || 'Handout'}</span>
                    <span className="block text-[11px] text-slate-600 truncate">{h.text || new Date(h.receivedAt).toLocaleString()}</span>
                  </span>
                </button>
                <button onClick={() => remove(h.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400" title="Delete">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {reading && (
        <ModalShell onClose={() => setReading(null)} className="max-w-xl max-h-[90vh] flex flex-col">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-border flex-shrink-0">
            <ScrollText size={15} className="text-amber-400" />
            <h2 className="font-display text-base font-semibold text-white flex-1">{reading.title}</h2>
            <span className="text-[11px] text-slate-600">{new Date(reading.receivedAt).toLocaleString()}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {reading.imageDataUrl && <img src={reading.imageDataUrl} alt={reading.title} className="w-full" draggable={false} />}
            {reading.text && <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{reading.text}</p>}
          </div>
          <div className="px-5 py-3 border-t border-border flex-shrink-0 flex justify-end">
            <button className="btn-primary text-sm" onClick={() => setReading(null)}>Close</button>
          </div>
        </ModalShell>
      )}
    </>
  )
}
