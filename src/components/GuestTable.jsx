import { useState, useMemo } from 'react'
import { Search, ChevronUp, ChevronDown, Pencil, Trash2, ChevronRight, Filter } from 'lucide-react'
import { CATEGORIES, RSVP_STATUSES, RSVP_ORDER, DIETS } from '../constants'

function RsvpBadge({ rsvp, onClick }) {
  const s = RSVP_STATUSES[rsvp]
  return (
    <button
      onClick={onClick}
      title="Cliquez pour changer le statut"
      className={`badge-rsvp ${s.color} hover:opacity-80 active:scale-95`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${s.dot}`} />
      {s.label}
    </button>
  )
}

function SortIcon({ col, sortConfig }) {
  if (sortConfig.key !== col) return <ChevronUp size={12} className="opacity-30" />
  return sortConfig.direction === 'asc'
    ? <ChevronUp size={12} className="text-[#F06292]" />
    : <ChevronDown size={12} className="text-[#F06292]" />
}

export default function GuestTable({ guests, onEdit, onDelete, onUpdateRsvp, onUpdateField }) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterRsvp, setFilterRsvp] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: 'lastName', direction: 'asc' })
  const [selected, setSelected] = useState(new Set())
  const [bulkRsvp, setBulkRsvp] = useState('')

  const filtered = useMemo(() => {
    let list = [...guests]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(g =>
        g.firstName?.toLowerCase().includes(q) ||
        g.lastName?.toLowerCase().includes(q) ||
        g.email?.toLowerCase().includes(q) ||
        g.phone?.includes(q)
      )
    }
    if (filterCat) list = list.filter(g => g.category === filterCat)
    if (filterRsvp) list = list.filter(g => g.rsvp === filterRsvp)
    list.sort((a, b) => {
      const av = (a[sortConfig.key] || '').toLowerCase()
      const bv = (b[sortConfig.key] || '').toLowerCase()
      return sortConfig.direction === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })
    return list
  }, [guests, search, filterCat, filterRsvp, sortConfig])

  const toggleSort = (key) => {
    setSortConfig(prev =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    )
  }

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map(g => g.id)))
    }
  }

  const applyBulkRsvp = () => {
    if (!bulkRsvp || selected.size === 0) return
    selected.forEach(id => onUpdateRsvp(id, bulkRsvp))
    setSelected(new Set())
    setBulkRsvp('')
  }

  const cycleRsvp = (id, current) => {
    const idx = RSVP_ORDER.indexOf(current)
    const next = RSVP_ORDER[(idx + 1) % RSVP_ORDER.length]
    onUpdateRsvp(id, next)
  }

  const dietIcons = (diet) => {
    if (!diet) return null
    return Object.entries(DIETS)
      .filter(([key]) => diet[key])
      .map(([key, d]) => (
        <span key={key} title={d.label} className="text-sm">{d.icon}</span>
      ))
  }

  const ThBtn = ({ col, label }) => (
    <th
      className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
      onClick={() => toggleSort(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <SortIcon col={col} sortConfig={sortConfig} />
      </span>
    </th>
  )

  return (
    <div className="space-y-4">
      {/* Filters bar */}
      <div className="card p-3">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-40">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un invité…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input pl-8 py-2"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
              className="form-select py-2 min-w-36"
            >
              <option value="">Toutes catégories</option>
              {Object.entries(CATEGORIES).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <select
              value={filterRsvp}
              onChange={e => setFilterRsvp(e.target.value)}
              className="form-select py-2 min-w-40"
            >
              <option value="">Tous statuts RSVP</option>
              {Object.entries(RSVP_STATUSES).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
          <span className="text-sm text-gray-500 ml-auto">
            {filtered.length} / {guests.length} invité{guests.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="bg-[#FFF5F8] border border-[#F06292]/30 rounded-xl p-3 flex flex-wrap gap-3 items-center">
          <span className="text-sm font-medium text-[#D94F7C]">
            {selected.size} invité{selected.size > 1 ? 's' : ''} sélectionné{selected.size > 1 ? 's' : ''}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <select
              value={bulkRsvp}
              onChange={e => setBulkRsvp(e.target.value)}
              className="form-select py-1.5 text-sm"
            >
              <option value="">Changer statut RSVP…</option>
              {Object.entries(RSVP_STATUSES).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <button
              onClick={applyBulkRsvp}
              disabled={!bulkRsvp}
              className="btn-primary py-1.5 disabled:opacity-50"
            >
              Appliquer
            </button>
            <button
              onClick={() => setSelected(new Set())}
              className="btn-secondary py-1.5"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Search size={32} className="mx-auto mb-3 opacity-40" />
            <p className="font-medium">Aucun invité trouvé</p>
            <p className="text-sm mt-1">Modifiez vos filtres ou ajoutez des invités</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-3 py-3 w-8">
                    <input
                      type="checkbox"
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-[#F06292] focus:ring-[#F06292]"
                    />
                  </th>
                  <ThBtn col="lastName" label="Nom" />
                  <ThBtn col="firstName" label="Prénom" />
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Catégorie</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">RSVP</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Régimes</th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Dort</th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Navette</th>
                  <ThBtn col="email" label="Email" />
                  <th className="px-3 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(guest => (
                  <tr
                    key={guest.id}
                    className={`hover:bg-gray-50/70 transition-colors ${selected.has(guest.id) ? 'bg-[#FFF5F8]' : ''}`}
                  >
                    <td className="px-3 py-3 w-8">
                      <input
                        type="checkbox"
                        checked={selected.has(guest.id)}
                        onChange={() => toggleSelect(guest.id)}
                        className="rounded border-gray-300 text-[#F06292] focus:ring-[#F06292]"
                      />
                    </td>
                    <td className="px-3 py-3 font-semibold text-gray-800 whitespace-nowrap">
                      {guest.lastName || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                      {guest.firstName || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      {guest.category && CATEGORIES[guest.category] ? (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORIES[guest.category].color}`}>
                          {CATEGORIES[guest.category].label}
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      <RsvpBadge
                        rsvp={guest.rsvp}
                        onClick={() => cycleRsvp(guest.id, guest.rsvp)}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-0.5 flex-wrap">
                        {dietIcons(guest.diet)}
                        {!Object.values(guest.diet || {}).some(Boolean) && (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => onUpdateField(guest.id, 'sleepOnSite', !guest.sleepOnSite)}
                        className={`w-8 h-5 rounded-full transition-colors duration-200 relative ${guest.sleepOnSite ? 'bg-indigo-500' : 'bg-gray-200'}`}
                        title={guest.sleepOnSite ? 'Dort sur place' : 'Ne dort pas sur place'}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${guest.sleepOnSite ? 'translate-x-3' : 'translate-x-0.5'}`} />
                      </button>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => onUpdateField(guest.id, 'needShuttle', !guest.needShuttle)}
                        className={`w-8 h-5 rounded-full transition-colors duration-200 relative ${guest.needShuttle ? 'bg-orange-500' : 'bg-gray-200'}`}
                        title={guest.needShuttle ? 'Besoin navette' : 'Pas besoin de navette'}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${guest.needShuttle ? 'translate-x-3' : 'translate-x-0.5'}`} />
                      </button>
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-500 max-w-40 truncate">
                      {guest.email || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(guest)}
                          className="p-1.5 text-gray-400 hover:text-[#F06292] hover:bg-[#FCE4EC] rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Supprimer ${guest.firstName} ${guest.lastName} ?`)) {
                              onDelete(guest.id)
                            }
                          }}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
