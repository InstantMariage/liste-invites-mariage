import { UserPlus, Upload, ClipboardList, Download } from 'lucide-react'

export default function Header({ onAdd, onImport, onBulk, guestCount }) {
  return (
    <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl">💍</span>
              <div className="leading-tight">
                <span className="text-[#F06292] font-bold text-lg tracking-tight">Instant</span>
                <span className="text-gray-700 font-bold text-lg tracking-tight">Mariage</span>
                <span className="text-[#F06292] font-bold text-lg">.fr</span>
              </div>
            </div>
            <div className="hidden sm:block h-6 w-px bg-gray-200 mx-1" />
            <span className="hidden sm:block text-sm text-gray-500 font-medium">
              Liste d'Invités
            </span>
          </div>

          {/* Guest count pill */}
          <div className="hidden md:flex items-center gap-2 bg-[#FCE4EC] rounded-full px-4 py-1.5">
            <span className="text-[#F06292] font-bold text-lg">{guestCount}</span>
            <span className="text-[#D94F7C] text-sm font-medium">
              {guestCount <= 1 ? 'invité' : 'invités'}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button onClick={onBulk} className="btn-secondary hidden sm:flex">
              <ClipboardList size={15} />
              <span className="hidden lg:inline">Ajout en masse</span>
            </button>
            <button onClick={onImport} className="btn-secondary">
              <Upload size={15} />
              <span className="hidden lg:inline">Importer CSV</span>
            </button>
            <button onClick={onAdd} className="btn-primary">
              <UserPlus size={15} />
              <span className="hidden sm:inline">Ajouter</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
