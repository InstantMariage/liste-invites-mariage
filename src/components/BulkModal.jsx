import { useState } from 'react'
import { X, ClipboardList, CheckCircle } from 'lucide-react'
import { CATEGORIES, DEFAULT_GUEST } from '../constants'

function parseName(raw) {
  const trimmed = raw.trim().replace(/^[-•*\d.)\s]+/, '').trim()
  if (!trimmed) return null
  const parts = trimmed.split(/\s+/)
  if (parts.length === 1) return { firstName: '', lastName: parts[0] }
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
}

export default function BulkModal({ onClose, onAdd }) {
  const [text, setText] = useState('')
  const [category, setCategory] = useState('amis_communs')
  const [rsvp, setRsvp] = useState('a_contacter')
  const [step, setStep] = useState('input') // input | done
  const [addedCount, setAddedCount] = useState(0)

  const lines = text.split('\n').filter(l => l.trim())
  const preview = lines.map(l => parseName(l)).filter(Boolean)

  const handleAdd = () => {
    if (preview.length === 0) return
    const guests = preview.map(p => ({
      ...DEFAULT_GUEST,
      diet: { ...DEFAULT_GUEST.diet },
      ...p,
      category,
      rsvp,
      id: crypto.randomUUID(),
    }))
    onAdd(guests)
    setAddedCount(guests.length)
    setStep('done')
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">📋 Ajout en masse</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {step === 'input' ? (
          <div className="p-5 space-y-4">
            <div className="bg-[#FFF5F8] border border-[#FCE4EC] rounded-lg p-3 text-sm text-[#D94F7C]">
              <p className="font-medium mb-1">Collez une liste de noms</p>
              <p className="text-xs text-[#c2185b]">
                Un nom par ligne — ex: "Jean Dupont" ou "Marie-Claire Martin"
              </p>
            </div>

            <div>
              <label className="form-label">Liste des noms</label>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                className="form-input resize-none font-mono text-sm"
                rows={10}
                placeholder={"Jean Dupont\nMarie Martin\nPierre et Sophie Durand\nLouis Bernard\nClaire Leclerc"}
                autoFocus
              />
              {text && (
                <p className="text-xs text-gray-500 mt-1">
                  {preview.length} nom{preview.length !== 1 ? 's' : ''} détecté{preview.length !== 1 ? 's' : ''}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Catégorie</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="form-select">
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Statut RSVP initial</label>
                <select value={rsvp} onChange={e => setRsvp(e.target.value)} className="form-select">
                  <option value="a_contacter">À contacter</option>
                  <option value="invitation_envoyee">Invitation envoyée</option>
                  <option value="confirme">Confirmé</option>
                  <option value="decline">Décliné</option>
                </select>
              </div>
            </div>

            {preview.length > 0 && (
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  Aperçu — {preview.length} invité{preview.length !== 1 ? 's' : ''}
                </div>
                <div className="max-h-40 overflow-y-auto divide-y divide-gray-50">
                  {preview.map((p, i) => (
                    <div key={i} className="px-3 py-2 flex items-center gap-3 text-sm">
                      <span className="w-5 h-5 bg-[#FCE4EC] text-[#F06292] rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {(p.firstName || p.lastName)[0]?.toUpperCase()}
                      </span>
                      <span className="font-medium text-gray-800">{p.firstName} {p.lastName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="btn-secondary flex-1 justify-center">
                Annuler
              </button>
              <button
                onClick={handleAdd}
                disabled={preview.length === 0}
                className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ClipboardList size={15} />
                Ajouter {preview.length > 0 ? preview.length : ''} invité{preview.length !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 text-center py-10">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Ajout réussi !</h3>
            <p className="text-gray-500 mt-1">
              {addedCount} invité{addedCount > 1 ? 's ont été ajoutés' : ' a été ajouté'} à votre liste.
            </p>
            <button onClick={onClose} className="btn-primary mx-auto mt-6">
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
