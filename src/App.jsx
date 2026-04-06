import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import GuestTable from './components/GuestTable'
import GuestModal from './components/GuestModal'
import ImportModal from './components/ImportModal'
import BulkModal from './components/BulkModal'
import DietaryTab from './components/DietaryTab'
import AccommodationTab from './components/AccommodationTab'

const TABS = [
  { id: 'dashboard', label: '📊 Tableau de bord' },
  { id: 'guests', label: '👥 Invités' },
  { id: 'dietary', label: '🍽️ Régimes' },
  { id: 'accommodation', label: '🏨 Logement & Transport' },
]

export default function App() {
  const [guests, setGuests] = useLocalStorage('wedding-guests-v1', [])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)

  // CRUD operations
  const addGuest = (guestData) => {
    const newGuest = { ...guestData, id: crypto.randomUUID() }
    setGuests(prev => [...prev, newGuest])
  }

  const updateGuest = (guestData) => {
    setGuests(prev => prev.map(g => g.id === guestData.id ? guestData : g))
  }

  const deleteGuest = (id) => {
    setGuests(prev => prev.filter(g => g.id !== id))
  }

  const addGuests = (newGuests) => {
    setGuests(prev => [...prev, ...newGuests])
  }

  const updateRsvp = (id, rsvp) => {
    setGuests(prev => prev.map(g => g.id === id ? { ...g, rsvp } : g))
  }

  const updateField = (id, field, value) => {
    setGuests(prev => prev.map(g => g.id === id ? { ...g, [field]: value } : g))
  }

  const handleSaveGuest = (guestData) => {
    if (guestData.id) {
      updateGuest(guestData)
    } else {
      addGuest(guestData)
    }
  }

  const handleEditGuest = (guest) => {
    setEditingGuest(guest)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onAdd={() => setShowAddModal(true)}
        onImport={() => setShowImportModal(true)}
        onBulk={() => setShowBulkModal(true)}
        guestCount={guests.length}
      />

      {/* Tab navigation */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex overflow-x-auto scrollbar-thin">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-btn ${activeTab === tab.id ? 'tab-active' : 'tab-inactive'}`}
              >
                {tab.label}
                {tab.id === 'guests' && guests.length > 0 && (
                  <span className="ml-2 bg-gray-100 text-gray-600 text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {guests.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard guests={guests} />
        )}
        {activeTab === 'guests' && (
          <GuestTable
            guests={guests}
            onEdit={handleEditGuest}
            onDelete={deleteGuest}
            onUpdateRsvp={updateRsvp}
            onUpdateField={updateField}
          />
        )}
        {activeTab === 'dietary' && (
          <DietaryTab guests={guests} />
        )}
        {activeTab === 'accommodation' && (
          <AccommodationTab guests={guests} />
        )}
      </main>

      {/* Modals */}
      {showAddModal && (
        <GuestModal
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveGuest}
        />
      )}

      {editingGuest && (
        <GuestModal
          guest={editingGuest}
          onClose={() => setEditingGuest(null)}
          onSave={handleSaveGuest}
        />
      )}

      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onImport={addGuests}
        />
      )}

      {showBulkModal && (
        <BulkModal
          onClose={() => setShowBulkModal(false)}
          onAdd={addGuests}
        />
      )}
    </div>
  )
}
