import { Users, Heart, UserCheck, UserX, Clock, Send } from 'lucide-react'
import { CATEGORIES, RSVP_STATUSES, DIETS } from '../constants'

export default function Dashboard({ guests }) {
  const total = guests.length

  // RSVP counts
  const rsvpCounts = {
    confirme: guests.filter(g => g.rsvp === 'confirme').length,
    a_contacter: guests.filter(g => g.rsvp === 'a_contacter').length,
    invitation_envoyee: guests.filter(g => g.rsvp === 'invitation_envoyee').length,
    decline: guests.filter(g => g.rsvp === 'decline').length,
  }

  // Category counts
  const catCounts = Object.fromEntries(
    Object.keys(CATEGORIES).map(k => [k, guests.filter(g => g.category === k).length])
  )

  const adultesMarie = catCounts.famille_marie || 0
  const adultesMariee = catCounts.famille_mariee || 0
  const amisCommuns = catCounts.amis_communs || 0
  const collegues = catCounts.collegues || 0
  const enfants = catCounts.enfants || 0
  const totalAdultes = total - enfants

  // Dietary counts
  const dietCounts = Object.fromEntries(
    Object.keys(DIETS).map(k => [k, guests.filter(g => g.diet?.[k]).length])
  )

  // Logistics
  const sleepCount = guests.filter(g => g.sleepOnSite).length
  const shuttleCount = guests.filter(g => g.needShuttle).length

  const confirmRate = total > 0 ? Math.round((rsvpCounts.confirme / total) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Hero stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FCE4EC] rounded-xl flex items-center justify-center flex-shrink-0">
            <Users size={22} className="text-[#F06292]" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">{total}</p>
            <p className="text-sm text-gray-500">Total invités</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <UserCheck size={22} className="text-green-600" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">{rsvpCounts.confirme}</p>
            <p className="text-sm text-gray-500">Confirmés</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock size={22} className="text-blue-600" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">
              {rsvpCounts.a_contacter + rsvpCounts.invitation_envoyee}
            </p>
            <p className="text-sm text-gray-500">En attente</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <UserX size={22} className="text-red-500" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">{rsvpCounts.decline}</p>
            <p className="text-sm text-gray-500">Déclinés</p>
          </div>
        </div>
      </div>

      {/* RSVP Progress */}
      {total > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Heart size={16} className="text-[#F06292]" />
            Tableau de bord RSVP
          </h3>
          <div className="mb-3">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="text-gray-600">Taux de confirmation</span>
              <span className="font-bold text-[#F06292]">{confirmRate}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex gap-0.5">
              {rsvpCounts.confirme > 0 && (
                <div
                  className="bg-green-500 h-full rounded-l-full transition-all"
                  style={{ width: `${(rsvpCounts.confirme / total) * 100}%` }}
                />
              )}
              {rsvpCounts.invitation_envoyee > 0 && (
                <div
                  className="bg-blue-400 h-full transition-all"
                  style={{ width: `${(rsvpCounts.invitation_envoyee / total) * 100}%` }}
                />
              )}
              {rsvpCounts.a_contacter > 0 && (
                <div
                  className="bg-gray-300 h-full transition-all"
                  style={{ width: `${(rsvpCounts.a_contacter / total) * 100}%` }}
                />
              )}
              {rsvpCounts.decline > 0 && (
                <div
                  className="bg-red-400 h-full rounded-r-full transition-all"
                  style={{ width: `${(rsvpCounts.decline / total) * 100}%` }}
                />
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {Object.entries(RSVP_STATUSES).map(([key, s]) => (
              <div key={key} className={`rounded-lg p-3 ${s.color} border ${s.border}`}>
                <p className="text-2xl font-bold">
                  {key === 'a_contacter' ? rsvpCounts.a_contacter :
                   key === 'invitation_envoyee' ? rsvpCounts.invitation_envoyee :
                   key === 'confirme' ? rsvpCounts.confirme : rsvpCounts.decline}
                </p>
                <p className="text-xs font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          {total > 0 && (
            <p className="mt-3 text-sm text-gray-500 bg-gray-50 rounded-lg p-3 text-center">
              <span className="font-semibold text-gray-700">{rsvpCounts.confirme}</span> confirmés /{' '}
              <span className="font-semibold text-gray-700">
                {rsvpCounts.a_contacter + rsvpCounts.invitation_envoyee}
              </span>{' '}
              en attente /{' '}
              <span className="font-semibold text-gray-700">{rsvpCounts.decline}</span> déclinés
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category breakdown */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={16} className="text-[#F06292]" />
            Répartition par catégorie
          </h3>
          <div className="space-y-3">
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const count = catCounts[key] || 0
              const pct = total > 0 ? (count / total) * 100 : 0
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.color}`}>
                      {cat.label}
                    </span>
                    <span className="text-sm font-bold text-gray-700">{count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F06292] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          {total > 0 && (
            <div className="mt-4 bg-[#FFF5F8] border border-[#FCE4EC] rounded-lg p-3 text-sm text-gray-700">
              <span className="font-semibold text-[#D94F7C]">{adultesMarie}</span> adultes côté Marié,{' '}
              <span className="font-semibold text-[#D94F7C]">{adultesMariee}</span> côté Mariée,{' '}
              <span className="font-semibold text-[#D94F7C]">{amisCommuns + collegues}</span> amis/collègues,{' '}
              <span className="font-semibold text-[#D94F7C]">{enfants}</span> enfants{' '}
              ={' '}
              <span className="font-bold text-[#F06292] text-base">{total}</span> invités
            </div>
          )}
        </div>

        {/* Diet + Logistics summary */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              🍽️ Régimes alimentaires
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(DIETS).map(([key, diet]) => (
                <div key={key} className={`flex items-center gap-2 rounded-lg p-2 ${dietCounts[key] > 0 ? diet.color : 'bg-gray-50 text-gray-400'}`}>
                  <span className="text-base">{diet.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{diet.label}</p>
                    <p className="text-lg font-bold leading-tight">{dietCounts[key]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              🏨 Logement & Transport
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-indigo-50 text-indigo-700 rounded-lg p-3 text-center">
                <p className="text-3xl font-bold">{sleepCount}</p>
                <p className="text-xs font-medium mt-1">Dorment sur place</p>
              </div>
              <div className="bg-orange-50 text-orange-700 rounded-lg p-3 text-center">
                <p className="text-3xl font-bold">{shuttleCount}</p>
                <p className="text-xs font-medium mt-1">Besoin navette</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {total === 0 && (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">💍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Commencez votre liste d'invités</h3>
          <p className="text-gray-500 text-sm">
            Ajoutez vos invités manuellement, importez un CSV ou collez une liste de noms.
          </p>
        </div>
      )}
    </div>
  )
}
