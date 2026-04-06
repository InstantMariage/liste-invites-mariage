import { FileDown, Users } from 'lucide-react'
import { DIETS, CATEGORIES } from '../constants'

function generatePDF(guests) {
  import('jspdf').then(({ default: jsPDF }) => {
    import('jspdf-autotable').then(() => {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const confirmedGuests = guests.filter(g => g.rsvp !== 'decline')

      // Header
      doc.setFillColor(240, 98, 146)
      doc.rect(0, 0, 210, 30, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(18)
      doc.setFont('helvetica', 'bold')
      doc.text('Récapitulatif Régimes Alimentaires', 14, 13)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 21)
      doc.text(`InstantMariage.fr`, 196, 21, { align: 'right' })

      doc.setTextColor(50, 50, 50)

      // Summary stats
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('Résumé', 14, 40)

      const dietCounts = Object.fromEntries(
        Object.keys(DIETS).map(k => [k, confirmedGuests.filter(g => g.diet?.[k]).length])
      )
      const totalWithDiet = confirmedGuests.filter(g => Object.values(g.diet || {}).some(Boolean)).length

      doc.autoTable({
        startY: 44,
        head: [['Régime alimentaire', 'Nombre d\'invités']],
        body: [
          ...Object.entries(DIETS).map(([key, diet]) => [diet.label, dietCounts[key]]),
          ['', ''],
          ['Total avec régime spécifique', totalWithDiet],
          ['Total invités (confirmés / en attente)', confirmedGuests.length],
        ],
        headStyles: { fillColor: [240, 98, 146], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [255, 245, 248] },
        styles: { fontSize: 10, cellPadding: 4 },
        columnStyles: { 1: { halign: 'center', fontStyle: 'bold' } },
      })

      // Detailed list
      const guestsWithDiet = confirmedGuests.filter(g => Object.values(g.diet || {}).some(Boolean))

      if (guestsWithDiet.length > 0) {
        const finalY = doc.lastAutoTable.finalY + 10
        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.text('Liste détaillée des invités avec régime', 14, finalY)

        doc.autoTable({
          startY: finalY + 4,
          head: [['Nom', 'Prénom', 'Catégorie', 'Régimes alimentaires']],
          body: guestsWithDiet
            .sort((a, b) => a.lastName?.localeCompare(b.lastName))
            .map(g => [
              g.lastName || '',
              g.firstName || '',
              CATEGORIES[g.category]?.label || g.category,
              Object.entries(DIETS)
                .filter(([key]) => g.diet?.[key])
                .map(([, d]) => d.label)
                .join(', '),
            ]),
          headStyles: { fillColor: [240, 98, 146], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [255, 245, 248] },
          styles: { fontSize: 9, cellPadding: 3 },
        })
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(180, 180, 180)
        doc.text(`Page ${i} / ${pageCount}`, 196, 288, { align: 'right' })
        doc.text('InstantMariage.fr — Document confidentiel', 14, 288)
      }

      doc.save(`regime-traiteur-${new Date().toISOString().split('T')[0]}.pdf`)
    })
  })
}

export default function DietaryTab({ guests }) {
  const confirmedGuests = guests.filter(g => g.rsvp !== 'decline')

  const dietCounts = Object.fromEntries(
    Object.keys(DIETS).map(k => [k, confirmedGuests.filter(g => g.diet?.[k]).length])
  )

  const guestsWithDiet = confirmedGuests.filter(g => Object.values(g.diet || {}).some(Boolean))
  const noRestriction = confirmedGuests.length - guestsWithDiet.length

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Object.entries(DIETS).map(([key, diet]) => (
          <div key={key} className={`card text-center py-4 ${dietCounts[key] > 0 ? '' : 'opacity-60'}`}>
            <div className="text-3xl mb-1">{diet.icon}</div>
            <div className="text-2xl font-bold text-gray-800">{dietCounts[key]}</div>
            <div className="text-xs text-gray-500 mt-1 font-medium">{diet.label}</div>
          </div>
        ))}
      </div>

      {/* Overview row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-[#FFF5F8] border-[#FCE4EC] text-center py-5">
          <p className="text-3xl font-bold text-[#F06292]">{confirmedGuests.length}</p>
          <p className="text-sm text-[#D94F7C] font-medium mt-1">Invités confirmés / en attente</p>
        </div>
        <div className="card bg-green-50 border-green-100 text-center py-5">
          <p className="text-3xl font-bold text-green-600">{noRestriction}</p>
          <p className="text-sm text-green-600 font-medium mt-1">Sans restriction alimentaire</p>
        </div>
        <div className="card bg-orange-50 border-orange-100 text-center py-5">
          <p className="text-3xl font-bold text-orange-600">{guestsWithDiet.length}</p>
          <p className="text-sm text-orange-600 font-medium mt-1">Avec régime spécifique</p>
        </div>
      </div>

      {/* PDF button */}
      <div className="card flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800">Récapitulatif traiteur</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Générez un PDF détaillé de tous les régimes alimentaires pour votre traiteur.
          </p>
        </div>
        <button
          onClick={() => generatePDF(guests)}
          className="btn-primary flex-shrink-0"
          disabled={guests.length === 0}
        >
          <FileDown size={16} />
          Générer PDF traiteur
        </button>
      </div>

      {/* Detail table */}
      {guestsWithDiet.length > 0 ? (
        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Users size={16} className="text-[#F06292]" />
            <h3 className="font-semibold text-gray-800">
              Invités avec régime particulier ({guestsWithDiet.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nom</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Prénom</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Catégorie</th>
                  {Object.entries(DIETS).map(([key, diet]) => (
                    <th key={key} className="px-3 py-3 text-center text-lg" title={diet.label}>
                      {diet.icon}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {guestsWithDiet
                  .sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''))
                  .map(guest => (
                    <tr key={guest.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3 font-semibold text-gray-800">{guest.lastName}</td>
                      <td className="px-4 py-3 text-gray-700">{guest.firstName}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORIES[guest.category]?.color || ''}`}>
                          {CATEGORIES[guest.category]?.label}
                        </span>
                      </td>
                      {Object.keys(DIETS).map(key => (
                        <td key={key} className="px-3 py-3 text-center">
                          {guest.diet?.[key] ? (
                            <span className="inline-block w-5 h-5 bg-green-100 text-green-600 rounded-full text-xs flex items-center justify-center font-bold">✓</span>
                          ) : (
                            <span className="text-gray-200">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card text-center py-10 text-gray-400">
          <div className="text-4xl mb-3">🍽️</div>
          <p className="font-medium">Aucun régime alimentaire enregistré</p>
          <p className="text-sm mt-1">Modifiez les invités pour renseigner leurs régimes.</p>
        </div>
      )}
    </div>
  )
}
