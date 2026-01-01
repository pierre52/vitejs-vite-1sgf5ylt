import React, { useState, useMemo, useEffect } from 'react';

// ⚠️ SUR VOTRE ORDINATEUR : ENLEVEZ LES "//" AU DEBUT DE LA LIGNE CI-DESSOUS :
// import './index.css';

import {
  Search,
  Flag,
  Shirt,
  Trophy,
  Briefcase,
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  RotateCcw,
  ChevronDown,
  User,
  Star,
  LogIn,
  LogOut,
  Lock,
  Unlock,
  KeyRound,
  Calendar,
  Ruler,
} from 'lucide-react';

// --- IMPORTS FIREBASE ---
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  signInWithCustomToken,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  setDoc,
  getDoc,
} from 'firebase/firestore';

// --- CONFIGURATION FIREBASE ---
const firebaseConfig = {
  apiKey: 'AIzaSyBBFPwwdZisQqyBxE4o46MwIFG0DoedEXk',
  authDomain: 'mon-scout-app.firebaseapp.com',
  projectId: 'mon-scout-app',
  storageBucket: 'mon-scout-app.firebasestorage.app',
  messagingSenderId: '1069076812290',
  appId: '1:1069076812290:web:20c417b6405bf134950d1b',
  measurementId: 'G-VG4T9N05PW',
};

// Initialisation Sécurisée
let app, auth, db;
const appId = 'handball-scout-v2'; // ID unique pour cette version
let isFirebaseInitialized = false;

try {
  if (firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('REMPLACER')) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isFirebaseInitialized = true;
  }
} catch (error) {
  console.error('Erreur init Firebase:', error);
}

// --- DESIGN SYSTEM (DARK & GOLD) ---
const THEME = {
  header: 'bg-black text-white border-b border-zinc-800',
  accent: 'bg-[#F8C31D] hover:bg-[#D4A000] text-black',
  accentText: 'text-[#F8C31D]',
  background: 'bg-[#121212]',
  card: 'bg-zinc-900 border border-zinc-800 text-white',
  input:
    'bg-zinc-900 border-zinc-700 text-white placeholder-zinc-500 focus:ring-[#F8C31D]',
};

// --- CONFIGURATION METIER ---
const POSITIONS = {
  GB: { label: 'Gardien', x: 50, y: 88 },
  ALG: { label: 'Ailier G.', x: 10, y: 20 }, // Ajusté pour éviter le bord
  ARG: { label: 'Arrière G.', x: 30, y: 35 },
  DC: { label: 'Demi-Centre', x: 50, y: 45 },
  ARD: { label: 'Arrière D.', x: 70, y: 35 },
  ALD: { label: 'Ailier D.', x: 90, y: 20 }, // Ajusté pour éviter le bord
  PV: { label: 'Pivot', x: 50, y: 28 },
};

const getFlagUrl = (code) =>
  `https://flagcdn.com/w40/${code ? code.toLowerCase() : 'fr'}.png`;
const getAvatarUrl = (seed) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=e5e7eb`;

const calculateAge = (birthDateString) => {
  if (!birthDateString) return 'N/A';
  const today = new Date();
  const birthDate = new Date(birthDateString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

// --- MODALE DE CONNEXION (CODE ADMIN) ---
const LoginModal = ({ isOpen, onClose, onAdminLogin, onGoogleLogin }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    if (code === 'admin') {
      onAdminLogin();
      onClose();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
      <div
        className={`${THEME.card} rounded-2xl shadow-2xl w-full max-w-sm p-8 border border-zinc-700`}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold flex items-center text-white">
            <Lock className="w-5 h-5 mr-2 text-[#F8C31D]" /> Espace Staff
          </h3>
          <button onClick={onClose}>
            <X className="w-6 h-6 text-zinc-400 hover:text-white" />
          </button>
        </div>

        <form onSubmit={handleCodeSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
              Code d'accès Administrateur
            </label>
            <div className="relative">
              <input
                type="password"
                autoFocus
                placeholder="Entrez le code..."
                className={`w-full p-3 pl-10 rounded-xl outline-none font-bold ${
                  THEME.input
                } ${error ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(false);
                }}
              />
              <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-2 font-bold">
                Code incorrect.
              </p>
            )}
          </div>

          <button
            type="submit"
            className={`w-full py-3 rounded-xl font-bold transition flex justify-center items-center ${THEME.accent}`}
          >
            Déverrouiller l'accès
          </button>
        </form>

        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-zinc-700"></div>
          <span className="flex-shrink mx-4 text-zinc-500 text-xs font-bold uppercase">
            Ou Visiteur
          </span>
          <div className="flex-grow border-t border-zinc-700"></div>
        </div>

        <button
          onClick={() => {
            onGoogleLogin();
            onClose();
          }}
          className="w-full flex items-center justify-center bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 font-bold py-3 px-4 rounded-xl transition text-sm"
        >
          <User className="w-4 h-4 mr-2" /> Connexion Google (Favoris)
        </button>
      </div>
    </div>
  );
};

// --- MODALE FORMULAIRE JOUEUR ---
const PlayerFormModal = ({
  isOpen,
  onClose,
  onSave,
  player,
  existingTeams,
}) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    team: '',
    position: 'DC',
    nationality: 'France',
    countryCode: 'fr',
    contractEnd: 2025,
    rating: 80,
    photo: '',
    height: 190,
    birthDate: '2000-01-01',
    agency: '',
  });

  useEffect(() => {
    if (player) setFormData(player);
    else
      setFormData({
        firstName: '',
        lastName: '',
        team: '',
        position: 'DC',
        nationality: 'France',
        countryCode: 'fr',
        contractEnd: 2025,
        rating: 80,
        photo: '',
        height: 190,
        birthDate: '2000-01-01',
        agency: '',
      });
  }, [player, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div
        className={`${THEME.card} rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="bg-zinc-950 p-6 flex justify-between items-center sticky top-0 z-10 border-b border-zinc-800">
          <h2 className="text-2xl font-bold flex items-center text-white">
            {player ? (
              <Edit className="w-6 h-6 mr-3 text-[#F8C31D]" />
            ) : (
              <Plus className="w-6 h-6 mr-3 text-[#F8C31D]" />
            )}
            {player ? 'Éditer Profil' : 'Nouveau Joueur'}
          </h2>
          <button onClick={onClose}>
            <X className="w-6 h-6 text-zinc-400 hover:text-white" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(formData);
            onClose();
          }}
          className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-900"
        >
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Prénom
            </label>
            <input
              required
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.firstName}
              onChange={(e) =>
                setFormData({ ...formData, firstName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Nom
            </label>
            <input
              required
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.lastName}
              onChange={(e) =>
                setFormData({ ...formData, lastName: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Club
            </label>
            <input
              required
              list="teams"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.team}
              onChange={(e) =>
                setFormData({ ...formData, team: e.target.value })
              }
            />
            <datalist id="teams">
              {existingTeams.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Poste
            </label>
            <select
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.position}
              onChange={(e) =>
                setFormData({ ...formData, position: e.target.value })
              }
            >
              {Object.keys(POSITIONS).map((pos) => (
                <option key={pos} value={pos}>
                  {POSITIONS[pos].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Nationalité
            </label>
            <input
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.nationality}
              onChange={(e) =>
                setFormData({ ...formData, nationality: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Code Pays (2 lettres)
            </label>
            <input
              maxLength="2"
              className={`w-full p-3 rounded-lg uppercase ${THEME.input}`}
              value={formData.countryCode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  countryCode: e.target.value.toLowerCase(),
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Date de naissance
            </label>
            <input
              type="date"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.birthDate}
              onChange={(e) =>
                setFormData({ ...formData, birthDate: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Taille (cm)
            </label>
            <input
              type="number"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.height}
              onChange={(e) =>
                setFormData({ ...formData, height: parseInt(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Agence / Agent
            </label>
            <input
              type="text"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.agency}
              onChange={(e) =>
                setFormData({ ...formData, agency: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Fin Contrat
            </label>
            <input
              type="number"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.contractEnd}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contractEnd: parseInt(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
              Note (0-99)
            </label>
            <input
              type="number"
              className={`w-full p-3 rounded-lg ${THEME.input}`}
              value={formData.rating}
              onChange={(e) =>
                setFormData({ ...formData, rating: parseInt(e.target.value) })
              }
            />
          </div>

          <div className="md:col-span-2 mt-6 flex justify-end gap-3 pt-6 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-zinc-400 font-bold hover:bg-zinc-800 rounded-xl transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              className={`px-8 py-3 font-bold rounded-xl shadow-lg flex items-center ${THEME.accent}`}
            >
              <Save className="w-5 h-5 mr-2 text-black" /> Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- APP PRINCIPALE ---
export default function HandballScoutingApp() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false); // État Administrateur (Débloqué par code)

  const [players, setPlayers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [view, setView] = useState('database');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    team: 'Tout',
    nationality: 'Tout',
  });

  // 1. Initialisation Auth Firebase
  useEffect(() => {
    if (!isFirebaseInitialized) return;
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {
          await signInAnonymously(auth);
        }
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  // 2. Data loading (Public Read)
  useEffect(() => {
    if (!db) return;
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'players');
    return onSnapshot(q, (snapshot) =>
      setPlayers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
    );
  }, []); // Pas de dépendance user, c'est public

  // 3. Data loading (Favorites - User specific)
  useEffect(() => {
    if (!user || !db) return setFavorites([]);
    const favRef = doc(
      db,
      'artifacts',
      appId,
      'users',
      user.uid,
      'preferences',
      'favorites'
    );
    return onSnapshot(favRef, (docSnap) =>
      setFavorites(docSnap.exists() ? docSnap.data().playerIds || [] : [])
    );
  }, [user]);

  // Auth Handlers
  const handleAdminSuccess = () => {
    setIsAdmin(true);
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e) {
      alert('Erreur connexion Google');
    }
  };

  const handleLogout = async () => {
    setIsAdmin(false);
    await signOut(auth);
    await signInAnonymously(auth);
  };

  // Data Actions
  const handleSave = async (playerData) => {
    if (!isAdmin) return alert('Mode Admin requis !');
    try {
      if (editingPlayer)
        await updateDoc(
          doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'players',
            editingPlayer.id
          ),
          playerData
        );
      else
        await addDoc(
          collection(db, 'artifacts', appId, 'public', 'data', 'players'),
          playerData
        );
      setEditingPlayer(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return alert('Mode Admin requis !');
    if (window.confirm('Supprimer ce joueur définitivement ?')) {
      try {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'players', id)
        );
      } catch (e) {}
    }
  };

  const toggleFavorite = async (playerId) => {
    if (!user) return;
    const isFav = favorites.includes(playerId);
    const newFavs = isFav
      ? favorites.filter((id) => id !== playerId)
      : [...favorites, playerId];
    try {
      await setDoc(
        doc(
          db,
          'artifacts',
          appId,
          'users',
          user.uid,
          'preferences',
          'favorites'
        ),
        { playerIds: newFavs },
        { merge: true }
      );
    } catch (e) {}
  };

  // Filter Logic
  const uniqueTeams = useMemo(
    () => ['Tout', ...new Set(players.map((p) => p.team))],
    [players]
  );
  const filteredPlayers = players.filter((p) => {
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(filters.search.toLowerCase()) &&
      (filters.team === 'Tout' || p.team === filters.team) &&
      (filters.nationality === 'Tout' || p.nationality === filters.nationality);
    return view === 'favorites'
      ? matchesSearch && favorites.includes(p.id)
      : matchesSearch;
  });

  return (
    <div
      className={`min-h-screen ${THEME.background} font-sans text-zinc-100 pb-20`}
    >
      <PlayerFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        player={editingPlayer}
        existingTeams={uniqueTeams.filter((t) => t !== 'Tout')}
      />
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onAdminLogin={handleAdminSuccess}
        onGoogleLogin={handleGoogleLogin}
      />

      {/* --- HEADER (Plein Ecran) --- */}
      <header className={`${THEME.header} p-4 md:p-6 sticky top-0 z-40 w-full`}>
        <div className="w-full px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-[#F8C31D] rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20">
              <Trophy className="w-7 h-7 text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none text-white">
                Handball Scout Pro
              </h1>
              <div className="flex items-center mt-1 gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isAdmin ? 'bg-red-500' : 'bg-green-500'
                  }`}
                ></div>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">
                  {isAdmin ? 'Mode Administrateur' : 'Mode Visiteur'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin || (user && !user.isAnonymous) ? (
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 rounded-lg text-xs font-bold bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition"
              >
                <LogOut className="w-4 h-4 mr-2" />{' '}
                {isAdmin ? 'Quitter Admin' : 'Déconnexion'}
              </button>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center px-6 py-2 rounded-lg text-xs font-bold bg-white text-black hover:bg-gray-200 transition shadow-lg"
              >
                <LogIn className="w-4 h-4 mr-2" /> Se connecter
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => {
                  setEditingPlayer(null);
                  setIsModalOpen(true);
                }}
                className={`${THEME.accent} px-6 py-2 rounded-lg text-sm font-bold shadow-lg shadow-yellow-500/20 flex items-center transform hover:scale-105 transition animate-in fade-in`}
              >
                <Plus className="w-5 h-5 mr-2" /> Joueur
              </button>
            )}
          </div>
        </div>

        {/* ONGLETS NAVIGATION */}
        <div className="w-full px-4 mt-6 flex space-x-1">
          <button
            onClick={() => setView('database')}
            className={`px-6 py-3 text-sm font-bold border-b-2 transition ${
              view === 'database'
                ? 'border-[#F8C31D] text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Base de Données
          </button>
          <button
            onClick={() => setView('tactical')}
            className={`px-6 py-3 text-sm font-bold border-b-2 transition ${
              view === 'tactical'
                ? 'border-[#F8C31D] text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Vue Tactique
          </button>
          <button
            onClick={() => setView('favorites')}
            className={`px-6 py-3 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              view === 'favorites'
                ? 'border-[#F8C31D] text-[#F8C31D]'
                : 'border-transparent text-zinc-500 hover:text-[#F8C31D]'
            }`}
          >
            <Star className="w-4 h-4" /> Mes Favoris
          </button>
        </div>
      </header>

      {/* --- CONTENU PRINCIPAL (Plein Ecran) --- */}
      <main className="w-full px-4 md:px-8 py-8 space-y-8">
        {/* --- BARRE DE FILTRES --- */}
        <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 p-2 flex flex-wrap gap-2 items-center">
          <div className="relative flex-grow min-w-[200px]">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="w-full bg-transparent p-3 pl-12 text-sm font-medium focus:outline-none text-white placeholder-zinc-600"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />
          </div>

          <div className="relative group">
            <select
              className="appearance-none bg-black hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-sm font-bold py-2.5 pl-4 pr-10 rounded-xl focus:ring-1 focus:ring-[#F8C31D] outline-none cursor-pointer transition"
              value={filters.team}
              onChange={(e) => setFilters({ ...filters, team: e.target.value })}
            >
              {uniqueTeams.map((o) => (
                <option key={o} value={o}>
                  {o === 'Tout' ? 'Club' : o}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
          </div>

          <button
            onClick={() =>
              setFilters({ search: '', team: 'Tout', nationality: 'Tout' })
            }
            className="ml-auto p-2.5 text-zinc-500 hover:text-[#F8C31D] hover:bg-zinc-800 rounded-xl transition"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* --- TITRE SECTION FAVORIS --- */}
        {view === 'favorites' && (
          <div className="flex items-center gap-3 text-[#F8C31D] mb-4 animate-in fade-in slide-in-from-left-4">
            <Star className="w-6 h-6 fill-[#F8C31D]" />
            <h2 className="text-xl font-bold">
              Ma Sélection ({filteredPlayers.length})
            </h2>
          </div>
        )}

        {/* --- VUE TABLEAU --- */}
        {(view === 'database' || view === 'favorites') && (
          <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden animate-in fade-in">
            <table className="w-full text-left">
              <thead className="bg-black border-b border-zinc-800">
                <tr>
                  <th className="p-5 w-12 text-center text-zinc-500">
                    <Star className="w-4 h-4 mx-auto" />
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Profil
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Prénom
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Nom
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Age
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Taille
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Club
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Poste
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Agence
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase">
                    Contrat
                  </th>
                  <th className="p-5 text-xs font-black text-zinc-500 uppercase text-right">
                    Note
                  </th>
                  {isAdmin && (
                    <th className="p-5 text-xs font-black text-zinc-500 uppercase text-center">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredPlayers.map((player) => (
                  <tr
                    key={player.id}
                    className="hover:bg-zinc-800/50 transition-colors group"
                  >
                    <td
                      className="p-5 text-center cursor-pointer"
                      onClick={() => toggleFavorite(player.id)}
                    >
                      <Star
                        className={`w-5 h-5 mx-auto transition-all transform active:scale-90 ${
                          favorites.includes(player.id)
                            ? 'text-[#F8C31D] fill-[#F8C31D]'
                            : 'text-zinc-700 hover:text-zinc-500'
                        }`}
                      />
                    </td>
                    <td className="p-4">
                      <img
                        src={player.photo || getAvatarUrl(player.lastName)}
                        className="w-10 h-10 rounded-full bg-zinc-800 object-cover border border-zinc-700"
                        alt="avatar"
                      />
                    </td>
                    <td className="p-5 font-medium text-zinc-400">
                      {player.firstName}
                    </td>
                    <td className="p-5 font-black text-white uppercase">
                      {player.lastName}
                    </td>
                    <td className="p-5 font-bold text-zinc-300 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-zinc-600" />{' '}
                      {calculateAge(player.birthDate)}
                    </td>
                    <td className="p-5 font-medium text-zinc-400">
                      {player.height ? `${player.height} cm` : '-'}
                    </td>
                    <td className="p-5 font-bold text-zinc-300">
                      {player.team}
                    </td>
                    <td className="p-5">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {POSITIONS[player.position]?.label || player.position}
                      </span>
                    </td>
                    <td className="p-5 font-medium text-zinc-400 text-xs">
                      {player.agency || '-'}
                    </td>
                    <td className="p-5">
                      <span
                        className={`font-bold ${
                          player.contractEnd <= 2024
                            ? 'text-[#F8C31D]'
                            : 'text-green-500'
                        }`}
                      >
                        {player.contractEnd}
                      </span>
                    </td>
                    <td className="p-5 text-right">
                      <span className="font-black text-black bg-[#F8C31D] px-2 py-1 rounded-md">
                        {player.rating}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="p-5 text-center">
                        <div className="flex justify-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setEditingPlayer(player);
                              setIsModalOpen(true);
                            }}
                            className="p-2 text-zinc-500 hover:text-blue-400 hover:bg-zinc-800 rounded-lg"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(player.id)}
                            className="p-2 text-zinc-500 hover:text-[#F8C31D] hover:bg-zinc-800 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredPlayers.length === 0 && (
              <div className="p-12 text-center text-zinc-500">
                Aucun joueur trouvé.
              </div>
            )}
          </div>
        )}

        {/* --- VUE TACTIQUE (MAXIMISÉE & DÉTAILLÉE) --- */}
        {view === 'tactical' && (
          <div className="w-full h-[85vh] bg-black rounded-3xl p-4 shadow-2xl border border-zinc-800 relative overflow-hidden flex justify-center items-center animate-in zoom-in-95">
            <div className="absolute inset-0 bg-[#0A0A0A]"></div>
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#F8C31D]/20 via-black to-black"></div>

            {/* TERRAIN */}
            <div className="w-full h-full border-2 border-zinc-700 relative rounded bg-zinc-900/30 backdrop-blur-sm mx-auto max-w-[1600px]">
              {/* LIGNES DU TERRAIN */}
              <div className="absolute top-0 bottom-0 left-1/2 w-px bg-zinc-700"></div>
              <div className="absolute inset-y-0 left-0 w-32 md:w-48 border-r border-dashed border-zinc-700 bg-[#F8C31D]/5"></div>
              <div className="absolute inset-y-0 right-0 w-32 md:w-48 border-l border-dashed border-zinc-700 bg-[#F8C31D]/5"></div>

              {/* ZONE DE BUT (Visuelle simple) */}
              <div className="absolute top-1/2 left-0 -translate-y-1/2 w-16 h-32 border-r-4 border-zinc-600 rounded-r-xl"></div>
              <div className="absolute top-1/2 right-0 -translate-y-1/2 w-16 h-32 border-l-4 border-zinc-600 rounded-l-xl"></div>

              {/* JOUEURS SUR LE TERRAIN */}
              {Object.keys(POSITIONS).map((posKey) => {
                const pos = POSITIONS[posKey];
                const playersAtPos = filteredPlayers.filter(
                  (p) => p.position === posKey
                );

                return (
                  <div
                    key={posKey}
                    className="absolute flex flex-col items-center gap-2 group z-10"
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    {/* SI JOUEURS : AFFICHAGE DES TÊTES */}
                    {playersAtPos.length > 0 ? (
                      <div className="flex flex-wrap justify-center gap-2 w-48 md:w-64">
                        {playersAtPos.map((player) => (
                          <div
                            key={player.id}
                            className="flex flex-col items-center group/player cursor-pointer hover:scale-110 transition-transform relative"
                            onClick={() => isAdmin && setEditingPlayer(player)}
                          >
                            {/* PHOTO */}
                            <div
                              className={`w-10 h-10 md:w-14 md:h-14 rounded-full border-2 bg-zinc-800 overflow-hidden shadow-lg ${
                                favorites.includes(player.id)
                                  ? 'border-[#F8C31D] ring-2 ring-[#F8C31D]/30'
                                  : 'border-zinc-500'
                              }`}
                            >
                              <img
                                src={
                                  player.photo || getAvatarUrl(player.lastName)
                                }
                                alt={player.lastName}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            {/* NOM */}
                            <div className="mt-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] md:text-xs font-bold text-white border border-zinc-700 truncate max-w-[80px] text-center shadow-sm">
                              {player.lastName}
                            </div>

                            {/* BADGE NOTE */}
                            <div className="absolute -top-1 -right-1 bg-[#F8C31D] text-black text-[9px] font-black w-4 h-4 md:w-5 md:h-5 flex items-center justify-center rounded-full border border-white">
                              {player.rating}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* SI VIDE : NOM DU POSTE */
                      <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-700 flex items-center justify-center bg-zinc-900/50">
                        <span className="text-[10px] text-zinc-600 font-bold uppercase">
                          {posKey}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
