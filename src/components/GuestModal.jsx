import { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'
import { CATEGORIES, RSVP_STATUSES, DIETS, DEFAULT_GUEST } from '../constants'

export default function GuestModal({ guest, onClose, onSave }) {
  const isEdit = !!guest?.id
  const [form, setForm] = useState(() => {
    const base = { ...DEFAULT_GUEST, ...(guest || {}) }
    return { ...base, diet: { ...DEFAULT_GUEST.diet, ...(guest?.diet || {}) } }
  })

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }))
  const setDiet = (key, value) => setForm(f => ({ ...f, diet: { ...f.diet, [key]: value } }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.firstName.trim() && !form.lastName.trim()) return
    onSave(form)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">
            {isEdit ? '✏️ Modifier l\'invité' : '✨ Ajouter un invité'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Name & Contact */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Informations personnelles
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Prénom</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={e => set('firstName', e.target.value)}
                  className="form-input"
                  placeholder="Marie"
                  autoFocus
                />
              </div>
              <div>
                <label className="form-label">Nom <span className="text-[#F06292]">*</span></label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={e => set('lastName', e.target.value)}
                  className="form-input"
                  placeholder="Dupont"
                />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  className="form-input"
                  placeholder="marie@email.com"
                />
              </div>
              <div>
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  className="form-input"
                  placeholder="06 12 34 56 78"
                />
              </div>
            </div>
          </div>

          {/* Category & RSVP */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Catégorie & RSVP
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Catégorie</label>
                <select
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                  className="form-select"
                >
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Statut RSVP</label>
                <select
                  value={form.rsvp}
                  onChange={e => set('rsvp', e.target.value)}
                  className="form-select"
                >
                  {Object.entries(RSVP_STATUSES).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Dietary requirements */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Régimes alimentaires
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(DIETS).map(([key, diet]) => (
                <label
                  key={key}
                  className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                    form.diet[key]
                      ? `${diet.color} border-current`
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.diet[key]}
                    onChange={e => setDiet(key, e.target.checked)}
                    className="rounded border-gray-300 text-[#F06292] focus:ring-[#F06292]"
                  />
                  <span className="text-base">{diet.icon}</span>
                  <span className="text-xs font-medium">{diet.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Logistics */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Logement & Transport
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${form.sleepOnSite ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                <input
                  type="checkbox"
                  checked={form.sleepOnSite}
                  onChange={e => set('sleepOnSite', e.target.checked)}
                  className="rounded border-gray-300 text-indigo-500 focus:ring-indigo-400"
                />
                <span className="text-base">🏨</span>
                <span className="text-sm font-medium">Dort sur place</span>
              </label>
              <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${form.needShuttle ? 'bg-orange-50 border-orange-300 text-orange-800' : 'bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                <input
                  type="checkbox"
                  checked={form.needShuttle}
                  onChange={e => set('needShuttle', e.target.checked)}
                  className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                />
                <span className="text-base">🚌</span>
                <span className="text-sm font-medium">Besoin navette</span>
              </label>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="form-label">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              className="form-input resize-none"
              rows={2}
              placeholder="Notes particulières sur cet invité…"
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Annuler
            </button>
            <button
              type="submit"
              disabled={!form.firstName.trim() && !form.lastName.trim()}
              className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={15} />
              {isEdit ? 'Enregistrer' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
