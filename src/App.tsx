import React, { useState, useEffect, useRef, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import { 
  SupportedLanguage, 
  LANGUAGES, 
  UI_TRANSLATIONS, 
  EXTRA_TRANSLATIONS,
  TRANSLATED_CAMPAIGNS, 
  TRANSLATED_NEWS, 
  TRANSLATED_GALLERY, 
  TRANSLATED_TEAM, 
  TRANSLATED_TESTIMONIALS, 
  TRANSLATED_PARTNERS, 
  TRANSLATED_FAQS 
} from './translations';
import { PWAInstallButton } from './PWAInstallButton';
import { AppDownloadPage } from './AppDownloadPage';
import { GalleryPage } from './GalleryPage';
import { useOnlineStatus } from './useOnlineStatus';
import { 
  AdminDashboard, 
  AdminCampaign, 
  AdminEmergencyAlert,
  AdminPartner
} from './AdminDashboard';
import {
  MonthlyDonationsChart,
  MonthlyDonationPoint,
  DEFAULT_MONTHLY_DONATIONS,
} from './MonthlyDonationsChart';
import { callSecureProxy } from './lib/apiProxy';
import { 
  Heart, 
  Home, 
  Info, 
  Layers, 
  Send, 
  Users, 
  ShieldCheck, 
  Award, 
  Smartphone, 
  CreditCard, 
  PackageCheck, 
  CheckCircle, 
  X, 
  Menu, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  PhoneCall, 
  MapPin, 
  Mail, 
  Globe, 
  Sparkles, 
  Sliders, 
  ArrowRight,
  TrendingUp,
  HandHeart,
  HelpCircle,
  MessageCircle,
  FileText,
  PieChart,
  Download,
  Quote,
  Building2,
  Handshake,
  Play,
  Pause,
  ExternalLink,
  Compass,
  Check,
  DollarSign,
  Activity,
  Zap,
  Globe2,
  Newspaper,
  Calendar,
  Clock,
  User,
  ZoomIn,
  Image as ImageIcon,
  Share2,
  Maximize2,
  Search,
  Filter,
  BarChart3,
  QrCode,
  Copy,
  Printer,
  Bell,
  Settings,
  UserCheck,
  LogOut,
  BellRing,
  Eye,
  FileCheck,
  Camera,
  Bot,
  Loader2,
  MessageSquare
} from 'lucide-react';

// --- TYPES & DATA DEFINITIONS ---

interface Campaign {
  id: number;
  title: string;
  category: 'Urgence' | 'Formation' | 'Éducation' | 'Santé';
  status: 'En cours' | 'Terminé' | 'Futur';
  image: string;
  raised: number;
  target: number;
  beneficiaries: string;
  location: string;
  desc: string;
  badge: string;
  views: number;
}

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
}

interface Testimonial {
  id: number;
  name: string;
  age: number;
  location: string;
  role: string;
  project: string;
  quote: string;
  impactBadge: string;
  image: string;
}

interface Partner {
  id: number;
  name: string;
  category: string;
  contribution: string;
  badge: string;
  logoLetter: string;
  gradient: string;
}

interface InterventionPoint {
  id: number;
  commune: string;
  district: string;
  xPercent: number;
  yPercent: number;
  category: string;
  beneficiaries: string;
  desc: string;
  badge: string;
}

interface NewsArticle {
  id: number;
  title: string;
  category: string;
  date: string;
  author: string;
  readTime: string;
  image: string;
  excerpt: string;
  content: string;
  location: string;
  views: number;
}

interface GalleryPhoto {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  image: string;
  description: string;
}

const CAMPAIGNS: Campaign[] = [
  {
    id: 1,
    title: "Opération Sourire & Dignité",
    category: "Urgence",
    status: "En cours",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    raised: 4250,
    target: 6000,
    beneficiaries: "350+ familles",
    location: "Kinshasa - Ndjili & Masina",
    desc: "Distribution de kits d'urgence alimentaires (farine, huile, haricots) et kits d'hygiène pour les ménages vulnérables subissant la précarité extrême.",
    badge: "Urgence",
    views: 1240
  },
  {
    id: 2,
    title: "Autonomisation des Femmes & Jeunes",
    category: "Formation",
    status: "En cours",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=800",
    raised: 7800,
    target: 10000,
    beneficiaries: "120 jeunes femmes",
    location: "Kinshasa - Mont-Ngafula",
    desc: "Ateliers d'apprentissage des métiers d'artisanat, couture, gestion micro-business et alphabétisation pour favoriser l'indépendance financière.",
    badge: "En cours",
    views: 980
  },
  {
    id: 3,
    title: "Kits Scolaires pour Orphelins",
    category: "Éducation",
    status: "Terminé",
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=800",
    raised: 3500,
    target: 3500,
    beneficiaries: "500 orphelins",
    location: "Kinshasa - Kimbanseke",
    desc: "Fourniture de cahiers, sacs à dos, manuels scolaires et prise en charge des frais de scolarité pour l'année académique.",
    badge: "Réussi 100%",
    views: 1450
  },
  {
    id: 4,
    title: "Caravane Santé & Soins Gratuits",
    category: "Santé",
    status: "En cours",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800",
    raised: 5400,
    target: 8000,
    beneficiaries: "800+ patients",
    location: "Kinshasa - Bumbu & Selembao",
    desc: "Consultations médicales mobiles, dépistages gratuits et distribution de médicaments essentiels pour les familles démunies.",
    badge: "Action Santé",
    views: 890
  },
  {
    id: 5,
    title: "Construction de Puits d'Eau Potable",
    category: "Urgence",
    status: "Futur",
    image: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&q=80&w=800",
    raised: 1200,
    target: 12000,
    beneficiaries: "1,200 habitants",
    location: "Kinshasa - Maluku",
    desc: "Construction d'un forage solaire et réseau de distribution d'eau potable salubre pour éradiquer les maladies hydriques.",
    badge: "Projet Lancement",
    views: 620
  },
  {
    id: 6,
    title: "Coopérative Maraîchère Solidaire",
    category: "Formation",
    status: "Futur",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800",
    raised: 800,
    target: 9000,
    beneficiaries: "80 agriculteurs",
    location: "Kinshasa - Nsele",
    desc: "Accompagnement des maraîchers locaux avec semences améliorées, systèmes d'irrigation et formation en agro-écologie.",
    badge: "Souveraineté Alimentaire",
    views: 430
  }
];

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Jean-Marc Kabue",
    role: "Fondateur & Président",
    bio: "Engagé depuis 12 ans dans le soutien communautaire, l'entrepreneuriat social et le développement local.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Amiya Lumbala",
    role: "Directrice des Opérations Terrain",
    bio: "Spécialiste de la gestion humanitaire et de l'aide d'urgence auprès des femmes et enfants vulnérables.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Dr. Patrick Mwamba",
    role: "Responsable Pôle Santé",
    bio: "Médecin volontaire pilotant les consultations mobiles et la prévention sanitaire dans les quartiers populaires.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400"
  }
];

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: "Marie-Thérèse",
    age: 34,
    location: "Kinshasa - Mont-Ngafula",
    role: "Mère de 3 enfants & Couturière",
    project: "Autonomisation des Femmes",
    quote: "Grâce à la formation en couture et au kit de démarrage offert par la fondation, j'ai ouvert mon propre atelier à Mont-Ngafula. Aujourd'hui, je réponds seule aux besoins de mes enfants et paie leurs frais scolaires sans dépendre de personne.",
    impactBadge: "Souveraineté financière",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 2,
    name: "Joseph",
    age: 12,
    location: "Kinshasa - Masina",
    role: "Élève en 6e Année Primaire",
    project: "Kits Scolaires pour Orphelins",
    quote: "Avant l'intervention de Bien Vivre Ensemble, je n'avais pas de sac ni de cahiers pour aller en classe. Le kit scolaire m'a redonné la joie d'étudier et je suis maintenant parmi les premiers de ma classe !",
    impactBadge: "Réussite Scolaire",
    image: "https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 3,
    name: "Florence",
    age: 42,
    location: "Kinshasa - Ndjili",
    role: "Vendeuse de légumes",
    project: "Opération Sourire & Dignité",
    quote: "Pendant les inondations de notre quartier, nous avions tout perdu. Les colis alimentaires d'urgence et kits d'hygiène distribués par l'équipe de la fondation ont sauvé ma famille du désarroi total.",
    impactBadge: "Secours Alimentaire",
    image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 4,
    name: "Maman Bijou",
    age: 52,
    location: "Kinshasa - Bumbu",
    role: "Bénéficiaire Pôle Santé",
    project: "Caravane Santé & Soins Gratuits",
    quote: "Je souffrais d'hypertension sans pouvoir payer la consultation ni les médicaments. La caravane médicale de la fondation m'a prise en charge gratuitement et m'a fourni un traitement complet pour 3 mois.",
    impactBadge: "Accès aux Soins",
    image: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=400"
  }
];

const PARTNERS: Partner[] = [
  {
    id: 1,
    name: "Rawbank RDC",
    category: "Secteur Bancaire",
    contribution: "Co-financement des micro-crédits et ateliers d'autonomisation des femmes.",
    badge: "Partenaire RSE Majeur",
    logoLetter: "R",
    gradient: "from-amber-500 to-amber-700"
  },
  {
    id: 2,
    name: "Vodacom Congo",
    category: "Télécom & Mobile Money",
    contribution: "Dotation en connectivité, smartphones terrain et frais de transaction M-Pesa offerts.",
    badge: "Partenaire Connectivité",
    logoLetter: "V",
    gradient: "from-blue-600 to-indigo-700"
  },
  {
    id: 3,
    name: "Pharmakina RDC",
    category: "Santé & Pharmaceutique",
    contribution: "Fourniture mensuelle de médicaments essentiels pour les caravanes santé gratuites.",
    badge: "Soutien Médical",
    logoLetter: "P",
    gradient: "from-blue-600 to-indigo-700"
  },
  {
    id: 4,
    name: "Bralima RSE",
    category: "Entreprise Locale",
    contribution: "Soutien logistique, camionnage et fourniture d'eau potable lors des distributions.",
    badge: "Logistique & Eau",
    logoLetter: "B",
    gradient: "from-blue-600 to-teal-700"
  },
  {
    id: 5,
    name: "EquityBCDC",
    category: "Secteur Financier",
    contribution: "Parrainage de 150 kits scolaires complets pour orphelins à Kimbanseke.",
    badge: "Action Éducation",
    logoLetter: "E",
    gradient: "from-orange-600 to-amber-600"
  },
  {
    id: 6,
    name: "UNICEF RDC Partner",
    category: "ONG & Institutionnel",
    contribution: "Accompagnement technique pour la protection de l'enfance et l'alphabétisation.",
    badge: "Appui Institutionnel",
    logoLetter: "U",
    gradient: "from-sky-500 to-cyan-600"
  }
];

const INTERVENTION_POINTS: InterventionPoint[] = [
  {
    id: 1,
    commune: "Ndjili",
    district: "District de la Tshangu",
    xPercent: 65,
    yPercent: 48,
    category: "Secours d'Urgence",
    beneficiaries: "350+ familles",
    desc: "Distribution régulière de kits d'urgence alimentaires (farine de maïs, huile, haricots) et hygiène.",
    badge: "Urgence Alimentaire"
  },
  {
    id: 2,
    commune: "Masina",
    district: "District de la Tshangu",
    xPercent: 74,
    yPercent: 40,
    category: "Éducation & Enfance",
    beneficiaries: "200+ orphelins",
    desc: "Parrainage scolaire, remise de sacs à dos, manuels et prise en charge des frais de scolarité.",
    badge: "Kits Scolaires"
  },
  {
    id: 3,
    commune: "Mont-Ngafula",
    district: "District du Mont-Amba",
    xPercent: 32,
    yPercent: 72,
    category: "Autonomisation",
    beneficiaries: "120 femmes",
    desc: "Ateliers de couture, broderie, alphabétisation et micro-crédits pour l'indépendance financière.",
    badge: "Formation Couture"
  },
  {
    id: 4,
    commune: "Bumbu & Selembao",
    district: "District de Funa",
    xPercent: 42,
    yPercent: 58,
    category: "Santé Mobile",
    beneficiaries: "800+ patients",
    desc: "Caravanes de soins médicaux gratuits, dépistage de l'hypertension et distribution de médicaments.",
    badge: "Soins Médicaux"
  },
  {
    id: 5,
    commune: "Kimbanseke",
    district: "District de la Tshangu",
    xPercent: 82,
    yPercent: 55,
    category: "Éducation & Alphabétisation",
    beneficiaries: "150 jeunes",
    desc: "Soutien aux orphelinats locaux et cours du soir d'alphabétisation fonctionnelle.",
    badge: "Alphabétisation"
  },
  {
    id: 6,
    commune: "Gombe",
    district: "District de la Lukunga",
    xPercent: 48,
    yPercent: 28,
    category: "Siège & Logistique",
    beneficiaries: "Coordination centrale",
    desc: "Bureau principal de la fondation, hub de tri des dons en nature et bureau d'accueil des volontaires.",
    badge: "Bureau Principal"
  }
];

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 1,
    title: "Distribution d'urgence de 350 kits vivres après les pluies à Masina",
    category: "Urgence Humanitaire",
    date: "28 Octobre 2026",
    author: "Équipe Terrain Kinshasa",
    readTime: "3 min de lecture",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    excerpt: "L'équipe de la fondation s'est déployée dans la commune de Masina pour apporter de la farine, de l'huile et des kits sanitaires aux familles sinistrées.",
    content: "Suite aux intempéries violentes qui ont touché les quartiers bas de Masina, les volontaires de Bien Vivre Ensemble se sont mobilisés en urgence. En moins de 48 heures, 350 ménages vulnérables ont reçu des sacs de farine de maïs de 25kg, de l'huile végétale, des boîtes de conserve et des sachets de purifiants d'eau potable. Cette action conjointe a permis de prévenir les épidémies et de soulager immédiatement les familles sinistrées.",
    location: "Kinshasa - Masina",
    views: 1820
  },
  {
    id: 2,
    title: "Lancement de la nouvelle promotion en coupe-couture à Mont-Ngafula",
    category: "Autonomisation Femmes",
    date: "15 Octobre 2026",
    author: "Amiya Lumbala",
    readTime: "4 min de lecture",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=800",
    excerpt: "45 femmes chefs de ménage débutent leur formation de 6 mois en artisanat et gestion d'entreprise autonome.",
    content: "Le centre de formation professionnelle de la fondation à Mont-Ngafula a ouvert ses portes à 45 femmes. Pendant 6 mois, elles apprendront la coupe-couture, la confection d'uniformes scolaires et la gestion comptable simplifiée. À l'issue de leur cursus, chaque diplômée recevra une machine à coudre et un fonds d'amorçage pour démarrer son propre atelier.",
    location: "Kinshasa - Mont-Ngafula",
    views: 1140
  },
  {
    id: 3,
    title: "Bilan positif de la caravane médicale gratuite à Bumbu",
    category: "Santé Communautaire",
    date: "02 Octobre 2026",
    author: "Dr. Patrick Mwamba",
    readTime: "5 min de lecture",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800",
    excerpt: "Plus de 800 patients ont bénéficié de consultations, dépistages de l'hypertension et médicaments offerts à 100%.",
    content: "Durant deux jours d'intense activité, la clinique mobile de la fondation a consulté 820 personnes à Bumbu. Nos médecins volontaires ont assuré le dépistage du diabète, de l'hypertension et la distribution gratuite de traitements antibiotiques et vermifuges pour les enfants de moins de 12 ans.",
    location: "Kinshasa - Bumbu",
    views: 950
  }
];

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 1,
    title: "Remise des kits scolaires complets aux orphelins",
    category: "Éducation",
    location: "Kinshasa - Masina",
    date: "Rentrée 2026",
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=800",
    description: "Sourires des enfants lors de la distribution de sacs à dos, cahiers et tenues scolaires à Masina."
  },
  {
    id: 2,
    title: "Atelier pratique de couture et confection artisanale",
    category: "Autonomisation",
    location: "Kinshasa - Mont-Ngafula",
    date: "Octobre 2026",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=800",
    description: "Apprentissage technique sur machines à coudre professionnelles offertes aux mères de famille."
  },
  {
    id: 3,
    title: "Distribution de vivres d'urgence alimentaires",
    category: "Secours",
    location: "Kinshasa - Ndjili",
    date: "Septembre 2026",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    description: "Mobilisation des équipes terrain pour acheminer les vivres auprès des ménages démunis."
  },
  {
    id: 4,
    title: "Consultations médicales mobiles et dépistage",
    category: "Santé",
    location: "Kinshasa - Bumbu",
    date: "Août 2026",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800",
    description: "Examens sanitaires et remise de médicaments essentiels lors de la caravane médicale gratuite."
  },
  {
    id: 5,
    title: "Équipe de volontaires mobilisés sur le terrain",
    category: "Bénévolat",
    location: "Kinshasa - Gombe",
    date: "Juillet 2026",
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&q=80&w=800",
    description: "Briefing et cohésion de l'équipe de bénévole avant les opérations de terrain."
  },
  {
    id: 6,
    title: "Célébration des diplômées du programme d'artisanat",
    category: "Autonomisation",
    location: "Kinshasa - Kimbanseke",
    date: "Juin 2026",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=800",
    description: "Cérémonie de remise des brevets de compétence aux lauréates autonomes."
  }
];

const LIVE_DONATIONS = [
  { name: "Patient M.", amount: 50, method: "M-Pesa", time: "il y a 2 min", campaign: "Fonds Général D'Urgence", location: "Kinshasa - Gombe" },
  { name: "Sifa K.", amount: 25, method: "Orange Money", time: "il y a 7 min", campaign: "Kits Scolaires Orphelins", location: "Kinshasa - Masina" },
  { name: "Donateur Anonyme", amount: 100, method: "Carte Visa", time: "il y a 14 min", campaign: "Autonomisation des Femmes", location: "Bruxelles, BE" },
  { name: "Jean-Paul T.", amount: 30, method: "Airtel Money", time: "il y a 22 min", campaign: "Caravane Santé & Soins", location: "Kinshasa - Bumbu" },
  { name: "Maman Clarisse", amount: 15, method: "Africell Money", time: "il y a 31 min", campaign: "Repas Chauds & Dignité", location: "Kinshasa - Ndjili" },
  { name: "David M.", amount: 200, method: "Virement bancaire", time: "il y a 45 min", campaign: "Puits Eau Potable Maluku", location: "Paris, FR" },
  { name: "Grâce N.", amount: 40, method: "M-Pesa", time: "il y a 1h", campaign: "Fournitures Scolaires", location: "Kinshasa - Ngaliema" },
  { name: "Famille Lokondo", amount: 75, method: "Orange Money", time: "il y a 1h 15m", campaign: "Secours Inondation Masina", location: "Kinshasa - Limete" }
];

const FAQS = [
  {
    q: "Comment sont utilisés les dons reçus par la fondation ?",
    a: "85% de vos dons vont directement au financement des secours d'urgence, repas, kits scolaires et ateliers de formation sur le terrain. 10% servent à la logistique d'acheminement à Kinshasa et 5% sont préservés pour les urgences médicales graves."
  },
  {
    q: "Puis-je faire un don en nature (vêtements, nourriture, livres) ?",
    a: "Oui absolument ! Vous pouvez planifier une collecte ou déposer des fournitures scolaires, sacs de riz, vêtements ou matériel de couture directement à notre bureau d'accueil à la Gombe, Kinshasa."
  },
  {
    q: "Quels sont les moyens de paiement acceptés ?",
    a: "Nous acceptons les paiements Mobile Money locaux (M-Pesa, Orange Money, Airtel Money, Africell), les cartes bancaires internationales (Visa, Mastercard), ainsi que les virements directes."
  },
  {
    q: "Comment devenir bénévole sur le terrain ?",
    a: "Remplissez le formulaire dans la section Contact/Volontariat. Notre équipe vous recontactera sous 48h pour un entretien de bienvenue et vous intégrer dans nos équipes terrain."
  }
];

export default function App() {
  // Refs for Scroll Reset & Click Outside Handlers
  const mainContentRef = useRef<HTMLElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const chatbotRef = useRef<HTMLDivElement>(null);
  const scrollToContactAfterNavRef = useRef(false);
  const isChatbotVisible = false;
  const isTranslatorVisible = false;
  const isPwaDownloadButtonVisible = false;
  const foundationLogoSrc = `${import.meta.env.BASE_URL}assets/aistudio/FB_IMG_1796031051088_a4ef9c6b.jpg`;

  // Online Connectivity Status for PWA
  const isOnline = useOnlineStatus();

  // Navigation State (including Gallery and Admin Page; Contact merged into About)
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'actions' | 'transparency' | 'gallery' | 'faq' | 'profil' | 'historique' | 'carte' | 'stats' | 'reglages' | 'apps' | 'admin'>('home');
  const [partnersList, setPartnersList] = useState<Partner[]>(PARTNERS);

  // Profile Menu Dropdown State
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const navigateToAboutContact = () => {
    if (activeTab === 'about') {
      document.getElementById('about-contact-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    scrollToContactAfterNavRef.current = true;
    setActiveTab('about');
  };

  // 1. Scroll-to-top automatically when page/tab changes (or to embedded contact section)
  useEffect(() => {
    if (activeTab === 'about' && scrollToContactAfterNavRef.current) {
      scrollToContactAfterNavRef.current = false;
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById('about-contact-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      });
      return;
    }
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // 2. Click outside listener to close Profile Menu, Language Dropdown & Chatbot Window
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false);
      }
      if (chatbotRef.current && !chatbotRef.current.contains(event.target as Node)) {
        setIsChatbotOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // User Profile State
  const [userProfile, setUserProfile] = useState({
    name: "Jeancy Mifundu",
    email: "jeancy.mifundu@gmail.com",
    phone: "+243 810 000 000",
    memberId: "BVE-2026-8842",
    memberSince: "Janvier 2026",
    role: "Membre Bienfaiteur & Donateur",
    district: "Kinshasa - Gombe",
    totalDonatedUSD: 150,
    projectsSupportedCount: 4,
    impactBadge: "Parrain d'Or",
    emailAlerts: true,
    whatsappAlerts: true,
    anonymousMode: false
  });

  // User Donation History State
  const [userDonations, setUserDonations] = useState<Array<{
    id: string;
    txId: string;
    date: string;
    amountUSD: number;
    paymentMethod: string;
    operator?: string;
    campaignTitle: string;
    status: 'Confirmé' | 'En cours' | 'Reçu certifié';
  }>>([
    {
      id: '1',
      txId: 'BVE-2026-894102',
      date: '28 Oct 2026',
      amountUSD: 50,
      paymentMethod: 'Mobile Money RDC',
      operator: 'Vodacom M-Pesa',
      campaignTitle: "Opération Sourire & Dignité (Masina)",
      status: 'Confirmé'
    },
    {
      id: '2',
      txId: 'BVE-2026-724190',
      date: '14 Oct 2026',
      amountUSD: 25,
      paymentMethod: 'Mobile Money RDC',
      operator: 'Orange Money',
      campaignTitle: 'Kits Scolaires pour Orphelins (Kimbanseke)',
      status: 'Confirmé'
    },
    {
      id: '3',
      txId: 'BVE-2026-610283',
      date: '02 Sep 2026',
      amountUSD: 75,
      paymentMethod: 'Carte Visa',
      campaignTitle: 'Autonomisation des Femmes (Mont-Ngafula)',
      status: 'Reçu certifié'
    }
  ]);

  // Admin session token held strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Public Campaigns State (synced from secure /api/site-data endpoint)
  const [campaignsList, setCampaignsList] = useState<AdminCampaign[]>(CAMPAIGNS);

  // Public Emergency Alert Banner (synced from secure /api/site-data endpoint)
  const [emergencyAlert, setEmergencyAlert] = useState<AdminEmergencyAlert>({
    active: true,
    text: "🚨 URGENCE NDJILI & MASINA : Inondations récentes — Distribution de vivres et eau potable en cours. Votre soutien sauve des vies !",
    badge: "URGENCE KINSHASA",
    updatedAt: "Aujourd'hui"
  });

  // Monthly Donations Evolution (Recharts BarChart in transparency tab)
  const [monthlyDonations, setMonthlyDonations] = useState<MonthlyDonationPoint[]>(DEFAULT_MONTHLY_DONATIONS);

  // Donor Push Notifications via Service Worker for New Emergencies
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [isUrgencyPushEnabled, setIsUrgencyPushEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    try {
      return Notification.permission === 'granted' && localStorage.getItem('bve_push_optin') !== 'false';
    } catch {
      return Notification.permission === 'granted';
    }
  });
  const [isEnablingPush, setIsEnablingPush] = useState(false);
  const lastEmergencySignatureRef = useRef<string | null>(null);

  const sendEmergencyServiceWorkerNotification = async (
    alertData: AdminEmergencyAlert,
    isTest = false
  ): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;

    const title = isTest
      ? `✅ Alertes Urgence BVE activées — ${alertData.badge || 'Kinshasa'}`
      : `🚨 ${alertData.badge || 'NOUVELLE URGENCE KINSHASA'}`;
    const notifOptions: NotificationOptions = {
      body: alertData.text,
      icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
      badge: `${import.meta.env.BASE_URL}pwa-192x192.png`,
      tag: isTest ? 'bve-urgency-welcome' : 'bve-urgency-alert',
      requireInteraction: true,
      data: { url: import.meta.env.BASE_URL, badge: alertData.badge },
    };

    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if (registration && typeof registration.showNotification === 'function') {
          await registration.showNotification(title, notifOptions);
          return true;
        }
      }
      new Notification(title, notifOptions);
      return true;
    } catch {
      return false;
    }
  };

  const handleEnableEmergencyPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
      setPushPermission('unsupported');
      showToast("Les notifications Service Worker ne sont pas prises en charge sur ce navigateur.");
      return;
    }

    setIsEnablingPush(true);
    try {
      const permission = await Notification.requestPermission();
      setPushPermission(permission);

      if (permission === 'granted') {
        try {
          const registration = await navigator.serviceWorker.ready;
          if (registration?.pushManager) {
            await registration.pushManager.getSubscription().catch(() => null);
          }
          localStorage.setItem('bve_push_optin', 'true');
        } catch {
          // Non-fatal in constrained iframe contexts
        }
        setIsUrgencyPushEnabled(true);
        const sent = await sendEmergencyServiceWorkerNotification(emergencyAlert, true);
        showToast(
          sent
            ? "🔔 Notifications d'urgence activées via le Service Worker !"
            : "🔔 Alertes d'urgence activées sur votre session."
        );
      } else if (permission === 'denied') {
        setIsUrgencyPushEnabled(false);
        showToast("🔕 Autorisation refusée dans le navigateur. Activez les notifications dans les paramètres du site.");
      } else {
        showToast("Demande de notification ignorée.");
      }
    } catch {
      showToast("Impossible d'activer les notifications système dans cet onglet intégré. Ouvrez l'app installée pour recevoir les alertes push.");
    } finally {
      setIsEnablingPush(false);
    }
  };

  const handleToggleEmergencyPush = async () => {
    if (isUrgencyPushEnabled) {
      setIsUrgencyPushEnabled(false);
      try {
        localStorage.setItem('bve_push_optin', 'false');
      } catch {
        // Ignore storage restrictions
      }
      showToast("🔕 Alertes push d'urgence mises en pause.");
      return;
    }
    await handleEnableEmergencyPush();
  };

  // Load sanitized public data through server-side proxy wrapper on mount + poll for new emergencies
  useEffect(() => {
    let active = true;

    const syncPublicSiteData = async (isInitialSync: boolean) => {
      try {
        const data = await callSecureProxy<{
          campaigns?: AdminCampaign[];
          partners?: Partner[];
          emergencyAlert?: AdminEmergencyAlert;
          monthlyDonations?: MonthlyDonationPoint[];
        }>('site-data');
        if (!active || !data) return;

        if (Array.isArray(data.campaigns)) {
          setCampaignsList(data.campaigns);
        }
        if (Array.isArray(data.partners)) {
          setPartnersList(data.partners);
        }
        if (Array.isArray(data.monthlyDonations) && data.monthlyDonations.length > 0) {
          setMonthlyDonations(data.monthlyDonations);
        }
        if (data.emergencyAlert) {
          if (isInitialSync && lastEmergencySignatureRef.current === null) {
            lastEmergencySignatureRef.current = `${data.emergencyAlert.active}:${data.emergencyAlert.badge}:${data.emergencyAlert.text}`;
          }
          setEmergencyAlert(data.emergencyAlert);
        }
      } catch {
        // Static-only hosting fallback uses built-in default public data
      }
    };

    syncPublicSiteData(true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncPublicSiteData(false);
      }
    }, 25000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  // Automatically notify donors via Service Worker when a new active emergency is published
  useEffect(() => {
    const signature = `${emergencyAlert.active}:${emergencyAlert.badge}:${emergencyAlert.text}`;
    if (lastEmergencySignatureRef.current === null) {
      lastEmergencySignatureRef.current = signature;
      return;
    }
    if (signature === lastEmergencySignatureRef.current) return;
    lastEmergencySignatureRef.current = signature;

    if (emergencyAlert.active) {
      showToast(`🚨 ${emergencyAlert.badge || 'NOUVELLE URGENCE'} : ${emergencyAlert.text}`);
      if (isUrgencyPushEnabled && pushPermission === 'granted') {
        void sendEmergencyServiceWorkerNotification(emergencyAlert, false);
      }
    }
  }, [emergencyAlert, isUrgencyPushEnabled, pushPermission]);

  // Donation Modal State
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(null);
  const [donationType, setDonationType] = useState<'ponctuel' | 'mensuel'>('ponctuel');
  const [donationAmount, setDonationAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card' | 'nature'>('mpesa');
  const [mobileOperator, setMobileOperator] = useState<string>('M-Pesa');
  const [donorName, setDonorName] = useState<string>('');
  const [donorPhone, setDonorPhone] = useState<string>('');
  const [donationSuccess, setDonationSuccess] = useState<boolean>(false);
  const [receiptTxId, setReceiptTxId] = useState<string>('');

  // Category & Status Filters & Search Query in Actions tab
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('Toutes');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('Tous');

  // Favorites & View Counters State
  const [favoriteCampaignIds, setFavoriteCampaignIds] = useState<number[]>([1, 2]);
  const [campaignViews, setCampaignViews] = useState<Record<number, number>>({
    1: 1240, 2: 980, 3: 1450, 4: 890, 5: 620, 6: 430
  });
  const [articleViews, setArticleViews] = useState<Record<number, number>>({
    1: 1820, 2: 1140, 3: 950
  });

  const toggleFavoriteCampaign = (id: number, title?: string) => {
    setFavoriteCampaignIds((prev) => {
      const isFav = prev.includes(id);
      if (isFav) {
        showToast(lang === 'FR' ? `💔 "${title || 'Projet'}" retiré de vos favoris` : `💔 Removed from favorites`);
        return prev.filter((favId) => favId !== id);
      } else {
        showToast(lang === 'FR' ? `❤️ "${title || 'Projet'}" ajouté à vos favoris !` : `❤️ Added to favorites!`);
        return [...prev, id];
      }
    });
  };

  const incrementCampaignView = (id: number) => {
    setCampaignViews((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const incrementArticleView = (id: number) => {
    setArticleViews((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  // Testimonials Carousel State
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState<number>(0);
  const [isCarouselPlaying, setIsCarouselPlaying] = useState<boolean>(true);

  // Map Intervention Point Hover State
  const [selectedPointId, setSelectedPointId] = useState<number>(1);

  // News Article Reader Modal State
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  // Campaign Social Share Modal State
  const [shareCampaignModal, setShareCampaignModal] = useState<Campaign | null>(null);

  // Lightbox Photo Gallery State
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null);

  // Annual Report Reader Modal & Year Selection State
  const [isAnnualReportModalOpen, setIsAnnualReportModalOpen] = useState<boolean>(false);
  const [selectedReportYear, setSelectedReportYear] = useState<string>('2025-2026');

  // Animated Counters State for Transparency Tab
  const [animatedDonors, setAnimatedDonors] = useState<number>(0);
  const [animatedAmountUSD, setAnimatedAmountUSD] = useState<number>(0);
  const [animatedProjects, setAnimatedProjects] = useState<number>(0);
  const [animatedMonthlyDonors, setAnimatedMonthlyDonors] = useState<number>(0);

  // Language & Language Dropdown State
  const [lang, setLang] = useState<SupportedLanguage>('FR');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dynamic UI Copy based on active language
  const t = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.FR;
  const extra = EXTRA_TRANSLATIONS[lang] || EXTRA_TRANSLATIONS.FR;

  // Dynamic Translated Cards & Content across all pages
  const currentCampaigns: Campaign[] = useMemo(() => {
    const list = TRANSLATED_CAMPAIGNS[lang] || TRANSLATED_CAMPAIGNS.FR;
    return campaignsList.map(orig => {
      const trans = list.find(item => item.id === orig.id);
      return {
        ...orig,
        title: trans ? trans.title : orig.title,
        category: (trans ? trans.category : orig.category) as any,
        status: (trans ? trans.status : orig.status) as any,
        beneficiaries: trans ? trans.beneficiaries : orig.beneficiaries,
        location: trans ? trans.location : orig.location,
        desc: trans ? trans.desc : orig.desc,
        badge: trans ? trans.badge : orig.badge,
        views: campaignViews[orig.id] ?? orig.views
      };
    });
  }, [lang, campaignViews, campaignsList]);

  const currentNews: NewsArticle[] = useMemo(() => {
    const list = TRANSLATED_NEWS[lang] || TRANSLATED_NEWS.FR;
    return NEWS_ARTICLES.map(orig => {
      const trans = list.find(item => item.id === orig.id);
      return {
        ...orig,
        title: trans ? trans.title : orig.title,
        category: trans ? trans.category : orig.category,
        date: trans ? trans.date : orig.date,
        author: trans ? trans.author : orig.author,
        readTime: trans ? trans.readTime : orig.readTime,
        excerpt: trans ? trans.excerpt : orig.excerpt,
        content: trans ? trans.content : orig.content,
        location: trans ? trans.location : orig.location,
        views: articleViews[orig.id] ?? orig.views
      };
    });
  }, [lang, articleViews]);

  const currentGallery: GalleryPhoto[] = useMemo(() => {
    const list = TRANSLATED_GALLERY[lang] || TRANSLATED_GALLERY.FR;
    return GALLERY_PHOTOS.map(orig => {
      const trans = list.find(item => item.id === orig.id);
      return {
        ...orig,
        title: trans ? trans.title : orig.title,
        category: trans ? trans.category : orig.category,
        location: trans ? trans.location : orig.location,
        description: trans ? trans.description : orig.description
      };
    });
  }, [lang]);

  // Hero Automatic Image Carousel State & Timer
  const [heroCarouselIndex, setHeroCarouselIndex] = useState<number>(0);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);

  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setHeroCarouselIndex(prev => (prev + 1) % currentGallery.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHeroHovered, currentGallery.length]);

  const currentTeam: TeamMember[] = useMemo(() => {
    const list = TRANSLATED_TEAM[lang] || TRANSLATED_TEAM.FR;
    return TEAM_MEMBERS.map((orig, idx) => {
      const trans = list[idx];
      return {
        ...orig,
        role: trans ? trans.role : orig.role,
        bio: trans ? trans.bio : orig.bio
      };
    });
  }, [lang]);

  const currentTestimonials: Testimonial[] = useMemo(() => {
    const list = TRANSLATED_TESTIMONIALS[lang] || TRANSLATED_TESTIMONIALS.FR;
    return TESTIMONIALS.map(orig => {
      const trans = list.find(item => item.id === orig.id);
      return {
        ...orig,
        role: trans ? trans.role : orig.role,
        project: trans ? trans.project : orig.project,
        quote: trans ? trans.quote : orig.quote,
        impactBadge: trans ? trans.impactBadge : orig.impactBadge
      };
    });
  }, [lang]);

  const currentPartners: Partner[] = useMemo(() => {
    const list = TRANSLATED_PARTNERS[lang] || TRANSLATED_PARTNERS.FR;
    return partnersList.map(orig => {
      const trans = list.find(item => item.id === orig.id);
      return {
        ...orig,
        category: trans ? trans.category : orig.category,
        contribution: trans ? trans.contribution : orig.contribution,
        badge: trans ? trans.badge : orig.badge
      };
    });
  }, [lang, partnersList]);

  const currentFaqs = useMemo(() => {
    return TRANSLATED_FAQS[lang] || TRANSLATED_FAQS.FR;
  }, [lang]);

  // Impact Simulator State
  const [simulatedAmount, setSimulatedAmount] = useState<number>(30);

  // Accordion open item state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Newsletter email state on home page
  const [homeNewsletterEmail, setHomeNewsletterEmail] = useState('');
  const [homeNewsletterWhatsapp, setHomeNewsletterWhatsapp] = useState(false);

  // Custom FAQ Question Form State
  const [customFaqName, setCustomFaqName] = useState('');
  const [customFaqContact, setCustomFaqContact] = useState('');
  const [customFaqCategory, setCustomFaqCategory] = useState('Général');
  const [customFaqQuestion, setCustomFaqQuestion] = useState('');
  const [submittedFaqQuestions, setSubmittedFaqQuestions] = useState<Array<{
    id: string;
    name: string;
    category: string;
    question: string;
    date: string;
  }>>([]);

  // Lisa Muska AI Chatbot State
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'lisa'; text: string; time: string }>>([
    {
      sender: 'lisa',
      text: "Bonjour ! 👋 Je suis **Lisa Muska**, l'assistante virtuelle officielle de la Fondation Bien Vivre Ensemble à Kinshasa.\n\nComment puis-je vous guider aujourd'hui ? Que ce soit pour effectuer un don (M-Pesa/Orange/Visa), télécharger votre carte de membre ou découvrir nos actions à Masina, Ndjili et Mont-Ngafula, je suis à votre écoute !",
      time: 'À l\'instant'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatbotTyping, setIsChatbotTyping] = useState(false);

  // Local Lisa Muska knowledge base fallback for static hosts (GitHub Pages)
  const getLocalLisaClientReply = (promptText: string): string => {
    const q = promptText.toLowerCase();
    if (q.includes('don') || q.includes('payer') || q.includes('m-pesa') || q.includes('argent') || q.includes('verser')) {
      return "Bonjour ! 💛 Pour faire un don à la Fondation Bien Vivre Ensemble, vous pouvez cliquer sur le bouton 'Faire un don' en bas de l'écran ou dans le menu.\n\nNous acceptons :\n• **Mobile Money RDC** : M-Pesa, Orange Money, Airtel Money, Africell Money.\n• **Cartes Bancaires** : Visa, Mastercard.\n• **Dons en nature** (vêtements, riz, cahiers) à notre siège d'accueil à Kinshasa (Gombe).\n\nSachez que **85% de votre don** va directement aux actions de terrain auprès des familles kinoises !";
    }
    if (q.includes('carte') || q.includes('membre') || q.includes('profil') || q.includes('qr')) {
      return "Bonjour ! 🆔 Vous pouvez consulter votre **Carte de Membre Numérique Officielle (BVE-2026-8842)** en cliquant sur l'icône de votre profil en haut à droite, puis sur *'Ma carte de membre'*.\n\nElle comporte votre QR Code unique, votre statut de bienfaiteur, et vous pouvez la télécharger au format PDF ou l'imprimer directement !";
    }
    if (q.includes('rapport') || q.includes('pdf') || q.includes('bilan') || q.includes('transparence') || q.includes('budget')) {
      return "Bonjour ! 📊 La transparence est notre priorité fondamentale.\n\nDans l'onglet **'Transparence & Bilan'**, vous pouvez :\n1. Suivre les statistiques de générosité en temps réel.\n2. Consulter la carte stylisée des quartiers d'intervention à Kinshasa.\n3. **Télécharger le Rapport Annuel Officiel Certifié au format PDF** (avec l'audit complet des dépenses).";
    }
    if (q.includes('bénévole') || q.includes('volontaire') || q.includes('rejoindre') || q.includes('contact') || q.includes('adresse')) {
      return "Bonjour ! 🤝 Nous serions ravis de vous compter parmi nos volontaires sur le terrain à Kinshasa !\n\nRendez-vous dans l'onglet **'Contact & Volontariat'** pour remplir notre formulaire. Notre siège est situé sur l'Avenue de la Justice, Commune de la Gombe. Vous pouvez aussi nous joindre au **+243 810 000 000**.";
    }
    if (q.includes('projet') || q.includes('action') || q.includes('commune') || q.includes('kinshasa') || q.includes('femme') || q.includes('orphelin')) {
      return "Bonjour ! 🌍 La fondation intervient activement dans 8 communes de Kinshasa :\n• **Masina & Ndjili** : Secours d'urgence & distributions alimentaires.\n• **Mont-Ngafula** : Ateliers d'autonomisation des femmes en couture et artisanat.\n• **Bumbu & Selembao** : Caravanes médicales gratuites et dépistage.\n• **Kimbanseke** : Parrainage d'orphelins et kits scolaires.\n• **Maluku** : Projets de forages solaires d'eau potable.\n\nRetrouvez tous les détails dans l'onglet **'Nos Actions'** !";
    }
    return "Bonjour ! Je suis **Lisa Muska**, l'assistante virtuelle de la Fondation Bien Vivre Ensemble. 💛\n\nJe suis là pour vous accompagner ! Que souhaitez-vous savoir ?\n• Comment faire un don M-Pesa ou Visa ?\n• Quels sont nos projets actuels à Kinshasa ?\n• Comment télécharger votre rapport annuel PDF ou votre carte de membre ?\n\nN'hésitez pas également à poser votre question spécifique dans l'onglet **FAQ** !";
  };

  // Send Message Handler for Lisa Muska Chatbot
  const handleSendChatMessage = async (presetText?: string) => {
    const messageToSend = presetText || chatInput;
    if (!messageToSend.trim() || isChatbotTyping) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user' as const, text: messageToSend.trim(), time: timeStr };
    
    setChatMessages((prev) => [...prev, userMsg]);
    if (!presetText) setChatInput('');
    setIsChatbotTyping(true);

    try {
      const data = await callSecureProxy<{ reply?: string }>('chat', {
        payload: {
          message: messageToSend.trim(),
          history: chatMessages,
        },
      });
      const lisaMsg = {
        sender: 'lisa' as const,
        text: data.reply || getLocalLisaClientReply(messageToSend),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, lisaMsg]);
    } catch {
      // Automatic fallback to local Lisa Muska knowledge base (works on GitHub Pages without server)
      const fallbackReply = getLocalLisaClientReply(messageToSend);
      const lisaMsg = {
        sender: 'lisa' as const,
        text: fallbackReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, lisaMsg]);
    } finally {
      setIsChatbotTyping(false);
    }
  };

  // Auto-advance Testimonials Carousel
  useEffect(() => {
    if (!isCarouselPlaying) return;
    const timer = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isCarouselPlaying]);

  // Smooth Increment Counter Effect when Transparency tab is active
  useEffect(() => {
    if (activeTab !== 'transparency') return;

    let startTimestamp: number | null = null;
    const duration = 1800; // ms
    const targetDonors = 2840;
    const targetUSD = 142500;
    const targetProjects = 24;
    const targetMonthly = 390;

    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      setAnimatedDonors(Math.floor(easeOut * targetDonors));
      setAnimatedAmountUSD(Math.floor(easeOut * targetUSD));
      setAnimatedProjects(Math.floor(easeOut * targetProjects));
      setAnimatedMonthlyDonors(Math.floor(easeOut * targetMonthly));

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [activeTab]);

  const nextTestimonial = () => {
    setCurrentTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonialIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const nextLightboxPhoto = () => {
    if (lightboxPhotoIndex === null) return;
    setLightboxPhotoIndex((lightboxPhotoIndex + 1) % GALLERY_PHOTOS.length);
  };

  const prevLightboxPhoto = () => {
    if (lightboxPhotoIndex === null) return;
    setLightboxPhotoIndex((lightboxPhotoIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
  };

  // Trigger Toast Notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Safe external link navigation without window.open
  const openExternalShareUrl = (shareUrl: string) => {
    const anchor = document.createElement('a');
    anchor.href = shareUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  // UNIVERSAL SOCIAL SHARE HANDLER FOR WHATSAPP, FACEBOOK, TWITTER/X, LINKEDIN, INSTAGRAM, TIKTOK
  const handleSocialShare = (
    platform: 'whatsapp' | 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'tiktok' | 'copy',
    title: string,
    summary: string,
    url: string = window.location.href
  ) => {
    const fullText = `[Fondation Bien Vivre Ensemble - Kinshasa RDC]\n\n${title}\n${summary}`;

    switch (platform) {
      case 'whatsapp':
        openExternalShareUrl(`https://api.whatsapp.com/send?text=${encodeURIComponent(fullText + '\n' + url)}`);
        break;
      case 'facebook':
        openExternalShareUrl(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(fullText)}`);
        break;
      case 'twitter':
        openExternalShareUrl(`https://twitter.com/intent/tweet?text=${encodeURIComponent(fullText)}&url=${encodeURIComponent(url)}`);
        break;
      case 'linkedin':
        openExternalShareUrl(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
        break;
      case 'instagram':
        navigator.clipboard?.writeText(`${fullText}\n${url}`);
        showToast(lang === 'FR' ? "📸 Lien copié ! Collez-le dans votre Story ou Bio Instagram." : "📸 Link copied for Instagram!");
        break;
      case 'tiktok':
        navigator.clipboard?.writeText(`${fullText}\n${url}`);
        showToast(lang === 'FR' ? "🎵 Lien copié ! Collez-le dans votre vidéo ou profil TikTok." : "🎵 Link copied for TikTok!");
        break;
      case 'copy':
        navigator.clipboard?.writeText(`${fullText}\n${url}`);
        showToast(lang === 'FR' ? "🔗 Lien de partage copié dans le presse-papier !" : "🔗 Link copied to clipboard!");
        break;
    }
  };

  // GENERATE COMPLETE ANNUAL REPORT PDF FUNCTION USING jsPDF
  const generateAnnualReportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // --- PAGE 1: HEADER & EXECUTIVE SUMMARY ---
      doc.setFillColor(6, 78, 59); // blue-900
      doc.rect(0, 0, 210, 32, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(15);
      doc.setFont('helvetica', 'bold');
      doc.text("FONDATION BIEN VIVRE ENSEMBLE (RDC)", 14, 14);
      
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`Rapport Annuel d'Activités & Bilan Financier Certifié ${selectedReportYear}`, 14, 22);
      doc.text("Organisation Non Gouvernementale • Siège social: Kinshasa - Gombe", 14, 27);

      doc.setFillColor(245, 158, 11); // amber-500
      doc.rect(14, 36, 182, 8, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text(`RÉF: BVE-REP-${selectedReportYear} • DOCUMENT OFFICIEL AUDITÉ • PUBLICATION TRANSPARENCE`, 18, 41.5);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text("1. MOT DU PRÉSIDENT ET BREF RÉSUMÉ EXÉCUTIF", 14, 52);

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      const summaryText = `L'exercice ${selectedReportYear} a été marqué par un déploiement massif de nos équipes sur le terrain à Kinshasa. Grâce à la générosité constante de 2,840+ donateurs uniques et au soutien de nos partenaires RSE (Rawbank, Vodacom Congo, Pharmakina, EquityBCDC), la Fondation a mobilisé $142,500 USD entièrement investis dans les secours alimentaires d'urgence, l'éducation des orphelins, la formation professionnelle des mères célibataires et l'accès gratuit aux soins de santé à Bumbu et Masina.`;
      const splitSummary = doc.splitTextToSize(summaryText, 182);
      doc.text(splitSummary, 14, 58);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text("2. CHIFFRES CLÉS ET INDICATEURS D'IMPACT TERRAIN", 14, 82);

      doc.setFillColor(30, 41, 59); // slate-800
      doc.rect(14, 87, 182, 7.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.5);
      doc.text("Pôle d'Action / Domaine", 18, 92);
      doc.text("Réalisation 2025-2026", 110, 92);
      doc.text("Taux de Réalisation", 160, 92);

      const tableData = [
        ["Total des Fonds Collectés", "$142,500.00 USD", "100% (+15% vs Obj)"],
        ["Nombre de Donateurs Uniques", "2,840 Donateurs", "100% Atteint"],
        ["Familles Secourues (Vivres & Hygiène)", "1,450+ Familles à Masina & Ndjili", "100% Réussi"],
        ["Repas Chauds & Colis Alimentaires", "8,200 Repas distribués", "100% Réussi"],
        ["Femmes Autonomisées (Couture & Business)", "120 Diplômées à Mont-Ngafula", "100% Réussi"],
        ["Kits Scolaires pour Orphelins", "500 Kits complets à Kimbanseke", "100% Réussi"],
        ["Consultations Médicales Gratuites", "820 Patients pris en charge à Bumbu", "100% Réussi"],
        ["Forage d'Eau Potable Solaire", "1 Puits pilote à Maluku", "80% En cours"]
      ];

      let currentY = 94.5;
      tableData.forEach((row, idx) => {
        doc.setFillColor(idx % 2 === 0 ? 248 : 241, idx % 2 === 0 ? 250 : 245, idx % 2 === 0 ? 252 : 249);
        doc.rect(14, currentY, 182, 6.5, 'F');
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(row[0], 18, currentY + 4.5);
        doc.setFont('helvetica', 'normal');
        doc.text(row[1], 110, currentY + 4.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 185, 129);
        doc.text(row[2], 160, currentY + 4.5);
        currentY += 6.5;
      });

      currentY += 8;
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text("3. AUDIT FINANCIER & RÉPARTITION DE VOS DONS", 14, currentY);

      currentY += 6;
      doc.setFillColor(16, 185, 129); doc.rect(14, currentY, 5, 5, 'F');
      doc.setFontSize(8.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(15, 23, 42);
      doc.text("85% ($121,125 USD) — Actions Directes Terrain (Kits, Bourses, Vivres, Médicaments)", 22, currentY + 4);

      currentY += 6;
      doc.setFillColor(245, 158, 11); doc.rect(14, currentY, 5, 5, 'F');
      doc.setFontSize(8.5); doc.setFont('helvetica', 'bold');
      doc.text("10% ($14,250 USD)  — Logistique, Transport local & Acheminement à Kinshasa", 22, currentY + 4);

      currentY += 6;
      doc.setFillColor(59, 130, 246); doc.rect(14, currentY, 5, 5, 'F');
      doc.setFontSize(8.5); doc.setFont('helvetica', 'bold');
      doc.text("5%  ($7,125 USD)   — Réserve d'Urgence Sanitaire et Humanitaire", 22, currentY + 4);

      currentY += 10;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text("4. COMMUNES D'INTERVENTION A KINSHASA", 14, currentY);

      currentY += 5;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text("• Tshangu (Masina, Ndjili, Kimbanseke) : Distribution d'urgence de vivres & kits scolaires.", 18, currentY);
      currentY += 4.5;
      doc.text("• Mont-Amba (Mont-Ngafula) : Centre de formation en artisanat & confection vestimentaire.", 18, currentY);
      currentY += 4.5;
      doc.text("• Funa (Bumbu & Selembao) : Cliniques mobiles & consultations médicales gratuites.", 18, currentY);
      currentY += 4.5;
      doc.text("• Lukunga (Gombe) : Bureau de coordination, tri des dons en nature et accueil des bénévoles.", 18, currentY);

      doc.setLineWidth(0.4);
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 258, 196, 258);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text("Rapport certifié conforme par le Conseil d'Administration de la Fondation Bien Vivre Ensemble (RDC).", 14, 263);
      doc.text("Contact : contact@bienvivreensemble.org • Tél : +243 810 000 000 • Adresse: Av. de la Justice, Gombe, Kinshasa", 14, 268);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(6, 78, 59);
      doc.text("Jean-Marc KABUE", 152, 263);
      doc.text("Président & Fondateur", 152, 268);

      doc.save(`Rapport_Annuel_Fondation_Bien_Vivre_Ensemble_${selectedReportYear}.pdf`);
      showToast(lang === 'FR' 
        ? `📄 Rapport annuel ${selectedReportYear} téléchargé au format PDF !` 
        : `📄 Annual report ${selectedReportYear} downloaded in PDF format!`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'FR' ? "📄 Génération du rapport PDF en cours..." : "📄 Generating PDF report...");
    }
  };

  // Handle Donation Submission (persists securely via /api/donations with static fallback)
  const handleDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = customAmount ? parseFloat(customAmount) : donationAmount;
    if (paymentMethod !== 'nature' && (!finalAmount || !Number.isFinite(finalAmount) || finalAmount <= 0)) {
      showToast(lang === 'FR' ? "Veuillez sélectionner ou entrer un montant valide." : "Please select or enter a valid amount.");
      return;
    }

    const methodLabel =
      paymentMethod === 'mpesa'
        ? `${mobileOperator} Mobile Money`
        : paymentMethod === 'card'
        ? 'Carte Visa/Mastercard'
        : 'Don en Nature';

    const targetCampaignName = selectedCampaignId
      ? campaignsList.find((c) => c.id === selectedCampaignId)?.title || "Fonds Général D'Urgence"
      : "Fonds Général D'Urgence";

    let confirmedTxId = 'BVE-' + Math.floor(100000 + Math.random() * 900000);
    let confirmedDate = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    let serverSynced = false;

    try {
      const data = await callSecureProxy<{
        receipt?: { txId?: string; date?: string };
        campaigns?: AdminCampaign[];
        monthlyDonations?: MonthlyDonationPoint[];
      }>('donations', {
        payload: {
          donorName: donorName.trim() || userProfile.name,
          email: userProfile.email,
          phone: donorPhone.trim() || userProfile.phone,
          amountUSD: finalAmount || 0,
          paymentMethod: methodLabel,
          operator: paymentMethod === 'mpesa' ? mobileOperator : undefined,
          campaignId: selectedCampaignId,
        },
      });
      if (data?.receipt?.txId) {
        confirmedTxId = data.receipt.txId;
        confirmedDate = data.receipt.date || confirmedDate;
      }
      if (Array.isArray(data?.campaigns)) {
        setCampaignsList(data.campaigns);
        serverSynced = true;
      }
      if (Array.isArray(data?.monthlyDonations) && data.monthlyDonations.length > 0) {
        setMonthlyDonations(data.monthlyDonations);
      }
    } catch {
      // Graceful fallback for static-only hosting
    }

    setReceiptTxId(confirmedTxId);
    setDonationSuccess(true);

    const newDonationItem = {
      id: String(Date.now()),
      txId: confirmedTxId,
      date: confirmedDate,
      amountUSD: finalAmount || 0,
      paymentMethod: methodLabel,
      operator: paymentMethod === 'mpesa' ? mobileOperator : undefined,
      campaignTitle: targetCampaignName,
      status: 'Confirmé' as const,
    };

    setUserDonations((prev) => [newDonationItem, ...prev]);

    if (!serverSynced && selectedCampaignId && finalAmount) {
      setCampaignsList((prev) =>
        prev.map((c) => (c.id === selectedCampaignId ? { ...c, raised: c.raised + finalAmount } : c))
      );
    }

    setUserProfile((prev) => ({
      ...prev,
      totalDonatedUSD: prev.totalDonatedUSD + (finalAmount || 0),
      projectsSupportedCount: prev.projectsSupportedCount + 1,
    }));
  };

  const resetDonation = () => {
    setDonationSuccess(false);
    setIsDonateModalOpen(false);
    setSelectedCampaignId(null);
    showToast(lang === 'FR' 
      ? "🎉 Merci infiniment ! Votre don renforce notre impact sur le terrain."
      : "🎉 Thank you so much! Your donation powers our impact on the ground.");
  };

  // Helper for calculated active amount
  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : donationAmount;

  // Filtered campaigns list with search query, category, status filter & favorites
  const filteredCampaigns = currentCampaigns.filter((c) => {
    const orig = campaignsList.find(origItem => origItem.id === c.id);
    const matchesCategory = selectedCategoryFilter === 'Toutes' || 
      c.category === selectedCategoryFilter || 
      (orig && orig.category === selectedCategoryFilter);
    
    let matchesStatus = true;
    if (selectedStatusFilter === 'Favoris') {
      matchesStatus = favoriteCampaignIds.includes(c.id);
    } else if (selectedStatusFilter !== 'Tous') {
      matchesStatus = Boolean(c.status === selectedStatusFilter || (orig && orig.status === selectedStatusFilter));
    }
    
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q || (
      c.title.toLowerCase().includes(q) ||
      c.desc.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.badge.toLowerCase().includes(q) ||
      (orig && (
        orig.title.toLowerCase().includes(q) ||
        orig.desc.toLowerCase().includes(q) ||
        orig.location.toLowerCase().includes(q)
      ))
    );

    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Selected map intervention point
  const activePoint = INTERVENTION_POINTS.find(p => p.id === selectedPointId) || INTERVENTION_POINTS[0];

  // Render full profile pages (Mon Profil, Historique, Carte, Stats, Réglages)
  const renderProfilePage = () => {
    return (
      <div className="px-6 py-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
        
        {/* Header Profile Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-300 text-slate-950 font-black flex items-center justify-center text-xl shadow-lg">
              JM
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                {userProfile.name}
              </h1>
              <p className="text-xs text-amber-400 font-bold flex items-center gap-2 mt-0.5">
                <span>{userProfile.role}</span>
                <span>•</span>
                <span className="font-mono text-blue-400">{userProfile.memberId}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('home')}
            className="self-start sm:self-center py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition"
          >
            ← {t.navHome}
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800 overflow-x-auto shadow-md">
          {[
            { id: 'profil', label: t.profileMyProfile, icon: User },
            { id: 'historique', label: t.profileHistory, icon: Activity },
            { id: 'carte', label: t.profileCard, icon: CreditCard },
            { id: 'stats', label: t.profileStats, icon: BarChart3 },
            { id: 'reglages', label: t.profileSettings, icon: Settings },
            { id: 'apps', label: 'Télécharger Apps', icon: Download }
          ].map((tabItem) => {
            const IconComp = tabItem.icon;
            const isActive = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                onClick={() => setActiveTab(tabItem.id as any)}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition whitespace-nowrap ${
                  isActive 
                    ? 'bg-amber-400 text-slate-950 shadow-lg' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <IconComp className="w-4 h-4" />
                <span>{tabItem.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content 1: Mon Profil */}
        {activeTab === 'profil' && (
          <div className="space-y-6 bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <UserCheck className="w-5 h-5 text-blue-400" />
              <span>Informations Personnelles</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-400">Nom Complet</label>
                <input 
                  type="text" 
                  value={userProfile.name}
                  onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400">Adresse Email</label>
                <input 
                  type="email" 
                  value={userProfile.email}
                  onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400">Numéro WhatsApp / Téléphone</label>
                <input 
                  type="text" 
                  value={userProfile.phone}
                  onChange={(e) => setUserProfile({...userProfile, phone: e.target.value})}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400">Commune de Résidence (Kinshasa)</label>
                <input 
                  type="text" 
                  value={userProfile.district}
                  onChange={(e) => setUserProfile({...userProfile, district: e.target.value})}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => showToast(lang === 'FR' ? "💾 Profil mis à jour avec succès !" : "💾 Profile updated successfully!")}
                className="py-3 px-6 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow transition"
              >
                Sauvegarder les modifications
              </button>
            </div>
          </div>
        )}

        {/* Tab Content 2: Historique des Dons */}
        {activeTab === 'historique' && (
          <div className="space-y-6 bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Activity className="w-5 h-5 text-blue-400" />
              <span>Historique Détaillé des Transactions</span>
            </h3>

            <div className="space-y-3">
              {userDonations.map((don) => (
                <div key={don.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 font-black flex items-center justify-center shrink-0 border border-blue-500/30">
                      ${don.amountUSD}
                    </div>
                    <div>
                      <div className="font-extrabold text-white">{don.campaignTitle}</div>
                      <div className="text-[11px] text-slate-400">{don.date} • {don.paymentMethod} {don.operator ? `(${don.operator})` : ''} • Réf: {don.txId}</div>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                    don.status === 'Confirmé' || don.status === 'Reçu certifié' ? 'bg-blue-950 text-blue-400 border-blue-700/60' : 'bg-amber-950 text-amber-400 border-amber-700/60'
                  }`}>
                    {don.status} ✅
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content 3: Ma Carte de Membre */}
        {activeTab === 'carte' && (
          <div className="space-y-6 bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <CreditCard className="w-5 h-5 text-amber-400" />
              <span>Carte Officielle de Membre Actif</span>
            </h3>

            <div className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 rounded-3xl p-6 sm:p-7 border-2 border-amber-400/60 shadow-2xl overflow-hidden space-y-6 text-white max-w-lg mx-auto">
              <div className="flex items-center justify-between border-b border-blue-800/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center shadow">
                    <Heart className="w-5 h-5 fill-slate-950" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold tracking-tight text-white block">BIEN VIVRE ENSEMBLE</span>
                    <span className="text-[9px] text-amber-300 font-semibold block uppercase">Kinshasa RDC</span>
                  </div>
                </div>
                <span className="text-[10px] font-black bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/40">
                  MEMBRE VIP
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-24 rounded-2xl bg-slate-800 border-2 border-amber-400/50 overflow-hidden shrink-0 flex items-center justify-center font-black text-2xl text-amber-400">
                  JM
                </div>
                <div className="space-y-1.5 overflow-hidden">
                  <h4 className="font-black text-base text-white truncate">{userProfile.name}</h4>
                  <p className="text-xs text-amber-300 font-mono font-bold">{userProfile.memberId}</p>
                  <p className="text-[11px] text-blue-200">Commune: {userProfile.district}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-blue-800/80 flex items-center justify-between text-[11px] text-blue-200/90 font-mono">
                <span>Adhésion: <strong>{userProfile.memberSince}</strong></span>
                <span className="text-amber-400 font-bold">{userProfile.impactBadge}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => showToast(lang === 'FR' ? "📥 Carte de membre téléchargée en haute résolution !" : "📥 Member card downloaded!")}
                className="py-3 px-6 bg-blue-700 hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition shadow"
              >
                <Download className="w-4 h-4" />
                <span>{t.profileDownloadCard}</span>
              </button>
              <button
                onClick={() => showToast(lang === 'FR' ? "🖨️ Module d'impression prêt !" : "🖨️ Print modal ready!")}
                className="py-3 px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-2 transition border border-slate-700"
              >
                <Printer className="w-4 h-4" />
                <span>{t.profilePrintCard}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab Content 4: Statistiques */}
        {activeTab === 'stats' && (
          <div className="space-y-6 bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span>Statistiques Individuelles & Impact</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-2">
                <DollarSign className="w-6 h-6 text-blue-400 mx-auto" />
                <div className="text-2xl font-black text-blue-400 tabular-nums">${userProfile.totalDonatedUSD} USD</div>
                <div className="text-xs text-slate-400 font-semibold">{t.profileTotalDonated}</div>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-2">
                <Award className="w-6 h-6 text-amber-400 mx-auto" />
                <div className="text-2xl font-black text-white tabular-nums">{userProfile.projectsSupportedCount}</div>
                <div className="text-xs text-slate-400 font-semibold">{t.profileProjectsSupported}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content 5: Réglages */}
        {activeTab === 'reglages' && (
          <div className="space-y-6 bg-slate-900/90 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Settings className="w-5 h-5 text-purple-400" />
              <span>Réglages & Préférences du Compte</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950 border border-blue-500/30">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-white">Alertes d'Urgence Push (Service Worker)</h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isUrgencyPushEnabled && pushPermission === 'granted'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : pushPermission === 'denied'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {isUrgencyPushEnabled && pushPermission === 'granted'
                        ? 'Actives'
                        : pushPermission === 'denied'
                        ? 'Bloquées'
                        : pushPermission === 'unsupported'
                        ? 'Non supporté'
                        : 'Inactives'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Recevez une notification instantanée via le Service Worker PWA dès qu'une nouvelle urgence humanitaire est publiée à Kinshasa.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isUrgencyPushEnabled && pushPermission === 'granted' && (
                    <button
                      type="button"
                      onClick={() => void sendEmergencyServiceWorkerNotification(emergencyAlert, true)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] transition cursor-pointer"
                    >
                      Tester
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isEnablingPush || pushPermission === 'unsupported'}
                    onClick={() => void handleToggleEmergencyPush()}
                    className={`px-3.5 py-2 rounded-xl font-bold text-[11px] transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      isUrgencyPushEnabled && pushPermission === 'granted'
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>
                      {isEnablingPush
                        ? 'Activation...'
                        : isUrgencyPushEnabled && pushPermission === 'granted'
                        ? 'Désactiver'
                        : 'Activer'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div>
                  <h4 className="font-extrabold text-white">Notifications WhatsApp & SMS</h4>
                  <p className="text-[11px] text-slate-400">Recevoir les alertes d'urgence et reçus directement sur WhatsApp</p>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-amber-400 rounded cursor-pointer" />
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div>
                  <h4 className="font-extrabold text-white">Bulletin Mensuel d'Impact</h4>
                  <p className="text-[11px] text-slate-400">Recevoir le rapport financier et les nouvelles du terrain par email</p>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-amber-400 rounded cursor-pointer" />
              </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => showToast(lang === 'FR' ? "⚙️ Réglages sauvegardés !" : "⚙️ Settings saved!")}
                className="py-3 px-6 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow transition"
              >
                Enregistrer les préférences
              </button>
            </div>
          </div>
        )}

        {/* Tab Content 6: Télécharger Apps */}
        {activeTab === 'apps' && <AppDownloadPage onToast={showToast} />}

      </div>
    );
  };

  // Helper for fallback image handling
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1532629345422-7515f3d16bb0?auto=format&fit=crop&q=80&w=800";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-blue-500 selection:text-white flex flex-col w-full">
      
      {/* --- TOAST NOTIFICATION --- */}
      {toastMessage && (
        <div className="fixed top-5 z-50 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-blue-500/50 flex items-center gap-3 animate-bounce max-w-md w-11/12">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Offline Connectivity Notification for PWA */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-2xl border border-amber-300 animate-pulse">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-950" />
          <span>Mode Hors-Ligne — Données et reçus enregistrés localement.</span>
        </div>
      )}

      {/* --- EMERGENCY ALERT BANNER (ACTIVÉE EN DIRECT DEPUIS L'ADMINISTRATION) --- */}
      {emergencyAlert.active && (
        <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white px-4 py-2 text-xs font-medium border-b border-blue-500/30 shadow-md">
          <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 shrink-0 animate-pulse">
                {emergencyAlert.badge || 'URGENCE KINSHASA'}
              </span>
              <span className="truncate text-xs font-medium">{emergencyAlert.text}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pushPermission !== 'unsupported' && (
                <button
                  onClick={() => void handleToggleEmergencyPush()}
                  disabled={isEnablingPush}
                  className={`shrink-0 px-2.5 py-1 rounded-lg font-bold text-[11px] border transition flex items-center gap-1.5 cursor-pointer ${
                    isUrgencyPushEnabled && pushPermission === 'granted'
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                      : 'bg-blue-900/70 border-blue-400/40 text-blue-100 hover:bg-blue-800'
                  }`}
                  title="Recevoir les alertes d'urgence via notifications push"
                >
                  {isUrgencyPushEnabled && pushPermission === 'granted' ? (
                    <BellRing className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span className="hidden sm:inline">
                    {isUrgencyPushEnabled && pushPermission === 'granted' ? 'Alertes Push Actives' : 'Alertes Push'}
                  </span>
                </button>
              )}
              <button
                onClick={() => {
                  setSelectedCampaignId(null);
                  setIsDonateModalOpen(true);
                }}
                className="shrink-0 px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] rounded-lg shadow transition self-start sm:self-auto cursor-pointer"
              >
                Soutenir l'urgence →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MAIN APPLICATION FULL SCREEN CONTAINER --- */}
      <div className="w-full min-h-screen bg-slate-900 shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* --- HEADER NAVBAR --- */}
        <header className="sticky top-0 z-40 bg-blue-950/95 text-white backdrop-blur-md border-b border-blue-900/80 transition-all">
          <div className="px-4 py-3.5 flex items-center justify-between max-w-6xl mx-auto">
            
            {/* Logo */}
            <div 
              onClick={() => setActiveTab('home')} 
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-xl bg-white p-0.5 flex items-center justify-center shadow-lg overflow-hidden border border-amber-400/60 group-hover:scale-105 transition-transform shrink-0">
                <img
                  src={foundationLogoSrc}
                  alt="Logo ONG Bien Vivre Ensemble"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base sm:text-lg tracking-tight leading-tight text-white flex items-center gap-1">
                  BIEN VIVRE <span className="text-amber-400">ENSEMBLE</span>
                </span>
                <span className="text-[10px] text-blue-300/80 font-medium tracking-widest uppercase">
                  {t.subTagline}
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 bg-blue-900/60 p-1.5 rounded-full border border-blue-700/50">
              {[
                { id: 'home', label: t.navHome },
                { id: 'actions', label: t.navActions },
                { id: 'transparency', label: t.navTransparency },
                { id: 'gallery', label: lang === 'FR' ? 'Galerie' : 'Gallery' },
                { id: 'about', label: t.navAbout },
                { id: 'faq', label: t.navFaq }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                    activeTab === item.id 
                      ? 'bg-amber-400 text-slate-950 shadow-md font-bold' 
                      : 'text-blue-100 hover:text-white hover:bg-blue-800/60'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {adminToken && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'admin' 
                      ? 'bg-amber-400 text-slate-950 shadow-md font-bold' 
                      : 'text-amber-300 hover:text-white hover:bg-blue-800/60'
                  }`}
                  title="Tableau de bord administrateur"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </button>
              )}
            </nav>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2 relative">
              
              {/* 🌐 MULTI-LANGUAGE TRANSLATOR DROPDOWN (MASQUÉ) */}
              {isTranslatorVisible && (
                <div className="relative" ref={langMenuRef}>
                  <button 
                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                    className={`text-xs font-extrabold px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition ${
                      isLangMenuOpen
                        ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-400/30'
                        : 'bg-blue-900/80 hover:bg-blue-800 text-blue-100 border-blue-700/50'
                    }`}
                    title="Sélectionnez la langue / Pona monoko / Chagua lugha"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{LANGUAGES.find(l => l.id === lang)?.flag} {lang}</span>
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isLangMenuOpen && (
                    <div className="absolute right-0 top-12 w-64 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 mb-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 block">
                          Traducteur / Lipapolo
                        </span>
                        <span className="text-[11px] text-slate-300 font-semibold block mt-0.5">
                          {LANGUAGES.length} Langues Disponibles :
                        </span>
                      </div>

                      <div className="max-h-72 overflow-y-auto space-y-1">
                        {LANGUAGES.map((item) => {
                          const isCurrent = lang === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setLang(item.id);
                                setIsLangMenuOpen(false);
                                showToast(`🌐 ${item.flag} ${item.native} (${item.label})`);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition text-left ${
                                isCurrent
                                  ? 'bg-amber-400 text-slate-950 font-black shadow'
                                  : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="text-base leading-none">{item.flag}</span>
                                <div>
                                  <span className="block leading-snug">{item.native}</span>
                                  <span className={`text-[9px] block ${isCurrent ? 'text-slate-800 font-semibold' : 'text-slate-400 font-normal'}`}>
                                    {item.region}
                                  </span>
                                </div>
                              </div>
                              {isCurrent && <Check className="w-4 h-4 shrink-0 stroke-[3]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 📲 PWA Download & Install Button (MASQUÉ) */}
              {isPwaDownloadButtonVisible && (
                <>
                  <div className="hidden sm:block">
                    <PWAInstallButton variant="primary" />
                  </div>
                  <div className="sm:hidden">
                    <PWAInstallButton variant="compact" />
                  </div>
                </>
              )}

              <button
                onClick={() => {
                  setSelectedCampaignId(null);
                  setIsDonateModalOpen(true);
                }}
                className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-extrabold shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <HandHeart className="w-4 h-4 fill-slate-950/20" />
                <span>{t.donateButton}</span>
              </button>

              {/* 👤 PROFIL USER ICON & DROPDOWN TRIGGER */}
              <div className="relative" ref={profileMenuRef}>
                <button 
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition-all ${
                    isProfileMenuOpen 
                      ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-400/40' 
                      : 'bg-blue-900/80 hover:bg-blue-800 text-blue-100 border-blue-700/60'
                  }`}
                  title="Menu Mon Profil & Membre"
                >
                  <div className="relative">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-400 to-amber-300 text-slate-950 flex items-center justify-center font-black text-xs shadow">
                      JM
                    </div>
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-blue-400 ring-2 ring-blue-950"></span>
                  </div>
                  <span className="hidden sm:inline text-xs font-bold">{userProfile.name.split(' ')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* 📜 DROPDOWN MENU DÉROULANT DU PROFIL */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-12 w-64 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-100">
                    
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow">
                          JM
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-extrabold text-xs text-white truncate">{userProfile.name}</h4>
                          <span className="text-[10px] text-amber-300 font-semibold block truncate">{userProfile.role}</span>
                        </div>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>ID Membre:</span>
                        <span className="font-bold text-blue-400">{userProfile.memberId}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('profil');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                      >
                        <User className="w-4 h-4 text-blue-400" />
                        <span>{t.profileMyProfile}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('historique');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                      >
                        <Activity className="w-4 h-4 text-blue-400" />
                        <span>{t.profileHistory}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('carte');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                      >
                        <CreditCard className="w-4 h-4 text-amber-400" />
                        <span>{t.profileCard}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('stats');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                      >
                        <BarChart3 className="w-4 h-4 text-blue-400" />
                        <span>{t.profileStats}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('reglages');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                      >
                        <Settings className="w-4 h-4 text-purple-400" />
                        <span>{t.profileSettings}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('apps');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-blue-300 hover:text-white hover:bg-slate-800 transition border border-blue-500/20 bg-blue-500/5"
                      >
                        <Download className="w-4 h-4 text-blue-400" />
                        <span>Télécharger Apps</span>
                      </button>

                      {/* Espace Administrateur Link */}
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setActiveTab('admin');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-amber-300 hover:text-white hover:bg-slate-800 transition border border-amber-400/20 bg-amber-400/5 mt-1"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        <span>Espace Administrateur</span>
                      </button>
                    </div>

                    <div className="pt-2 mt-2 border-t border-slate-800">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          showToast(lang === 'FR' ? "🔒 Session sécurisée" : "🔒 Session secured");
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[11px] font-bold text-slate-400 hover:text-blue-400 hover:bg-blue-950/30 transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t.profileLogout}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </header>

        {/* --- MAIN DYNAMIC CONTENT SCREEN --- */}
        <main ref={mainContentRef} className="flex-1 overflow-y-auto pb-24 md:pb-12 bg-slate-950 text-slate-100">

          {/* PROFILE PAGES */}
          {['profil', 'historique', 'carte', 'stats', 'reglages', 'apps'].includes(activeTab) && renderProfilePage()}

          {/* TAB: GALLERY PAGE */}
          {activeTab === 'gallery' && (
            <GalleryPage
              lang={lang}
              onDonateClick={() => setIsDonateModalOpen(true)}
              onToast={showToast}
            />
          )}

          {/* REAL ADMINISTRATOR DASHBOARD PAGE */}
          {activeTab === 'admin' && (
            <div className="max-w-6xl mx-auto px-4 py-8">
              <AdminDashboard
                authToken={adminToken}
                onAuthTokenChange={setAdminToken}
                campaigns={campaignsList}
                onUpdateCampaigns={setCampaignsList}
                partners={partnersList}
                onUpdatePartners={setPartnersList}
                emergencyAlert={emergencyAlert}
                onUpdateEmergencyAlert={setEmergencyAlert}
                onClose={() => setActiveTab('home')}
              />
            </div>
          )}

          {/* TAB 1: HOME PAGE */}
          {activeTab === 'home' && (
            <div className="space-y-10 animate-in fade-in duration-300">
              
              {/* Hero Banner Section */}
              <section className="relative bg-gradient-to-b from-blue-950 via-blue-900 to-slate-900 text-white pt-10 pb-16 px-6 rounded-b-[40px] shadow-2xl overflow-hidden border-b border-blue-800/40">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f9a825_1px,transparent_1px)] [background-size:16px_16px]"></div>
                
                <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
                  <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/60 px-4 py-1.5 rounded-full text-amber-300 text-xs font-semibold backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{lang === 'FR' ? "Ensemble pour l'autonomie et la dignité humaine" : "Together for autonomy and human dignity"}</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
                    {lang === 'FR' ? 'Tendre la main,' : 'Lending a hand,'} <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200">
                      {lang === 'FR' ? 'Bâtir un avenir digne.' : 'Building a dignified future.'}
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-blue-100/90 max-w-2xl mx-auto leading-relaxed">
                    {lang === 'FR' 
                      ? "La fondation Bien Vivre Ensemble agit au cœur de Kinshasa pour soutenir les familles démunies, les veuves et les orphelins grâce à des secours d'urgence et des formations d'autonomisation durable."
                      : "The Bien Vivre Ensemble foundation acts in Kinshasa to support vulnerable families, widows, and orphans through emergency relief and sustainable empowerment programs."}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setSelectedCampaignId(null);
                        setIsDonateModalOpen(true);
                      }}
                      className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Heart className="w-4 h-4 fill-slate-950" />
                      <span>{lang === 'FR' ? 'Faire un Don Maintenant' : 'Donate Now'}</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('actions')}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-blue-900/70 hover:bg-blue-800 text-blue-100 border border-blue-700/60 font-semibold text-sm flex items-center justify-center gap-2 backdrop-blur-sm transition"
                    >
                      <span>{lang === 'FR' ? 'Découvrir nos projets' : 'Discover Projects'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
                  {[
                    { value: "1,450+", label: lang === 'FR' ? "Familles secourues" : "Families helped", icon: Users },
                    { value: "8,200+", label: lang === 'FR' ? "Repas distribués" : "Meals served", icon: Heart },
                    { value: "18", label: "Projets terrain", icon: Award },
                    { value: "100%", label: "Transparence", icon: ShieldCheck }
                  ].map((m, idx) => {
                    const IconComp = m.icon;
                    return (
                      <div key={idx} className="bg-blue-900/40 border border-blue-800/60 rounded-2xl p-3.5 text-center backdrop-blur-md">
                        <IconComp className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                        <div className="text-xl font-black text-white tabular-nums">{m.value}</div>
                        <div className="text-[11px] text-blue-200/80 font-medium">{m.label}</div>
                      </div>
                    );
                  })}
                </div>

                {/* 🌟 CARROUSEL D'IMAGES AUTOMATIQUE DU TERRAIN */}
                <div 
                  className="mt-8 max-w-4xl mx-auto relative rounded-3xl overflow-hidden border border-blue-700/50 shadow-2xl group"
                  onMouseEnter={() => setIsHeroHovered(true)}
                  onMouseLeave={() => setIsHeroHovered(false)}
                >
                  <div className="relative h-72 sm:h-96 w-full">
                    {currentGallery.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                          idx === heroCarouselIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                      >
                        <img 
                          src={photo.image} 
                          alt={photo.title}
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                          onError={handleImageError}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
                        <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black text-amber-300 bg-amber-400/20 px-2.5 py-1 rounded-full border border-amber-400/30 uppercase tracking-widest">
                              {photo.category} • Kinshasa
                            </span>
                            <h4 className="text-white font-extrabold text-base sm:text-lg drop-shadow-md">
                              {photo.title}
                            </h4>
                            <p className="text-slate-300 text-xs line-clamp-1">
                              {photo.description}
                            </p>
                          </div>
                          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-700">
                            {idx + 1} / {currentGallery.length}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Carousel Controls */}
                  <button
                    onClick={() => setHeroCarouselIndex((heroCarouselIndex - 1 + currentGallery.length) % currentGallery.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/80 hover:bg-blue-800 text-white flex items-center justify-center border border-blue-600/50 shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setHeroCarouselIndex((heroCarouselIndex + 1) % currentGallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/80 hover:bg-blue-800 text-white flex items-center justify-center border border-blue-600/50 shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Indicators */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-slate-950/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/50">
                    {currentGallery.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setHeroCarouselIndex(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === heroCarouselIndex ? 'w-6 bg-amber-400' : 'w-1.5 bg-slate-500 hover:bg-slate-300'
                        }`}
                      ></button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Interactive Impact Simulator Widget */}
              <section className="px-6 max-w-4xl mx-auto">
                <div className="bg-slate-800/90 rounded-3xl p-6 shadow-xl border border-slate-700/80 space-y-5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-amber-400/20 rounded-2xl text-amber-400 border border-amber-400/30">
                        <Sliders className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-white text-base sm:text-lg">
                          {lang === 'FR' ? 'Simulateur d\'Impact Direct' : 'Direct Impact Simulator'}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {lang === 'FR' ? 'Déplacez le curseur pour mesurer la portée de votre générosité' : 'Adjust the slider to see how your donation transforms lives'}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-black text-amber-400 bg-amber-400/10 px-4 py-1.5 rounded-2xl border border-amber-400/30 tabular-nums">
                      ${simulatedAmount} USD
                    </span>
                  </div>

                  <input 
                    type="range" 
                    min="5" 
                    max="200" 
                    step="5" 
                    value={simulatedAmount}
                    onChange={(e) => setSimulatedAmount(Number(e.target.value))}
                    className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />

                  <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700/60 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="block text-2xl font-black text-amber-400 tabular-nums">{Math.floor(simulatedAmount / 2)}</span>
                      <span className="text-slate-300 font-semibold">{lang === 'FR' ? 'Repas chauds distribués' : 'Warm meals served'}</span>
                    </div>
                    <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="block text-2xl font-black text-blue-400 tabular-nums">{Math.floor(simulatedAmount / 15)}</span>
                      <span className="text-slate-300 font-semibold">{lang === 'FR' ? 'Kits scolaires offerts' : 'School kits provided'}</span>
                    </div>
                    <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="block text-2xl font-black text-blue-400 tabular-nums">{Math.floor(simulatedAmount / 10)}</span>
                      <span className="text-slate-300 font-semibold">{lang === 'FR' ? 'Consultations santé' : 'Health consultations'}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setDonationAmount(simulatedAmount);
                      setCustomAmount('');
                      setSelectedCampaignId(null);
                      setIsDonateModalOpen(true);
                    }}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition"
                  >
                    <span>
                      {lang === 'FR' ? `Faire un don de $${simulatedAmount} USD avec cet impact` : `Donate $${simulatedAmount} USD for this impact`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* CARROUSEL DE TÉMOIGNAGES DES BÉNÉFICIAIRES */}
              <section className="px-6 max-w-4xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                      {lang === 'FR' ? 'Voix du Terrain' : 'Field Voices'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                      {lang === 'FR' ? 'Témoignages des Bénéficiaires' : 'Beneficiary Stories'}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {lang === 'FR' ? 'Découvrez comment vos dons changent concrètement des vies à Kinshasa' : 'Real stories from people impacted by your generosity'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsCarouselPlaying(!isCarouselPlaying)}
                      className={`p-2 rounded-xl border transition text-xs flex items-center gap-1 ${
                        isCarouselPlaying 
                          ? 'bg-blue-950 border-blue-700/60 text-blue-300' 
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                      title={isCarouselPlaying ? 'Mettre en pause' : 'Reprendre le défilement'}
                    >
                      {isCarouselPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={prevTestimonial}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
                      title="Précédent"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={nextTestimonial}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
                      title="Suivant"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {(() => {
                  const itemTestimonial = currentTestimonials[currentTestimonialIndex] || currentTestimonials[0];
                  return (
                    <div className="relative bg-gradient-to-br from-slate-800 via-slate-800 to-blue-950/80 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl transition-all duration-300 overflow-hidden">
                      <Quote className="absolute top-4 right-6 w-20 h-20 text-blue-500/10 pointer-events-none" />
                      
                      <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6">
                        <div className="relative shrink-0">
                          <img 
                            src={itemTestimonial.image} 
                            alt={itemTestimonial.name}
                            onError={handleImageError}
                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-blue-500/30 shadow-lg"
                          />
                          <span className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow border border-amber-300">
                            {itemTestimonial.impactBadge}
                          </span>
                        </div>

                        <div className="flex-1 space-y-3 text-center md:text-left">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                              <h3 className="text-lg sm:text-xl font-black text-white">{itemTestimonial.name}, {itemTestimonial.age} ans</h3>
                              <span className="text-xs text-blue-300 font-semibold bg-blue-900/60 px-2.5 py-0.5 rounded-full border border-blue-700/50">
                                {itemTestimonial.location}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 font-medium">
                              {itemTestimonial.role} • <span className="text-amber-300 font-semibold">{itemTestimonial.project}</span>
                            </p>
                          </div>

                          <blockquote className="text-xs sm:text-sm text-slate-200 leading-relaxed italic bg-slate-900/60 p-4 rounded-2xl border border-slate-700/60">
                            "{itemTestimonial.quote}"
                          </blockquote>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-center gap-2 pt-2 border-t border-slate-700/50">
                        {currentTestimonials.map((item, idx) => (
                          <button
                            key={item.id}
                            onClick={() => setCurrentTestimonialIndex(idx)}
                            className={`h-2 rounded-full transition-all ${
                              currentTestimonialIndex === idx 
                                ? 'w-8 bg-amber-400' 
                                : 'w-2 bg-slate-700 hover:bg-slate-600'
                            }`}
                            title={`Témoignage ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* 📰 SECTION: ACTUALITÉS DE LA FONDATION */}
              <section className="px-6 max-w-4xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                      {t.newsSectionBadge}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-2 flex items-center gap-2">
                      <Newspaper className="w-6 h-6 text-amber-400" />
                      <span>{t.newsSectionTitle}</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      {t.newsSectionSubtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {currentNews.map((article) => (
                    <article 
                      key={article.id}
                      onClick={() => {
                        incrementArticleView(article.id);
                        setSelectedArticle(article);
                      }}
                      className="bg-slate-800/90 rounded-3xl overflow-hidden border border-slate-700/80 shadow-lg hover:border-blue-500/60 transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 overflow-hidden bg-slate-950">
                          <img 
                            src={article.image} 
                            alt={article.title} 
                            onError={handleImageError}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          />
                          <span className="absolute top-3 left-3 bg-blue-950/90 text-blue-300 text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-blue-500/30">
                            {article.category}
                          </span>
                          <span className="absolute top-3 right-3 bg-slate-950/80 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-700 flex items-center gap-1 backdrop-blur-sm">
                            <Eye className="w-3 h-3 text-amber-400" />
                            <span>{articleViews[article.id] || article.views} {t.newsViews}</span>
                          </span>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-amber-400" />
                              <span>{article.date}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-blue-400" />
                              <span>{article.readTime}</span>
                            </span>
                          </div>

                          <h3 className="font-extrabold text-white text-sm leading-snug group-hover:text-amber-400 transition-colors line-clamp-2">
                            {article.title}
                          </h3>

                          <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                            {article.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 pt-0 border-t border-slate-700/50 mt-2 flex items-center justify-between text-xs font-bold text-amber-400 group-hover:text-amber-300">
                        <span>{t.newsReadMore}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Priority Campaigns Showcase with Share Button */}
              <section className="px-6 max-w-4xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      {lang === 'FR' ? 'Campagnes Prioritaires' : t.campaignsTitle}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {t.campaignsSubtitle}
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('actions')}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    <span>{lang === 'FR' ? 'Voir tout' : 'View all'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {currentCampaigns.slice(0, 3).map((c) => {
                    const percent = Math.min(100, Math.round((c.raised / c.target) * 100));
                    return (
                      <div key={c.id} className="bg-slate-800/90 rounded-3xl overflow-hidden border border-slate-700/80 shadow-lg hover:border-slate-600 transition-all flex flex-col justify-between">
                        <div>
                          <div className="relative h-44 overflow-hidden bg-slate-950">
                            <img 
                              src={c.image} 
                              alt={c.title} 
                              onError={handleImageError}
                              className="w-full h-full object-cover" 
                            />
                            <span className="absolute top-3 right-3 bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-full uppercase shadow">
                              {c.badge}
                            </span>

                            {/* Share button overlay on image */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShareCampaignModal(c);
                              }}
                              className="absolute top-3 left-3 p-2 bg-slate-950/80 hover:bg-slate-900 text-amber-300 rounded-full border border-slate-700 shadow-lg transition"
                              title="Partager cette action"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <div className="p-5 space-y-3">
                            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{c.category}</span>
                            <h3 className="font-extrabold text-white text-base leading-snug">{c.title}</h3>
                            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{c.desc}</p>
                          </div>
                        </div>

                        <div className="p-5 pt-0 space-y-3">
                          <div className="space-y-1.5">
                            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-amber-400 h-full rounded-full transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-xs font-semibold text-slate-300 tabular-nums">
                              <span>Collecté: <strong>${c.raised}</strong></span>
                              <span className="text-amber-400 font-bold">{percent}%</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setSelectedCampaignId(c.id);
                                setIsDonateModalOpen(true);
                              }}
                              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition shadow"
                            >
                              <Heart className="w-3.5 h-3.5 fill-slate-950" />
                              <span>Soutenir</span>
                            </button>

                            <button 
                              onClick={() => setShareCampaignModal(c)}
                              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition"
                              title="Partager ce projet"
                            >
                              <Share2 className="w-4 h-4 text-amber-400" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Call to Action Banner */}
              <section className="px-6 max-w-4xl mx-auto">
                <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 rounded-3xl p-6 border border-blue-700/50 text-white text-center sm:text-left sm:flex items-center justify-between gap-6 shadow-xl">
                  <div className="space-y-2 max-w-md">
                    <span className="text-amber-400 font-bold text-xs uppercase tracking-wider">
                      {lang === 'FR' ? 'Rejoignez l\'aventure' : 'Join the cause'}
                    </span>
                    <h3 className="text-xl font-black">
                      {lang === 'FR' ? 'Vous souhaitez devenir bénévole sur le terrain ?' : 'Want to become a volunteer on the field?'}
                    </h3>
                    <p className="text-xs text-blue-100/80">
                      {lang === 'FR' ? 'Offrez votre temps, vos compétences ou vos idées pour accélérer l\'aide sociale à Kinshasa.' : 'Offer your time, skills, or ideas to accelerate social aid in Kinshasa.'}
                    </p>
                  </div>
                  <button 
                    onClick={navigateToAboutContact}
                    className="mt-4 sm:mt-0 px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl transition shrink-0 shadow-lg"
                  >
                    {lang === 'FR' ? 'Devenir Bénévolat' : 'Join as Volunteer'}
                  </button>
                </div>
              </section>

              {/* 📬 SECTION: INSCRIPTION NEWSLETTER EN BAS DE LA PAGE D'ACCUEIL */}
              <section className="px-6 max-w-4xl mx-auto pb-6">
                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950/90 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                    
                    <div className="space-y-3 text-center md:text-left max-w-lg">
                      <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30 text-xs font-bold">
                        <Mail className="w-3.5 h-3.5 text-amber-400" />
                        <span>{lang === 'FR' ? 'Alertes & Transparence' : 'Alerts & Transparency'}</span>
                      </div>
                      
                      <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                        {lang === 'FR' ? 'Inscription Newsletter de la Fondation' : 'Subscribe to Foundation Alerts'}
                      </h2>
                      
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {lang === 'FR' 
                          ? 'Soyez directement informé des nouveaux projets d\'urgence, des forages d\'eau, des bilans de distribution et des caravanes de santé à Kinshasa.'
                          : 'Get real-time alerts on new emergency distributions, water well inaugurations, and health caravans in Kinshasa.'}
                      </p>

                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-semibold text-slate-400 pt-1">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 text-blue-400" />
                          <span>{lang === 'FR' ? '1 bulletin par mois' : '1 monthly recap'}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          <span>{lang === 'FR' ? 'Zéro spam' : 'No spam'}</span>
                        </span>
                      </div>
                    </div>

                    <div className="w-full md:w-80 bg-slate-950/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3 shrink-0">
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!homeNewsletterEmail) return;
                          showToast(lang === 'FR' 
                            ? "📧 Inscription réussie ! Vous recevrez nos alertes de nouveaux projets." 
                            : "📧 Subscribed! You will receive new project alerts.");
                          setHomeNewsletterEmail('');
                        }}
                        className="space-y-3"
                      >
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300 block">
                            {lang === 'FR' ? 'Votre adresse email' : 'Your email address'}
                          </label>
                          <input 
                            type="email"
                            required
                            placeholder="ex: nom@email.com"
                            value={homeNewsletterEmail}
                            onChange={(e) => setHomeNewsletterEmail(e.target.value)}
                            className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <input 
                            type="checkbox" 
                            id="whatsappCheck" 
                            checked={homeNewsletterWhatsapp} 
                            onChange={(e) => setHomeNewsletterWhatsapp(e.target.checked)}
                            className="rounded accent-amber-400 w-3.5 h-3.5 cursor-pointer"
                          />
                          <label htmlFor="whatsappCheck" className="text-[11px] text-slate-400 cursor-pointer">
                            {lang === 'FR' ? 'Recevoir aussi les urgences par SMS / WhatsApp' : 'Also get SMS/WhatsApp alerts'}
                          </label>
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{lang === 'FR' ? 'S\'inscrire aux Alertes' : 'Subscribe to Alerts'}</span>
                        </button>
                      </form>
                    </div>

                  </div>
                </div>
              </section>

            </div>
          )}

          {/* TAB 2: ABOUT / À PROPOS */}
          {activeTab === 'about' && (
            <div className="px-6 py-8 max-w-4xl mx-auto space-y-10 animate-in fade-in duration-300">
              
              <div className="text-center space-y-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-3xl bg-white p-1.5 shadow-2xl border-2 border-amber-400/70 flex items-center justify-center overflow-hidden">
                  <img
                    src={foundationLogoSrc}
                    alt="Logo officiel ONG Bien Vivre Ensemble"
                    className="w-full h-full object-contain rounded-2xl"
                  />
                </div>
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-950/80 px-3.5 py-1 rounded-full border border-blue-800">
                  {lang === 'FR' ? 'Notre Histoire & Engagement' : 'Our Story & Purpose'}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  {lang === 'FR' ? 'À Propos d\'ONG Bien Vivre Ensemble' : 'About Bien Vivre Ensemble NGO'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  {lang === 'FR' 
                    ? "Créée à Kinshasa par des passionnés du bien social, l'ONG Bien Vivre Ensemble est une organisation non gouvernementale à but non lucratif dédiée au relèvement social des plus démunis."
                    : "Founded in Kinshasa by social welfare advocates, Bien Vivre Ensemble NGO is a non-profit dedicated to uplifting vulnerable communities."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span className="text-[11px] font-extrabold text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                    Devise : Amour, Travail et Intégrité
                  </span>
                  <span className="text-[11px] font-bold text-blue-200 bg-blue-900/50 px-3 py-1 rounded-full border border-blue-700/60 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>Siège social : Q/Lokele II, Commune de Matete</span>
                  </span>
                </div>
              </div>

              {/* Vision & Mission Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 shadow-md space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                    <Heart className="w-5 h-5 fill-blue-400/30" />
                  </div>
                  <h3 className="text-lg font-extrabold text-white">
                    {lang === 'FR' ? 'Notre Vision' : 'Our Vision'}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {lang === 'FR' 
                      ? "Révéler et préserver la dignité de chaque individu démunis ou vulnérable, en créant une société solidaire où personne n'est laissé pour compte face à la pauvreté."
                      : "Preserve the dignity of every vulnerable person by fostering a compassionate society where no one is left behind in poverty."}
                  </p>
                </div>

                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 shadow-md space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/30">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold text-white">
                    {lang === 'FR' ? 'Notre Mission' : 'Our Mission'}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {lang === 'FR' 
                      ? "Apporter une aide matérielle d'urgence tout en fournissant des formations concrètes et des outils d'autonomisation durable pour sortir définitivement de la précarité."
                      : "Provide immediate material relief alongside practical vocational training for long-term self-reliance."}
                  </p>
                </div>
              </div>

              {/* 🎯 SECTION: NOS OBJECTIFS OFFICIELS */}
              <div className="bg-gradient-to-br from-slate-800/90 via-blue-950/70 to-slate-900 rounded-3xl p-6 sm:p-8 border border-blue-800/60 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-800/50 pb-5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white p-1 shadow-md border border-amber-400/50 shrink-0 overflow-hidden">
                      <img
                        src={foundationLogoSrc}
                        alt="Logo ONG Bien Vivre Ensemble"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                        ONG Bien Vivre Ensemble
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        {lang === 'FR' ? 'Notre Objectif Principal' : 'Our Core Objectives'}
                      </h3>
                    </div>
                  </div>
                  <div className="text-xs bg-slate-950/70 px-3.5 py-2 rounded-2xl border border-slate-700/80 text-amber-300 font-bold">
                    Devise : Amour, Travail et Intégrité
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed bg-blue-950/50 p-4 rounded-2xl border border-blue-800/40">
                  {lang === 'FR'
                    ? "Lutte contre la pauvreté, construction d'orphelinats, d'écoles et de centres de santé, création d'auto-écoles et de centres d'apprentissage, réalisation d'assistances aux démunis, construction de forages en milieu rural et lutte contre le tribalisme."
                    : "Fighting poverty, building orphanages, schools and health centers, creating driving schools and vocational training centers, assisting vulnerable people, drilling clean water wells in rural areas, and fighting tribalism."}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {[
                    {
                      title: lang === 'FR' ? 'Lutte contre la pauvreté' : 'Poverty Alleviation',
                      desc: lang === 'FR' ? 'Soutien socio-économique direct pour sortir les ménages vulnérables de la précarité.' : 'Direct socio-economic support for vulnerable households.',
                      icon: TrendingUp
                    },
                    {
                      title: lang === 'FR' ? 'Construction d’orphelinats' : 'Building Orphanages',
                      desc: lang === 'FR' ? 'Offrir un toit sûr, une protection et un accompagnement digne aux enfants orphelins.' : 'Safe housing, care, and protection for orphans.',
                      icon: Home
                    },
                    {
                      title: lang === 'FR' ? 'Construction d’écoles' : 'Building Schools',
                      desc: lang === 'FR' ? 'Ériger des infrastructures scolaires modernes accessibles aux enfants défavorisés.' : 'Accessible educational facilities for underprivileged children.',
                      icon: Building2
                    },
                    {
                      title: lang === 'FR' ? 'Centres de santé' : 'Health Centers',
                      desc: lang === 'FR' ? 'Construire et équiper des dispensaires pour garantir les soins médicaux de proximité.' : 'Community clinics ensuring accessible primary healthcare.',
                      icon: Activity
                    },
                    {
                      title: lang === 'FR' ? 'Création d’auto-écoles' : 'Driving Schools',
                      desc: lang === 'FR' ? 'Former les jeunes à la conduite professionnelle pour faciliter leur insertion.' : 'Professional driving training for youth employment.',
                      icon: Compass
                    },
                    {
                      title: lang === 'FR' ? 'Centres d’apprentissage' : 'Vocational Training Centers',
                      desc: lang === 'FR' ? 'Apprentissage de métiers pratiques (couture, informatique, artisanat) pour l’autonomie.' : 'Practical skills training for long-term self-reliance.',
                      icon: Award
                    },
                    {
                      title: lang === 'FR' ? 'Assistance aux démunis' : 'Aid for the Vulnerable',
                      desc: lang === 'FR' ? 'Distributions régulières de vivres, vêtements, kits médicaux et secours d’urgence.' : 'Regular food, clothing, and emergency relief distributions.',
                      icon: HandHeart
                    },
                    {
                      title: lang === 'FR' ? 'Forages en milieu rural' : 'Rural Water Boreholes',
                      desc: lang === 'FR' ? 'Construction de points d’eau potable dans les zones rurales pour préserver la santé.' : 'Clean drinking water boreholes in rural communities.',
                      icon: Sparkles
                    },
                    {
                      title: lang === 'FR' ? 'Lutte contre le tribalisme' : 'Fighting Tribalism',
                      desc: lang === 'FR' ? 'Promouvoir l’unité nationale, la cohésion sociale, la fraternité et le vivre-ensemble.' : 'Promoting unity, social cohesion, and brotherhood.',
                      icon: Users
                    }
                  ].map((obj, idx) => {
                    const ObjIcon = obj.icon;
                    return (
                      <div key={idx} className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/70 hover:border-amber-400/40 transition flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/25">
                          <ObjIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs sm:text-sm text-white leading-snug">{obj.title}</h4>
                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{obj.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-300 border-t border-blue-800/40">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <span><strong className="text-white">Siège social :</strong> Q/Lokele II, Commune de Matete (Kinshasa, RDC)</span>
                  </div>
                  <span className="text-amber-300 font-bold italic">« Amour, Travail et Intégrité »</span>
                </div>
              </div>

              {/* Core Values Grid */}
              <div className="bg-blue-950/80 text-white rounded-3xl p-6 sm:p-8 space-y-6 border border-blue-800/60 shadow-xl">
                <h3 className="text-xl font-black text-center text-white">
                  {lang === 'FR' ? 'Nos 4 Valeurs Fondatrices' : 'Our 4 Core Values'}
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: lang === 'FR' ? "1. Dignité Humaine" : "1. Human Dignity", desc: lang === 'FR' ? "Placer le respect et la valeur intrinsèque de l'être humain au centre de chaque action." : "Placing human value at the heart of every action.", icon: ShieldCheck },
                    { title: lang === 'FR' ? "2. Solidarité Concrète" : "2. Direct Solidarity", desc: lang === 'FR' ? "Des interventions mesurables et directes sur le terrain auprès des ménages." : "Measurable impact directly in the communities.", icon: Users },
                    { title: lang === 'FR' ? "3. Transparence Totale" : "3. Total Transparency", desc: lang === 'FR' ? "Redevabilité stricte envers les donateurs avec suivi financier en temps réel." : "Strict accountability with financial reporting.", icon: CheckCircle },
                    { title: lang === 'FR' ? "4. Autonomie Durable" : "4. Sustainable Autonomy", desc: lang === 'FR' ? "Favoriser l'apprentissage de métiers pour une indépendance financière à long terme." : "Empowering people with skills for long-term independence.", icon: TrendingUp }
                  ].map((v, i) => {
                    const IconComp = v.icon;
                    return (
                      <div key={i} className="bg-blue-900/40 p-4 rounded-2xl border border-blue-800/60 flex items-start gap-3">
                        <IconComp className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-sm text-amber-300">{v.title}</h4>
                          <p className="text-xs text-blue-100/80 mt-1">{v.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Leadership Team */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-black text-white">
                    {lang === 'FR' ? 'L\'Équipe Dirigeante' : 'Leadership Team'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'FR' ? 'Des hommes et femmes engagés sur le terrain à Kinshasa' : 'Dedicated leaders on the ground in Kinshasa'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {currentTeam.map((m, idx) => (
                    <div key={idx} className="bg-slate-800/80 rounded-2xl p-5 text-center border border-slate-700/80 shadow-md space-y-3">
                      <img 
                        src={m.image} 
                        alt={m.name} 
                        onError={handleImageError}
                        className="w-20 h-20 rounded-full mx-auto object-cover ring-4 ring-blue-500/30" 
                      />
                      <div>
                        <h4 className="font-extrabold text-sm text-white">{m.name}</h4>
                        <span className="text-[11px] font-bold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full inline-block mt-1 border border-amber-400/20">
                          {m.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{m.bio}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 📸 SECTION: GALERIE PHOTO */}
              <div className="space-y-6 pt-4 border-t border-slate-800">
                <div className="text-center space-y-2">
                  <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20">
                    {lang === 'FR' ? 'Moments Forts' : 'Photo Highlights'}
                  </span>
                  <h3 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                    <ImageIcon className="w-6 h-6 text-blue-400" />
                    <span>{t.galleryTitle}</span>
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xl mx-auto">
                    {t.gallerySubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {currentGallery.map((photo, index) => (
                    <div 
                      key={photo.id}
                      onClick={() => setLightboxPhotoIndex(index)}
                      className="group relative h-56 rounded-2xl overflow-hidden cursor-pointer border border-slate-700/80 shadow-lg bg-slate-950"
                    >
                      <img 
                        src={photo.image} 
                        alt={photo.title}
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out" 
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity flex flex-col justify-between p-4">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-extrabold text-blue-300 bg-blue-950/90 px-2.5 py-1 rounded-full border border-blue-500/30">
                            {photo.category}
                          </span>
                          <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                            <ZoomIn className="w-4 h-4" />
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] text-amber-300 font-bold block">{photo.location}</span>
                          <h4 className="font-extrabold text-white text-xs sm:text-sm leading-snug line-clamp-2">
                            {photo.title}
                          </h4>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION: NOS PARTENAIRES ET SOUTIENS */}
              <div className="space-y-6 pt-4 border-t border-slate-800">
                <div className="text-center space-y-2">
                  <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20">
                    {lang === 'FR' ? 'Réseau de Solidarité' : 'Solidarity Network'}
                  </span>
                  <h3 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                    <Handshake className="w-6 h-6 text-amber-400" />
                    <span>{lang === 'FR' ? 'Nos Partenaires & Soutiens' : 'Our Partners & Supporters'}</span>
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xl mx-auto">
                    {lang === 'FR' 
                      ? 'Les entreprises, institutions et ONG qui unissent leurs forces à notre fondation pour démultiplier l\'impact à Kinshasa.'
                      : 'Companies, institutions, and NGOs combining forces to amplify impact in Kinshasa.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {currentPartners.map((p) => (
                    <div 
                      key={p.id} 
                      className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 hover:border-blue-500/50 shadow-md space-y-3 transition-all hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${p.gradient} flex items-center justify-center text-white font-black text-base shadow-md`}>
                          {p.logoLetter}
                        </div>
                        <span className="text-[10px] font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                          {p.badge}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-sm text-white">{p.name}</h4>
                        <span className="text-[10px] text-blue-400 font-semibold">{p.category}</span>
                        <p className="text-[11px] text-slate-300 leading-snug mt-1.5">
                          {p.contribution}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 text-center space-y-3">
                  <h4 className="font-bold text-sm text-white">
                    {lang === 'FR' ? 'Vous êtes une entreprise ou une organisation ?' : 'Are you a company or organization?'}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-lg mx-auto">
                    {lang === 'FR' 
                      ? 'Devenez partenaire RSE ou institutionnel de la Fondation Bien Vivre Ensemble.'
                      : 'Become a CSR or institutional partner of Bien Vivre Ensemble Foundation.'}
                  </p>
                  <button
                    onClick={navigateToAboutContact}
                    className="px-5 py-2.5 bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition shadow"
                  >
                    {lang === 'FR' ? 'Proposer un Partenariat RSE' : 'Propose a CSR Partnership'}
                  </button>
                </div>
              </div>

              {/* SECTION: CONTACT & VOLONTARIAT (INTÉGRÉE DANS À PROPOS) */}
              <div id="about-contact-section" className="space-y-8 pt-8 border-t border-slate-800 scroll-mt-24">
                <div className="text-center space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-950/80 px-3.5 py-1 rounded-full border border-blue-800">
                    {extra.contactBadge}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white">
                    {extra.contactTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                    {t.tagline} • Kinshasa RDC
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="bg-blue-950 text-white rounded-3xl p-6 border border-blue-800/80 space-y-6 flex flex-col justify-between shadow-xl">
                    <div className="space-y-5">
                      <h3 className="text-lg font-black text-amber-300">{extra.contactHeadquarters}</h3>
                      
                      <div className="space-y-4 text-xs">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                          <div className="space-y-1 leading-relaxed">
                            <span className="block font-bold text-white">Q/Lokele II, Commune de Matete, Kinshasa (RDC)</span>
                            <span className="block text-blue-200/80">{extra.contactAddress}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <PhoneCall className="w-5 h-5 text-amber-400 shrink-0" />
                          <span className="tabular-nums">+243 810 000 000 / +243 990 000 000</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-amber-400 shrink-0" />
                          <span>contact@bienvivreensemble.org</span>
                        </div>
                      </div>
                    </div>

                    <a
                      href="https://wa.me/243810000000"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 transition shadow-lg"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{extra.contactWhatsappBtn}</span>
                    </a>
                  </div>

                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const formData = new FormData(form);
                      const name = ((formData.get('name') as string) || '').trim();
                      const contact = ((formData.get('contact') as string) || '').trim();
                      const subject = ((formData.get('subject') as string) || 'Bénévolat').trim();
                      const message = ((formData.get('message') as string) || '').trim();

                      if (!name || !contact || !message) {
                        showToast(lang === 'FR' ? 'Veuillez remplir tous les champs requis.' : 'Please complete all required fields.');
                        return;
                      }

                      try {
                        await callSecureProxy('volunteers', {
                          payload: { name, contact, subject, message },
                        });
                      } catch {
                        // Graceful fallback on static hosting
                      }

                      form.reset();
                      showToast(extra.contactToastSuccess);
                    }}
                    className="bg-slate-800/90 p-6 rounded-3xl border border-slate-700/80 shadow-xl space-y-4"
                  >
                    <h3 className="text-base font-extrabold text-white">
                      {extra.contactFormTitle}
                    </h3>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">{extra.contactNameLabel}</label>
                      <input 
                        name="name"
                        type="text" 
                        required 
                        placeholder="Ex: Patient Mukendi"
                        className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">{extra.contactContactLabel}</label>
                      <input 
                        name="contact"
                        type="text" 
                        required 
                        placeholder="Ex: patient@gmail.com ou +243..."
                        className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">{extra.contactSubjectLabel}</label>
                      <select name="subject" className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>{extra.contactSubjectVolunteer}</option>
                        <option>{extra.contactSubjectCorporate}</option>
                        <option>{extra.contactSubjectInKind}</option>
                        <option>{extra.contactSubjectGeneral}</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Message</label>
                      <textarea 
                        name="message"
                        rows={3} 
                        required 
                        placeholder={extra.contactMessagePlaceholder}
                        className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>{extra.contactSendBtn}</span>
                    </button>
                  </form>

                </div>
              </div>

            </div>
          )}

          {/* TAB 3: ACTIONS & PROJECTS */}
          {activeTab === 'actions' && (
            <div className="px-6 py-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
              
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    {t.campaignsTitle}
                  </h1>
                  <p className="text-xs text-slate-400">
                    {t.campaignsSubtitle}
                  </p>
                </div>

                {/* 🔍 BARRE DE RECHERCHE DYNAMIQUE */}
                <div className="relative w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full text-xs py-3 pl-11 pr-10 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/80 shadow-md"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white rounded-full bg-slate-700"
                      title="Effacer la recherche"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* 🏷️ FILTRES CATEGORIE */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    {lang === 'FR' ? 'Secteurs d\'intervention :' : 'Filter by Sector:'}
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700/80">
                    {[
                      { id: 'Toutes', label: t.filterAllCategories },
                      { id: 'Urgence', label: t.filterEmergency },
                      { id: 'Formation', label: t.filterTraining },
                      { id: 'Éducation', label: t.filterEducation },
                      { id: 'Santé', label: t.filterHealth }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategoryFilter(cat.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                          selectedCategoryFilter === cat.id 
                            ? 'bg-amber-400 text-slate-950 shadow font-extrabold' 
                            : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 📌 FILTRES STATUT */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    {lang === 'FR' ? 'Statut du projet :' : 'Filter by Status:'}
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800">
                    {[
                      { id: 'Tous', label: t.filterAllStatus },
                      { id: 'Favoris', label: `${t.filterFavorites} (${favoriteCampaignIds.length})` },
                      { id: 'En cours', label: `⚡ ${t.filterOngoing}` },
                      { id: 'Terminé', label: `✅ ${t.filterCompleted}` },
                      { id: 'Futur', label: `🚀 ${t.filterFuture}` }
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setSelectedStatusFilter(st.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
                          selectedStatusFilter === st.id 
                            ? 'bg-blue-600 border-blue-500 text-white shadow font-extrabold ring-2 ring-blue-500/30' 
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
                <span>
                  {filteredCampaigns.length} {filteredCampaigns.length > 1 ? 'projets trouvés' : 'projet trouvé'}
                  {searchQuery ? ` pour "${searchQuery}"` : ''}
                </span>
                {(searchQuery || selectedCategoryFilter !== 'Toutes' || selectedStatusFilter !== 'Tous') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategoryFilter('Toutes');
                      setSelectedStatusFilter('Tous');
                    }}
                    className="text-amber-400 hover:text-amber-300 underline font-bold"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>

              {/* Grid of Filtered Campaigns with Share Button */}
              {filteredCampaigns.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredCampaigns.map((c) => {
                    const percent = Math.min(100, Math.round((c.raised / c.target) * 100));
                    const isFav = favoriteCampaignIds.includes(c.id);
                    const currentViews = campaignViews[c.id] || c.views;

                    return (
                      <div 
                        key={c.id} 
                        className="bg-slate-800/90 rounded-3xl overflow-hidden border border-slate-700/80 shadow-xl space-y-3 flex flex-col justify-between hover:border-slate-600 transition-all relative group"
                      >
                        <div>
                          <div className="relative h-48 bg-slate-950">
                            <img 
                              src={c.image} 
                              alt={c.title} 
                              onError={handleImageError}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            />
                            
                            <span className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md text-blue-300 text-[11px] font-bold px-3 py-1 rounded-full border border-blue-500/30">
                              {c.location}
                            </span>

                            <span className={`absolute top-3 right-3 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase shadow border ${
                              c.status === 'En cours' ? 'bg-amber-400 text-slate-950 border-amber-300' :
                              c.status === 'Terminé' ? 'bg-blue-500 text-white border-blue-400' :
                              'bg-purple-600 text-white border-purple-400'
                            }`}>
                              {c.status}
                            </span>

                            {/* ❤️ Bouton Favoris (coeur vide/plein) */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavoriteCampaign(c.id, c.title);
                              }}
                              className={`absolute bottom-3 left-3 p-2.5 rounded-full border shadow-xl transition-all ${
                                isFav 
                                ? 'bg-blue-600 text-white border-blue-400 ring-2 ring-blue-400/50 scale-110' 
                                : 'bg-slate-950/80 hover:bg-slate-900 text-slate-300 border-slate-700 hover:text-blue-400'
                              }`}
                              title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current text-white' : ''}`} />
                            </button>

                            {/* 👁️ Compteur de Vues & Partage */}
                            <div className="absolute bottom-3 right-3 flex items-center gap-2">
                              <span className="bg-slate-950/85 backdrop-blur-md text-amber-300 text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-slate-700 flex items-center gap-1">
                                <Eye className="w-3 h-3 text-amber-400" />
                                <span>{currentViews} {t.campaignViews}</span>
                              </span>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShareCampaignModal(c);
                                }}
                                className="p-2 bg-slate-950/85 hover:bg-slate-900 text-amber-300 rounded-full border border-slate-700 shadow-lg transition"
                                title="Partager cette action"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="p-5 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{c.category}</span>
                              <span className="text-[10px] font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                                {c.badge}
                              </span>
                            </div>
                            
                            <h3 className="font-extrabold text-white text-lg leading-snug">{c.title}</h3>
                            <p className="text-xs text-slate-300 leading-relaxed">{c.desc}</p>
                            
                            <div className="bg-slate-900/80 p-3 rounded-2xl text-xs space-y-1.5 border border-slate-700/60">
                              <div className="flex justify-between font-semibold">
                                <span className="text-slate-400">{t.campaignBeneficiaries} :</span>
                                <span className="text-white font-bold">{c.beneficiaries}</span>
                              </div>
                              <div className="flex justify-between font-semibold">
                                <span className="text-slate-400">{t.campaignGoal} :</span>
                                <span className="text-blue-400 font-bold tabular-nums">${c.target} USD</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-5 pt-0 space-y-3">
                          <div className="space-y-1">
                            <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
                              <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                            </div>
                            <div className="flex justify-between text-xs font-semibold text-slate-300 tabular-nums">
                              <span>{t.campaignRaised}: <strong>${c.raised} USD</strong></span>
                              <span className="text-amber-400 font-bold">{percent}%</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                incrementCampaignView(c.id);
                                setSelectedCampaignId(c.id);
                                setIsDonateModalOpen(true);
                              }}
                              className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                            >
                              <Heart className="w-4 h-4 fill-slate-950" />
                              <span>{t.campaignDonate}</span>
                            </button>

                            <button 
                              onClick={() => toggleFavoriteCampaign(c.id, c.title)}
                              className={`p-3 rounded-xl border transition ${
                                isFav 
                                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/60' 
                                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                              title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current text-blue-400' : ''}`} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-slate-900/80 rounded-3xl p-8 text-center border border-slate-800 space-y-3">
                  <Search className="w-10 h-10 text-slate-500 mx-auto" />
                  <h3 className="font-extrabold text-white text-base">{t.noCampaignsFound}</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Essayez de modifier votre mot-clé de recherche ou sélectionnez un autre filtre de catégorie ou de statut.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategoryFilter('Toutes');
                      setSelectedStatusFilter('Tous');
                    }}
                    className="px-5 py-2.5 bg-amber-400 text-slate-950 font-black text-xs rounded-xl hover:bg-amber-300 transition"
                  >
                    Réinitialiser la recherche
                  </button>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: TRANSPARENCY & IMPACT (PAGE BILAN) */}
          {activeTab === 'transparency' && (
            <div className="px-6 py-8 max-w-4xl mx-auto space-y-10 animate-in fade-in duration-300">
              
              <div className="text-center space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-950/80 px-3.5 py-1 rounded-full border border-blue-800">
                  {lang === 'FR' ? 'Transparence & Impact' : 'Transparency & Impact'}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  {lang === 'FR' ? 'Bilan Financier & Points d\'Intervention' : 'Financial Report & Impact Map'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  {lang === 'FR' 
                    ? "Suivez en toute transparence l'utilisation de vos donateurs et découvrez où la fondation intervient sur le terrain à Kinshasa."
                    : "Track transparently how your funds are invested and explore our active intervention zones in Kinshasa."}
                </p>
              </div>

              {/* 1. SECTION: STATISTIQUES DE GÉNÉROSITÉ */}
              <div className="bg-gradient-to-br from-slate-800 via-slate-800 to-blue-950/80 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-400/20 rounded-2xl text-amber-400 border border-amber-400/30">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-white">
                        {lang === 'FR' ? 'Statistiques de Générosité' : 'Generosity Statistics'}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {lang === 'FR' ? 'Mises à jour dynamiques des fonds et donateurs' : 'Live updated metrics of donor impact'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-blue-400 bg-blue-900/60 px-3 py-1 rounded-full border border-blue-700/60 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 fill-blue-400" />
                    <span>Compteur Réel</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/60 space-y-1 text-center">
                    <Users className="w-5 h-5 text-amber-400 mx-auto" />
                    <div className="text-2xl sm:text-3xl font-black text-amber-400 tabular-nums">
                      {animatedDonors.toLocaleString()} <span className="text-sm">+</span>
                    </div>
                    <div className="text-[11px] text-slate-300 font-semibold">
                      {lang === 'FR' ? 'Donateurs Uniques' : 'Unique Donors'}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/60 space-y-1 text-center">
                    <DollarSign className="w-5 h-5 text-blue-400 mx-auto" />
                    <div className="text-2xl sm:text-3xl font-black text-blue-400 tabular-nums">
                      ${animatedAmountUSD.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-300 font-semibold">
                      {lang === 'FR' ? 'Total Récolté (USD)' : 'Total Raised (USD)'}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/60 space-y-1 text-center">
                    <CheckCircle className="w-5 h-5 text-blue-400 mx-auto" />
                    <div className="text-2xl sm:text-3xl font-black text-blue-400 tabular-nums">
                      {animatedProjects}
                    </div>
                    <div className="text-[11px] text-slate-300 font-semibold">
                      {lang === 'FR' ? 'Projets Financés 100%' : '100% Funded Projects'}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/60 space-y-1 text-center">
                    <Heart className="w-5 h-5 text-blue-400 mx-auto fill-blue-400/30" />
                    <div className="text-2xl sm:text-3xl font-black text-blue-400 tabular-nums">
                      {animatedMonthlyDonors}
                    </div>
                    <div className="text-[11px] text-slate-300 font-semibold">
                      {lang === 'FR' ? 'Donateurs Mensuels' : 'Monthly Donors'}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 space-y-3 overflow-hidden">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-bold px-1">
                    <span className="flex items-center gap-2 text-amber-300">
                      <Activity className="w-4 h-4 text-blue-400 animate-pulse" />
                      <span>{t.liveDonationsTitle}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 italic hidden sm:inline">
                        {extra.mapHint ? '...' : ''}
                      </span>
                      <span className="text-[10px] font-black text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-700/60 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping"></span>
                        <span>{t.liveDonationsBadge}</span>
                      </span>
                    </div>
                  </div>

                  {/* Marquee Ticker Track */}
                  <div className="relative w-full overflow-hidden py-1">
                    {/* Left & Right Gradient Fades */}
                    <div className="absolute top-0 bottom-0 left-0 w-10 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none"></div>
                    <div className="absolute top-0 bottom-0 right-0 w-10 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none"></div>

                    <div className="animate-marquee flex gap-3.5 items-center">
                      {[...LIVE_DONATIONS, ...LIVE_DONATIONS].map((ld, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            setSelectedCampaignId(null);
                            setIsDonateModalOpen(true);
                          }}
                          className="shrink-0 bg-gradient-to-r from-slate-800/90 to-slate-800/70 hover:from-slate-700/90 hover:to-slate-700/80 p-3 rounded-2xl border border-slate-700/60 hover:border-amber-400/50 flex items-center gap-3.5 shadow-md cursor-pointer transition-all hover:scale-[1.02] group"
                        >
                          <div className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950 transition">
                            <Heart className="w-4 h-4 fill-current" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-white text-xs">{ld.name}</span>
                              <span className="text-[9px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.2 rounded border border-amber-400/20 tabular-nums">
                                +${ld.amount} USD
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                              <span className="text-slate-300 font-medium">{ld.campaign}</span>
                              <span>•</span>
                              <span className="text-slate-400">{ld.method}</span>
                              <span>•</span>
                              <span className="text-blue-400/90 font-semibold">{ld.time}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 1B. SECTION: ÉVOLUTION MENSUELLE DES DONS (RECHARTS BAR CHART) */}
              <MonthlyDonationsChart data={monthlyDonations} lang={lang} />

              {/* 2. SECTION: NOS POINTS D'INTERVENTION (CARTE STYLISÉE KINSHASA) */}
              <div className="bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                      {extra.mapBadge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white mt-2 flex items-center gap-2">
                      <Globe2 className="w-6 h-6 text-blue-400" />
                      <span>{extra.mapTitle}</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {extra.mapHint}
                    </p>
                  </div>
                </div>

                <div className="relative w-full h-80 sm:h-96 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 border border-slate-700/80 overflow-hidden shadow-inner flex items-center justify-center">
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]"></div>
                  
                  <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                      d="M 10 20 Q 150 120 300 180 T 600 220 T 900 350" 
                      fill="none" 
                      stroke="#38bdf8" 
                      strokeWidth="28" 
                      strokeLinecap="round"
                    />
                    <text x="120" y="90" fill="#38bdf8" fontSize="11" fontWeight="bold" opacity="0.8">
                      Fleuve Congo
                    </text>
                  </svg>

                  {INTERVENTION_POINTS.map((pt) => {
                    const isSelected = activePoint.id === pt.id;
                    return (
                      <div
                        key={pt.id}
                        onClick={() => setSelectedPointId(pt.id)}
                        onMouseEnter={() => setSelectedPointId(pt.id)}
                        style={{ left: `${pt.xPercent}%`, top: `${pt.yPercent}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
                      >
                        <div className={`absolute -inset-2 rounded-full animate-ping opacity-75 ${
                          isSelected ? 'bg-amber-400' : 'bg-blue-500'
                        }`}></div>

                        <div className={`relative p-2 rounded-full shadow-xl transition-transform ${
                          isSelected ? 'scale-125 bg-amber-400 text-slate-950 ring-4 ring-amber-300/40' : 'bg-blue-600 text-white hover:scale-110'
                        }`}>
                          <MapPin className="w-4 h-4" />
                        </div>

                        <span className={`absolute top-8 left-1/2 -translate-x-1/2 text-[10px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap shadow-md transition ${
                          isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-900/90 text-white border border-slate-700'
                        }`}>
                          {pt.commune}
                        </span>
                      </div>
                    );
                  })}

                  <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-30 bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-amber-400/40 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{activePoint.district}</span>
                        <h4 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>{activePoint.commune}</span>
                        </h4>
                      </div>
                      <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2.5 py-0.5 rounded-full border border-blue-400/20">
                        {activePoint.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {activePoint.desc}
                    </p>

                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 pt-1 border-t border-slate-800/80">
                      <span>Bénéficiaires : <strong className="text-white">{activePoint.beneficiaries}</strong></span>
                      <button
                        onClick={() => {
                          setSelectedCampaignId(null);
                          setIsDonateModalOpen(true);
                        }}
                        className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                      >
                        <span>Soutenir cette zone</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {INTERVENTION_POINTS.map((pt) => {
                    const isSelected = activePoint.id === pt.id;
                    return (
                      <button
                        key={pt.id}
                        onClick={() => setSelectedPointId(pt.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          isSelected 
                            ? 'bg-amber-400/10 border-amber-400/60 ring-2 ring-amber-400/30' 
                            : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-white">{pt.commune}</span>
                          <span className="text-[9px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full border border-blue-400/20">
                            {pt.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">{pt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Financial Allocation Card */}
              <div className="bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl space-y-6">
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-amber-400" />
                  <span>{extra.financialTitle}</span>
                </h3>

                <div className="space-y-4">
                  {[
                    { title: extra.financialDirect, percent: 85, color: 'bg-blue-500' },
                    { title: extra.financialLogistics, percent: 10, color: 'bg-amber-400' },
                    { title: extra.financialEmergency, percent: 5, color: 'bg-blue-400' }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-200">
                        <span>{item.title}</span>
                        <span className="font-bold tabular-nums text-amber-400">{item.percent}%</span>
                      </div>
                      <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden">
                        <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.percent}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-slate-900 p-6 rounded-2xl border-2 border-blue-500/50 shadow-2xl space-y-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="p-3 bg-amber-400/20 text-amber-400 rounded-2xl border border-amber-400/30 shrink-0">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-500/30">
                            Document Certifié PDF
                          </span>
                          <span className="text-[10px] text-amber-300 font-bold">3,5 MB</span>
                        </div>
                        <h4 className="font-black text-white text-base sm:text-lg mt-1">
                          Rapport Annuel d'Activité & Bilan Financier {selectedReportYear}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Consultez ou téléchargez l'audit officiel des opérations terrain, secours d'urgence, et budget audité de la fondation à Kinshasa.
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 bg-slate-950 p-1.5 rounded-xl border border-slate-800 flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-400 px-2">Année:</span>
                      {['2025-2026', '2024-2025'].map((yr) => (
                        <button
                          key={yr}
                          onClick={() => setSelectedReportYear(yr)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                            selectedReportYear === yr 
                              ? 'bg-amber-400 text-slate-950 font-black shadow' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] font-semibold text-slate-300 pt-2 border-t border-slate-800">
                    <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                      <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>Audit financier 100% transparent</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                      <Users className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Bilan de 1,450+ familles secourues</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                      <FileCheck className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>Sceau officiel du Conseil</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button 
                      onClick={generateAnnualReportPDF}
                      className="w-full sm:w-auto flex-1 py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition hover:-translate-y-0.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>{`${t.transparencyDownloadPdf} (${selectedReportYear})`}</span>
                    </button>

                    <button 
                      onClick={() => setIsAnnualReportModalOpen(true)}
                      className="w-full sm:w-auto py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition"
                    >
                      <Eye className="w-4 h-4 text-amber-400" />
                      <span>{t.transparencyReportButton}</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: FAQ */}
          {activeTab === 'faq' && (
            <div className="px-6 py-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
              
              <div className="text-center space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-950/80 px-3.5 py-1 rounded-full border border-blue-800">
                  {lang === 'FR' ? 'Réponses Claires' : 'Clear Answers'}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {t.faqTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                  {t.faqSubtitle}
                </p>
              </div>

              <div className="space-y-3">
                {currentFaqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div 
                      key={idx} 
                      className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden transition"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:bg-slate-700/40"
                      >
                        <span className="flex items-center gap-2">
                          <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>{faq.q}</span>
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-amber-400' : ''}`} />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-700/40 bg-slate-900/40">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* --- SECTION: POSER UNE QUESTION SPÉCIFIQUE --- */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950/80 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl space-y-6 mt-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/80 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-amber-400/20 text-amber-400 rounded-2xl border border-amber-400/30">
                      <HelpCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-white">
                        {t.faqAskQuestionTitle}
                      </h3>
                      <p className="text-xs text-slate-300">
                        {t.faqAskQuestionSubtitle}
                      </p>
                    </div>
                  </div>

                  {isChatbotVisible && (
                    <button
                      onClick={() => setIsChatbotOpen(true)}
                      className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl shadow-lg border border-purple-400/30 flex items-center gap-2 transition"
                    >
                      <Bot className="w-4 h-4 text-amber-300 animate-bounce" />
                      <span>Poser à Lisa Muska (IA)</span>
                    </button>
                  )}
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customFaqQuestion.trim()) return;
                    
                    const newTicketId = `QST-2026-${Math.floor(1000 + Math.random() * 9000)}`;
                    const newQ = {
                      id: newTicketId,
                      name: customFaqName || 'Anonyme',
                      category: customFaqCategory,
                      question: customFaqQuestion,
                      date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
                    };

                    setSubmittedFaqQuestions(prev => [newQ, ...prev]);
                    showToast(t.faqSubmittedSuccess);
                    setCustomFaqQuestion('');
                    setCustomFaqName('');
                    setCustomFaqContact('');
                  }}
                  className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">{t.faqInputName}</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Patient Mukendi"
                        value={customFaqName}
                        onChange={(e) => setCustomFaqName(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">{t.faqInputContact}</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: patient@gmail.com ou +243..."
                        value={customFaqContact}
                        onChange={(e) => setCustomFaqContact(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">{extra.contactSubjectLabel}</label>
                    <select 
                      value={customFaqCategory}
                      onChange={(e) => setCustomFaqCategory(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                    >
                      <option value="Général">Général & Fondation</option>
                      <option value="Dons & Mobile Money">Dons & Paiement Mobile Money / Visa</option>
                      <option value="Transparence & Rapport">Transparence & Rapport PDF Certifié</option>
                      <option value="Carte Membre">Carte de Membre Numérique (BVE-2026-8842)</option>
                      <option value="Projets Kinshasa">Projets Terrain (Masina, Ndjili, Bumbu, Maluku...)</option>
                      <option value="Bénévolat">Bénévolat & Volontariat</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">{t.faqInputQuestion}</label>
                    <textarea 
                      rows={3}
                      required
                      placeholder={t.faqInputQuestion}
                      value={customFaqQuestion}
                      onChange={(e) => setCustomFaqQuestion(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
                    ></textarea>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <button 
                      type="submit"
                      className="w-full sm:w-auto py-3 px-6 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.faqSubmitQuestion}</span>
                    </button>

                    <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      <span>{t.faqSubmittedSuccess.slice(0, 40)}...</span>
                    </span>
                  </div>
                </form>

                {/* Mes questions posées en session */}
                {submittedFaqQuestions.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                      Vos Questions Soumises ({submittedFaqQuestions.length})
                    </h4>
                    <div className="space-y-2">
                      {submittedFaqQuestions.map((q) => (
                        <div key={q.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">{q.name} ({q.category})</span>
                            <span className="text-[10px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">{q.id}</span>
                          </div>
                          <p className="text-slate-300 text-xs italic">"{q.question}"</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                            <span>Envoyée le {q.date}</span>
                            <span className="text-blue-400 font-bold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              <span>Transmise au pôle support</span>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

        </main>

        {/* --- MOBILE BOTTOM NAVIGATION BAR --- */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/90 py-2 px-1.5 flex items-center justify-around shadow-2xl">
          {[
            { id: 'home', label: t.navHome, icon: Home },
            { id: 'actions', label: t.navActions, icon: Layers },
            { id: 'transparency', label: t.navTransparency, icon: PieChart },
            { id: 'gallery', label: lang === 'FR' ? 'Galerie' : 'Gallery', icon: ImageIcon },
            { id: 'about', label: t.navAbout, icon: Info }
          ].map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                title={item.label}
                className={`relative flex flex-col items-center gap-1 py-1 px-1.5 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-amber-400 font-bold scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <IconComponent className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                </div>
                <span className="text-[10px] tracking-tight leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* --- FLOATING CHATBOT "LISA MUSKA" BUBBLE (MASQUÉE) --- */}
        {isChatbotVisible && (
          <div ref={chatbotRef}>
            <button
              onClick={() => setIsChatbotOpen(!isChatbotOpen)}
              className="fixed bottom-36 right-5 md:bottom-24 md:right-8 z-40 bg-gradient-to-tr from-purple-600 via-indigo-600 to-purple-500 text-white p-3.5 rounded-full shadow-2xl shadow-purple-500/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-2 border-purple-300/60 group"
              title="Discuter avec Lisa Muska - Assistante IA"
            >
              <div className="relative">
                <Bot className="w-6 h-6 text-amber-300" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 border-2 border-slate-900 rounded-full animate-pulse"></span>
              </div>
              <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 text-xs font-black text-amber-300">
                Lisa Muska (IA)
              </span>
            </button>

            {/* --- 🤖 CHATBOT INTERACTIF LISA MUSKA WINDOW --- */}
            {isChatbotOpen && (
              <div className="fixed bottom-20 right-4 sm:right-8 z-50 w-[calc(100vw-2rem)] sm:w-96 rounded-3xl bg-slate-900 text-white border border-slate-700 shadow-2xl flex flex-col max-h-[550px] overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="p-4 bg-gradient-to-r from-purple-900 via-slate-900 to-indigo-950 border-b border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 to-amber-400 text-slate-950 flex items-center justify-center font-black shadow border border-purple-300/40">
                        <Bot className="w-6 h-6 text-slate-950" />
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-blue-400 border-2 border-slate-900 rounded-full"></span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-extrabold text-white text-sm">Lisa Muska</h3>
                        <span className="text-[9px] font-black text-amber-300 bg-amber-400/20 px-1.5 py-0.2 rounded border border-amber-400/30">IA Guide</span>
                      </div>
                      <p className="text-[10px] text-purple-200 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>Assistante Virtuelle de la Fondation</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setIsChatbotOpen(false)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Quick Suggestion Chips */}
                <div className="p-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[10px]">
                  {[
                    { label: '💰 Don M-Pesa / Visa', prompt: 'Comment faire un don M-Pesa ou Visa ?' },
                    { label: '📍 Projets Kinshasa', prompt: 'Quels sont vos projets actuels à Kinshasa ?' },
                    { label: '🆔 Carte Membre', prompt: 'Où puis-je trouver ma carte de membre ?' },
                    { label: '📊 Transparence', prompt: 'Comment les dons sont-ils utilisés ?' }
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendChatMessage(chip.prompt)}
                      className="shrink-0 px-2.5 py-1 bg-slate-800 hover:bg-purple-900/60 text-slate-200 hover:text-amber-300 rounded-full border border-slate-700 hover:border-amber-400/40 transition whitespace-nowrap font-medium"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Chat Messages Container */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-900/90 text-xs">
                  {chatMessages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'lisa' && (
                        <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div className={`max-w-[82%] rounded-2xl p-3 space-y-1 ${
                        msg.sender === 'user'
                          ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-medium rounded-tr-none'
                          : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-none leading-relaxed'
                      }`}>
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                        <div className={`text-[9px] text-right ${msg.sender === 'user' ? 'text-slate-800 font-bold' : 'text-slate-400'}`}>
                          {msg.time}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isChatbotTyping && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs italic bg-slate-800/50 p-2.5 rounded-2xl max-w-[70%] border border-slate-700/50">
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                      <span>Lisa Muska rédige sa réponse...</span>
                    </div>
                  )}
                </div>

                {/* Input Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                  className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Posez votre question à Lisa Muska..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-900 text-white text-xs p-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isChatbotTyping}
                    className="p-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl shadow transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            )}
          </div>
        )}

        {/* --- FLOATING DONATION BUTTON (FAB) --- */}
        <button
          onClick={() => {
            setSelectedCampaignId(null);
            setIsDonateModalOpen(true);
          }}
          className="fixed bottom-20 right-5 md:bottom-8 md:right-8 z-40 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 p-4 rounded-full shadow-2xl shadow-amber-500/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-2 border-amber-200"
          title={extra.quickDonateTooltip}
        >
          <Heart className="w-6 h-6 fill-slate-950" />
        </button>

        {/* --- 📢 MODAL SOCIAL SHARE CAMPAGNE --- */}
        {shareCampaignModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 text-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-5 border border-slate-800">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-amber-400" />
                  <h3 className="font-extrabold text-white text-base">Partager ce Projet Terrain</h3>
                </div>
                <button 
                  onClick={() => setShareCampaignModal(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Campaign Preview Summary */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-center gap-3">
                <img 
                  src={shareCampaignModal.image} 
                  alt={shareCampaignModal.title} 
                  onError={handleImageError}
                  className="w-14 h-14 rounded-xl object-cover ring-2 ring-blue-500/30 shrink-0" 
                />
                <div className="overflow-hidden">
                  <span className="text-[10px] font-bold text-blue-400 uppercase block">{shareCampaignModal.category} • {shareCampaignModal.location}</span>
                  <h4 className="font-extrabold text-white text-xs leading-snug truncate">{shareCampaignModal.title}</h4>
                  <span className="text-[10px] text-slate-400 block truncate">{shareCampaignModal.beneficiaries}</span>
                </div>
              </div>

              {/* Social Network Share Grid */}
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-slate-300 block">Choisissez votre réseau social :</span>
                
                <div className="grid grid-cols-2 gap-2 text-xs font-extrabold">
                  <button
                    onClick={() => handleSocialShare('whatsapp', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition shadow"
                  >
                    <MessageCircle className="w-4 h-4 fill-white/20" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('facebook', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition shadow"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Facebook</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('twitter', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center gap-2 transition"
                  >
                    <span className="font-mono font-black text-amber-400">𝕏</span>
                    <span>X (Twitter)</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('linkedin', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white flex items-center justify-center gap-2 transition shadow"
                  >
                    <Users className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('instagram', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-95 text-white flex items-center justify-center gap-2 transition shadow"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Instagram</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('tiktok', shareCampaignModal.title, shareCampaignModal.desc)}
                    className="p-3 rounded-2xl bg-slate-950 hover:bg-slate-900 border border-cyan-500/40 text-cyan-400 flex items-center justify-center gap-2 transition shadow"
                  >
                    <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                    <span>TikTok</span>
                  </button>
                </div>

                <button
                  onClick={() => handleSocialShare('copy', shareCampaignModal.title, shareCampaignModal.desc)}
                  className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition border border-slate-700"
                >
                  <Copy className="w-4 h-4 text-amber-400" />
                  <span>Copier le lien direct de partage</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* --- 📖 MODAL LECTEUR NUMÉRIQUE RAPPORT ANNUEL --- */}
        {isAnnualReportModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 text-white w-full max-w-3xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto border border-slate-800">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                      Rapport Numérique Officiel
                    </span>
                    <h3 className="font-extrabold text-white text-base sm:text-lg mt-0.5">
                      Rapport Annuel d'Activité {selectedReportYear}
                    </h3>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAnnualReportModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 text-xs text-slate-200 leading-relaxed bg-slate-950 p-6 rounded-2xl border border-slate-800">
                
                <div className="border-b border-slate-800 pb-4 space-y-1">
                  <h4 className="text-base font-black text-white uppercase tracking-tight">FONDATION BIEN VIVRE ENSEMBLE (RDC)</h4>
                  <p className="text-amber-400 font-bold">Rapport d'Activité Synthétique & Bilan Comptable Certifié {selectedReportYear}</p>
                  <span className="text-[10px] text-slate-400 block font-mono">Document officiel visé par le Conseil d'Administration • Siège Kinshasa</span>
                </div>

                <div className="space-y-2">
                  <h5 className="font-extrabold text-white text-sm text-blue-400">1. Résumé Exécutif & Mot du Président</h5>
                  <p className="text-slate-300">
                    Au cours de l'exercice {selectedReportYear}, la Fondation Bien Vivre Ensemble a concentré ses efforts sur l'assistance directe aux populations vulnérables des districts de la Tshangu, Mont-Amba et Funa à Kinshasa. Grâce à une rigueur comptable absolue et au dévouement de nos bénévoles, 85% de chaque dollar reçu a été directement injecté dans les vivres d'urgence, la santé et l'apprentissage des métiers pour les mères de famille.
                  </p>
                </div>

                <div className="space-y-3">
                  <h5 className="font-extrabold text-white text-sm text-blue-400">2. Tableau de Performance Terrain</h5>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse border border-slate-800 text-[11px]">
                      <thead>
                        <tr className="bg-slate-900 text-amber-300 font-bold border-b border-slate-800">
                          <th className="p-2.5">Domaine d'Action</th>
                          <th className="p-2.5">Réalisation Chiffrée</th>
                          <th className="p-2.5">Taux de Réussite</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        <tr>
                          <td className="p-2.5 font-semibold text-white">Vivres d'Urgence (Masina & Ndjili)</td>
                          <td className="p-2.5 text-slate-300">1,450+ Familles secourues</td>
                          <td className="p-2.5 text-blue-400 font-bold">100% Atteint</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-semibold text-white">Formation Couture (Mont-Ngafula)</td>
                          <td className="p-2.5 text-slate-300">120 Jeunes Femmes autonome</td>
                          <td className="p-2.5 text-blue-400 font-bold">100% Atteint</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-semibold text-white">Kits Scolaires (Kimbanseke)</td>
                          <td className="p-2.5 text-slate-300">500 Orphelins scolarisés</td>
                          <td className="p-2.5 text-blue-400 font-bold">100% Atteint</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-semibold text-white">Soins Médicaux Mobiles (Bumbu)</td>
                          <td className="p-2.5 text-slate-300">820 Consultations offertes</td>
                          <td className="p-2.5 text-blue-400 font-bold">100% Atteint</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="font-extrabold text-white text-sm text-blue-400">3. Affectation des Ressources Financières</h5>
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between items-center text-xs">
                      <span>Actions Terrain Directes (85%) :</span>
                      <strong className="text-blue-400 font-mono">$121,125.00 USD</strong>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span>Logistique & Acheminement Kinshasa (10%) :</span>
                      <strong className="text-amber-400 font-mono">$14,250.00 USD</strong>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span>Réserve d'Urgence Sanitaire (5%) :</span>
                      <strong className="text-blue-400 font-mono">$7,125.00 USD</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>Audit certifié externe</span>
                  <span>Fait à Kinshasa, RDC</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsAnnualReportModalOpen(false);
                    generateAnnualReportPDF();
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger le Rapport Complet (PDF)</span>
                </button>
                <button
                  onClick={() => setIsAnnualReportModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
                >
                  Fermer
                </button>
              </div>

            </div>
          </div>
        )}

        {/* --- MODAL ARTICLE ACTUALITÉ AVEC BOUTONS DE PARTAGE SOCIAL --- */}
        {selectedArticle && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 text-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto border border-slate-800">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-blue-400 bg-blue-950/90 px-3 py-1 rounded-full border border-blue-500/30">
                  {selectedArticle.category}
                </span>
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  {selectedArticle.title}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-medium">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>{selectedArticle.author}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>{selectedArticle.date}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" />
                    <span>{selectedArticle.location}</span>
                  </span>
                </div>

                <div className="relative h-60 rounded-2xl overflow-hidden border border-slate-800 my-4">
                  <img 
                    src={selectedArticle.image} 
                    alt={selectedArticle.title} 
                    onError={handleImageError}
                    className="w-full h-full object-cover" 
                  />
                </div>

                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  {selectedArticle.content}
                </p>
              </div>

              {/* 📲 BARRE DE PARTAGE SOCIAL POUR LES ACTUALITÉS */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <Share2 className="w-4 h-4" />
                    <span>Partager cet article sur vos réseaux :</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Sensibiliser & Mobiliser</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-extrabold">
                  <button
                    onClick={() => handleSocialShare('whatsapp', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-white/20" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('facebook', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Facebook</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('twitter', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-white flex items-center justify-center gap-2 transition hover:bg-slate-800"
                  >
                    <span className="font-mono font-black text-amber-400">𝕏</span>
                    <span>X</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('linkedin', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-sky-700 hover:bg-sky-600 text-white flex items-center justify-center gap-2 transition"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('instagram', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('tiktok', selectedArticle.title, selectedArticle.excerpt)}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-500/40 text-cyan-400 flex items-center justify-center gap-2 transition"
                  >
                    <Zap className="w-3.5 h-3.5 fill-cyan-400" />
                    <span>TikTok</span>
                  </button>

                  <button
                    onClick={() => handleSocialShare('copy', selectedArticle.title, selectedArticle.excerpt)}
                    className="col-span-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center gap-2 transition"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Copier le lien</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
                <button 
                  onClick={() => {
                    setSelectedArticle(null);
                    setSelectedCampaignId(null);
                    setIsDonateModalOpen(true);
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Heart className="w-4 h-4 fill-slate-950" />
                  <span>Soutenir ces interventions</span>
                </button>
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
                >
                  Fermer l'article
                </button>
              </div>

            </div>
          </div>
        )}

        {/* --- LIGHTBOX GALERIE PHOTO MODAL --- */}
        {lightboxPhotoIndex !== null && (
          <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-lg flex items-center justify-center p-4 animate-in fade-in duration-200">
            {(() => {
              const photo = GALLERY_PHOTOS[lightboxPhotoIndex];
              return (
                <div className="relative w-full max-w-4xl bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col max-h-[90vh]">
                  
                  <div className="p-4 bg-slate-950 flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                        {photo.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {lightboxPhotoIndex + 1} / {GALLERY_PHOTOS.length}
                      </span>
                    </div>

                    <button 
                      onClick={() => setLightboxPhotoIndex(null)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="relative flex-1 bg-slate-950 flex items-center justify-center min-h-[300px] max-h-[60vh] overflow-hidden p-2">
                    <img 
                      src={photo.image} 
                      alt={photo.title} 
                      onError={handleImageError}
                      className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" 
                    />

                    <button 
                      onClick={prevLightboxPhoto}
                      className="absolute left-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-xl transition"
                      title="Photo précédente"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>

                    <button 
                      onClick={nextLightboxPhoto}
                      className="absolute right-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-xl transition"
                      title="Photo suivante"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="p-5 bg-slate-900 border-t border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-extrabold text-white text-base sm:text-lg">
                        {photo.title}
                      </h3>
                      <span className="text-xs font-semibold text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-800">
                        {photo.location} • {photo.date}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {photo.description}
                    </p>
                  </div>

                </div>
              );
            })()}
          </div>
        )}

        {/* --- DONATION BOTTOM SHEET / MODAL --- */}
        {isDonateModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 text-white w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto border border-slate-800">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-500/30">
                    <Heart className="w-5 h-5 fill-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base">
                      {extra.donationModalTitle}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Fondation Bien Vivre Ensemble - Kinshasa
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsDonateModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!donationSuccess ? (
                <form onSubmit={handleDonationSubmit} className="space-y-4">
                  
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">
                      {extra.donationTargetLabel}
                    </label>
                    <select
                      value={selectedCampaignId || ''}
                      onChange={(e) => setSelectedCampaignId(e.target.value ? Number(e.target.value) : null)}
                      className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">{extra.donationGeneralFund}</option>
                      {currentCampaigns.map(c => (
                        <option key={c.id} value={c.id}>{c.title} ({c.location})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setDonationType('ponctuel')}
                      className={`py-2 rounded-xl text-xs font-bold transition ${
                        donationType === 'ponctuel' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400'
                      }`}
                    >
                      {extra.donationOneTime}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDonationType('mensuel')}
                      className={`py-2 rounded-xl text-xs font-bold transition ${
                        donationType === 'mensuel' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400'
                      }`}
                    >
                      {extra.donationMonthly}
                    </button>
                  </div>

                  {paymentMethod !== 'nature' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300">
                        {extra.donationSelectAmount}
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {[5, 10, 25, 50].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setDonationAmount(amt);
                              setCustomAmount('');
                            }}
                            className={`py-2.5 rounded-xl border text-xs font-black transition tabular-nums ${
                              donationAmount === amt && !customAmount
                                ? 'bg-blue-600 text-white border-blue-500 shadow'
                                : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            ${amt}
                          </button>
                        ))}
                      </div>

                      <input
                        type="number"
                        placeholder={extra.donationCustomAmountPlaceholder}
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">
                      {extra.donationMethodLabel}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'mpesa', label: 'Mobile Money (RDC)', icon: Smartphone },
                        { id: 'card', label: 'Carte Bancaire', icon: CreditCard },
                        { id: 'nature', label: 'Don en Nature', icon: PackageCheck }
                      ].map((pm) => {
                        const IconComponent = pm.icon;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id as any)}
                            className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition ${
                              paymentMethod === pm.id
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-extrabold'
                                : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800'
                            }`}
                          >
                            <IconComponent className="w-4 h-4 text-amber-400" />
                            <span className="text-[10px] leading-tight">{pm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod === 'mpesa' && (
                    <div className="space-y-1 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <label className="text-[11px] font-bold text-slate-400">Opérateur Mobile Money RDC</label>
                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {['M-Pesa', 'Orange', 'Airtel', 'Africell'].map(op => (
                          <button
                            key={op}
                            type="button"
                            onClick={() => setMobileOperator(op)}
                            className={`py-1.5 text-[11px] font-bold rounded-lg border transition ${
                              mobileOperator === op 
                                ? 'bg-blue-600 text-white border-blue-500' 
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}
                          >
                            {op}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      placeholder={extra.donationNamePlaceholder}
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="tel"
                      required
                      placeholder={paymentMethod === 'mpesa' ? "Téléphone Mobile Money (ex: +243 81...)" : "Numéro de Téléphone / WhatsApp"}
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                  >
                    <span>
                      {paymentMethod === 'nature' 
                        ? extra.donationConfirmInKind
                        : `${extra.donationValidateAmount} $${activeAmount} USD`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>Transaction 100% sécurisée & rapportée</span>
                  </p>
                </form>
              ) : (
                <div className="text-center py-4 space-y-5 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto text-blue-400 border border-blue-500/40">
                    <CheckCircle className="w-10 h-10" />
                  </div>

                  <div>
                    <h4 className="text-xl font-black text-white">
                      {`${extra.donationThankYou}, ${donorName || "Donateur"} !`}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1">
                      {paymentMethod === 'nature' 
                        ? extra.donationSuccessRecorded
                        : `${extra.donationSuccessProcessed} ($${activeAmount} USD)`}
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl text-left border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Réf. Reçu :</span>
                      <span className="font-bold text-amber-400">{receiptTxId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fondation :</span>
                      <span className="font-bold text-white">Bien Vivre Ensemble (RDC)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Bénéficiaire :</span>
                      <span className="font-bold text-blue-400">
                        {selectedCampaignId 
                          ? (currentCampaigns.find(c => c.id === selectedCampaignId)?.title || "Projet")
                          : extra.donationGeneralFund}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mode :</span>
                      <span className="font-bold text-white uppercase">{paymentMethod === 'mpesa' ? `${mobileOperator} Mobile Money` : paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Statut :</span>
                      <span className="font-bold text-blue-400 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Validé</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => showToast(extra.receiptSentWhatsApp)}
                      className="flex-1 py-3 bg-blue-800 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl transition"
                    >
                      {extra.donationSendWhatsApp}
                    </button>
                    <button
                      onClick={resetDonation}
                      className="flex-1 py-3 bg-amber-400 text-slate-950 font-black text-xs rounded-xl hover:bg-amber-300 transition"
                    >
                      {extra.donationClose}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
