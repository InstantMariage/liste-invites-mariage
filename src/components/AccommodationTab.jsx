import { BedDouble, Bus } from 'lucide-react'
import { CATEGORIES, RSVP_STATUSES } from '../constants'

export default function AccommodationTab({ guests }) {
  const sleepers = guests.filter(g => g.sleepOnSite)
  const shuttlers = guests.filter(g => g.needShuttle)

  const byCat = (list) =>
    Object.entries(CATEGORIES).map(([key, cat]) => ({
      key,
      cat,
      count: list.filter(g => g.category === key).length,
    })).filter(c => c.count > 0)

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Sleep */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <BedDouble size={20} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Logement sur place</h3>
              <p className="text-sm text-gray-500">Invités dormant sur le lieu de réception</p>
            </div>
          </div>
          <div className="text-center py-4 bg-indigo-50 rounded-xl mb-4">
            <p className="text-5xl font-bold text-indigo-600">{sleepers.length}</p>
            <p className="text-sm text-indigo-500 font-medium mt-1">
              chambre{sleepers.length !== 1 ? 's' : ''} nécessaire{sleepers.length !== 1 ? 's' : ''}
            </p>
          </div>
          {sleepers.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Par catégorie</p>
              {byCat(sleepers).map(({ key, cat, count }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cat.color}`}>{cat.label}</span>
                  <span className="font-bold text-gray-700">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shuttle */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Bus size={20} className="text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Navette</h3>
              <p className="text-sm text-gray-500">Invités nécessitant une navette</p>
            </div>
          </div>
          <div className="text-center py-4 bg-orange-50 rounded-xl mb-4">
            <p className="text-5xl font-bold text-orange-600">{shuttlers.length}</p>
            <p className="text-sm text-orange-500 font-medium mt-1">
              place{shuttlers.length !== 1 ? 's' : ''} navette à prévoir
            </p>
          </div>
          {shuttlers.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Par catégorie</p>
              {byCat(shuttlers).map(({ key, cat, count }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cat.color}`}>{cat.label}</span>
                  <span className="font-bold text-gray-700">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary banner */}
      {(sleepers.length > 0 || shuttlers.length > 0) && (
        <div className="bg-[#FFF5F8] border border-[#FCE4EC] rounded-xl p-4 text-center text-[#D94F7C] text-sm font-medium">
          🏨 <strong>{sleepers.length}</strong> invité{sleepers.length !== 1 ? 's dorment' : ' dort'} sur place
          {shuttlers.length > 0 && (
            <> &nbsp;·&nbsp; 🚌 <strong>{shuttlers.length}</strong> invité{shuttlers.length !== 1 ? 's ont' : ' a'} besoin d'une navette</>
          )}
        </div>
      )}

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GuestLogTable title="Dorment sur place" icon="🏨" guests={sleepers} color="indigo" emptyMsg="Aucun invité ne dort sur place." />
        <GuestLogTable title="Besoin de navette" icon="🚌" guests={shuttlers} color="orange" emptyMsg="Aucun invité ne nécessite de navette." />
      </div>
    </div>
  )
}

function GuestLogTable({ title, icon, guests, color, emptyMsg }) {
  const colorClasses = {
    indigo: { header: 'bg-indigo-50 text-indigo-700', badge: 'bg-indigo-100 text-indigo-700' },
    orange: { header: 'bg-orange-50 text-orange-700', badge: 'bg-orange-100 text-orange-700' },
  }
  const c = colorClasses[color]

  return (
    <div className="card p-0 overflow-hidden">
      <div className={`px-4 py-3 flex items-center gap-2 ${c.header}`}>
        <span>{icon}</span>
        <h4 className="font-semibold text-sm">{title} ({guests.length})</h4>
      </div>
      {guests.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">{emptyMsg}</div>
      ) : (
        <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
          {guests
            .sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''))
            .map(g => (
              <div key={g.id} className="px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50/70 transition-colors">
                <div className="w-7 h-7 bg-[#FCE4EC] text-[#F06292] rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {((g.firstName || g.lastName || '?')[0]).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">
                    {g.firstName} {g.lastName}
                  </p>
                  {g.email && <p className="text-xs text-gray-400 truncate">{g.email}</p>}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORIES[g.category]?.color || ''} flex-shrink-0`}>
                  {CATEGORIES[g.category]?.label}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${RSVP_STATUSES[g.rsvp]?.color || ''} flex-shrink-0`}>
                  {RSVP_STATUSES[g.rsvp]?.label}
                </span>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
