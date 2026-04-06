import { useState, useRef } from 'react'
import { X, Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react'
import Papa from 'papaparse'
import { CATEGORIES, DEFAULT_GUEST } from '../constants'

const HEADER_MAP = {
  prenom: 'firstName', prénom: 'firstName', firstname: 'firstName', first_name: 'firstName', 'first name': 'firstName',
  nom: 'lastName', lastname: 'lastName', last_name: 'lastName', 'last name': 'lastName', name: 'lastName',
  email: 'email', mail: 'email', courriel: 'email',
  telephone: 'phone', téléphone: 'phone', phone: 'phone', tel: 'phone', mobile: 'phone',
  categorie: 'category', catégorie: 'category', category: 'category', groupe: 'category',
}

const CAT_MAP = {
  'famille marié': 'famille_marie', 'famille marie': 'famille_marie', famille_marie: 'famille_marie',
  'famille mariée': 'famille_mariee', 'famille mariee': 'famille_mariee', famille_mariee: 'famille_mariee',
  'amis communs': 'amis_communs', amis_communs: 'amis_communs', amis: 'amis_communs',
  collègues: 'collegues', collegues: 'collegues', 'collègue': 'collegues', collegue: 'collegues',
  enfants: 'enfants', enfant: 'enfants',
}

function normalizeCategory(raw) {
  if (!raw) return 'amis_communs'
  const key = raw.toLowerCase().trim().replace(/\s+/g, ' ')
  return CAT_MAP[key] || 'amis_communs'
}

export default function ImportModal({ onClose, onImport }) {
  const [step, setStep] = useState('upload') // upload | preview | done
  const [parsed, setParsed] = useState([])
  const [errors, setErrors] = useState([])
  const [defaultCat, setDefaultCat] = useState('amis_communs')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()

  const parseFile = (file) => {
    const ext = file.name.split('.').pop().toLowerCase()

    if (ext === 'xlsx' || ext === 'xls') {
      import('xlsx').then(XLSX => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const wb = XLSX.read(e.target.result, { type: 'array' })
          const ws = wb.Sheets[wb.SheetNames[0]]
          const data = XLSX.utils.sheet_to_json(ws, { header: 1 })
          processCsvData(data)
        }
        reader.readAsArrayBuffer(file)
      })
      return
    }

    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (result) => processCsvData(result.data),
    })
  }

  const processCsvData = (rows) => {
    if (rows.length < 2) {
      setErrors(['Le fichier est vide ou ne contient pas de données.'])
      return
    }

    const headers = rows[0].map(h => String(h).toLowerCase().trim())
    const fieldMap = {}
    headers.forEach((h, i) => {
      const mapped = HEADER_MAP[h]
      if (mapped) fieldMap[i] = mapped
    })

    const guests = []
    const errs = []

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i]
      if (!row || row.every(cell => !String(cell).trim())) continue

      const guest = { ...DEFAULT_GUEST, diet: { ...DEFAULT_GUEST.diet } }
      let hasName = false

      Object.entries(fieldMap).forEach(([colIdx, field]) => {
        const val = String(row[colIdx] || '').trim()
        if (field === 'category') {
          guest.category = normalizeCategory(val) || defaultCat
        } else if (val) {
          guest[field] = val
          if (field === 'firstName' || field === 'lastName') hasName = true
        }
      })

      if (!guest.category) guest.category = defaultCat

      if (!hasName) {
        // Try to extract name from first non-empty cell if no header match
        const firstVal = row.find(c => String(c).trim())
        if (firstVal) {
          const parts = String(firstVal).trim().split(/\s+/)
          guest.firstName = parts[0] || ''
          guest.lastName = parts.slice(1).join(' ') || parts[0]
          hasName = true
        }
      }

      if (hasName) {
        guest.id = crypto.randomUUID()
        guests.push(guest)
      } else {
        errs.push(`Ligne ${i + 1}: impossible de lire le nom`)
      }
    }

    setParsed(guests)
    setErrors(errs)
    setStep('preview')
  }

  const handleFile = (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setErrors(['Format non supporté. Utilisez un fichier CSV ou Excel.'])
      return
    }
    parseFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const confirmImport = () => {
    onImport(parsed)
    setStep('done')
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">📥 Importer des invités</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {step === 'upload' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-700">
                <p className="font-semibold mb-1">Format attendu (CSV ou Excel)</p>
                <p className="font-mono text-xs bg-white rounded p-2 mt-2 border border-blue-100">
                  Prénom,Nom,Email,Téléphone,Catégorie<br />
                  Jean,Dupont,jean@mail.com,0612345678,Famille Marié
                </p>
                <p className="text-xs mt-2 text-blue-600">
                  Colonnes reconnues : Prénom, Nom, Email, Téléphone, Catégorie<br />
                  Catégories : Famille Marié, Famille Mariée, Amis communs, Collègues, Enfants
                </p>
              </div>

              <div>
                <label className="form-label">Catégorie par défaut (si non spécifiée)</label>
                <select value={defaultCat} onChange={e => setDefaultCat(e.target.value)} className="form-select">
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>

              <div
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                  dragging ? 'border-[#F06292] bg-[#FFF5F8]' : 'border-gray-200 hover:border-[#F06292] hover:bg-[#FFF5F8]'
                }`}
              >
                <Upload size={32} className={`mx-auto mb-3 ${dragging ? 'text-[#F06292]' : 'text-gray-300'}`} />
                <p className="font-medium text-gray-600">Glissez votre fichier ici</p>
                <p className="text-sm text-gray-400 mt-1">ou cliquez pour parcourir</p>
                <p className="text-xs text-gray-400 mt-2">CSV, XLSX, XLS acceptés</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={e => handleFile(e.target.files[0])}
              />

              {errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  {errors.map((e, i) => (
                    <p key={i} className="text-sm text-red-600 flex items-center gap-2">
                      <AlertCircle size={14} />
                      {e}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle size={16} className="text-green-500" />
                <span className="font-medium text-gray-700">
                  {parsed.length} invité{parsed.length > 1 ? 's' : ''} détecté{parsed.length > 1 ? 's' : ''}
                </span>
                {errors.length > 0 && (
                  <span className="text-orange-600 ml-2">
                    ({errors.length} ligne{errors.length > 1 ? 's' : ''} ignorée{errors.length > 1 ? 's' : ''})
                  </span>
                )}
              </div>

              {errors.length > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 space-y-1">
                  {errors.map((e, i) => (
                    <p key={i} className="text-xs text-orange-700">{e}</p>
                  ))}
                </div>
              )}

              <div className="border border-gray-100 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs text-gray-500 font-semibold">Prénom</th>
                      <th className="px-3 py-2 text-left text-xs text-gray-500 font-semibold">Nom</th>
                      <th className="px-3 py-2 text-left text-xs text-gray-500 font-semibold">Email</th>
                      <th className="px-3 py-2 text-left text-xs text-gray-500 font-semibold">Catégorie</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {parsed.map((g, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-700">{g.firstName}</td>
                        <td className="px-3 py-2 font-medium text-gray-800">{g.lastName}</td>
                        <td className="px-3 py-2 text-gray-500 text-xs">{g.email || '—'}</td>
                        <td className="px-3 py-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORIES[g.category]?.color || 'bg-gray-100 text-gray-600'}`}>
                            {CATEGORIES[g.category]?.label || g.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setStep('upload'); setParsed([]); setErrors([]) }} className="btn-secondary flex-1 justify-center">
                  Recommencer
                </button>
                <button onClick={confirmImport} className="btn-primary flex-1 justify-center" disabled={parsed.length === 0}>
                  Importer {parsed.length} invité{parsed.length > 1 ? 's' : ''}
                </button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">Import réussi !</h3>
              <p className="text-gray-500 mt-1">
                {parsed.length} invité{parsed.length > 1 ? 's ont été ajoutés' : ' a été ajouté'} à votre liste.
              </p>
              <button onClick={onClose} className="btn-primary mx-auto mt-6">
                Fermer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
