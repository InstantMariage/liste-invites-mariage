export const CATEGORIES = {
  famille_marie: { label: "Famille Marié", color: "bg-purple-100 text-purple-800", side: "marie" },
  famille_mariee: { label: "Famille Mariée", color: "bg-pink-100 text-pink-800", side: "mariee" },
  amis_communs: { label: "Amis communs", color: "bg-blue-100 text-blue-800", side: "commun" },
  collegues: { label: "Collègues", color: "bg-yellow-100 text-yellow-800", side: "commun" },
  enfants: { label: "Enfants", color: "bg-green-100 text-green-800", side: "enfant" },
}

export const RSVP_STATUSES = {
  a_contacter: {
    label: "À contacter",
    color: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
    border: "border-gray-200",
  },
  invitation_envoyee: {
    label: "Invitation envoyée",
    color: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
    border: "border-blue-200",
  },
  confirme: {
    label: "Confirmé",
    color: "bg-green-100 text-green-700",
    dot: "bg-green-500",
    border: "border-green-200",
  },
  decline: {
    label: "Décliné",
    color: "bg-red-100 text-red-600",
    dot: "bg-red-500",
    border: "border-red-200",
  },
}

export const RSVP_ORDER = ["a_contacter", "invitation_envoyee", "confirme", "decline"]

export const DIETS = {
  vegetarien: { label: "Végétarien", icon: "🥦", color: "text-green-600 bg-green-50" },
  vegan: { label: "Vegan", icon: "🌿", color: "text-emerald-600 bg-emerald-50" },
  sansGluten: { label: "Sans gluten", icon: "🌾", color: "text-amber-600 bg-amber-50" },
  halal: { label: "Halal", icon: "☪️", color: "text-teal-600 bg-teal-50" },
  allergieNoisettes: { label: "Allergie fruits à coque", icon: "🥜", color: "text-orange-600 bg-orange-50" },
}

export const DEFAULT_GUEST = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  category: "amis_communs",
  rsvp: "a_contacter",
  diet: {
    vegetarien: false,
    vegan: false,
    sansGluten: false,
    halal: false,
    allergieNoisettes: false,
  },
  sleepOnSite: false,
  needShuttle: false,
  notes: "",
}
