import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Heart,
  MapPin,
  Calendar,
  Share2,
  ZoomIn,
  X,
  Sparkles,
  Filter,
  CheckCircle,
} from 'lucide-react';
import { SupportedLanguage } from './translations';

interface GalleryItem {
  id: number;
  title: string;
  category: 'Urgence' | 'Santé' | 'Éducation' | 'Eau Potable' | 'Autonomisation';
  commune: string;
  date: string;
  image: string;
  desc: string;
  beneficiaries: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 1,
    title: "Distribution de vivres à Ndjili & Masina",
    category: "Urgence",
    commune: "Ndjili - Tshangu",
    date: "Novembre 2026",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1000",
    desc: "Soutien direct aux familles touchées par les inondations récentes avec la distribution de sacs de farine, huile et haricots.",
    beneficiaries: "350+ familles",
  },
  {
    id: 2,
    title: "Caravane Médicale Gratuite à Bumbu",
    category: "Santé",
    commune: "Bumbu - Funa",
    date: "Octobre 2026",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1000",
    desc: "Consultations de pédiatrie, dépistage du paludisme et distribution gratuite de traitements essentiels pour les enfants et mères.",
    beneficiaries: "800+ patients",
  },
  {
    id: 3,
    title: "Remise de kits scolaires à Kimbanseke",
    category: "Éducation",
    commune: "Kimbanseke - Tshangu",
    date: "Septembre 2026",
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=1000",
    desc: "Fourniture de cahiers, sacs à dos et prise en charge des frais de scolarité pour les orphelins de la commune.",
    beneficiaries: "500 élèves",
  },
  {
    id: 4,
    title: "Forage d'eau solaire à Maluku",
    category: "Eau Potable",
    commune: "Maluku",
    date: "Août 2026",
    image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&q=80&w=1000",
    desc: "Installation d'une station de pompage solaire autonome pour garantir l'accès permanent à l'eau potable aux riverains.",
    beneficiaries: "2 500+ habitants",
  },
  {
    id: 5,
    title: "Atelier couture et autonomisation des femmes",
    category: "Autonomisation",
    commune: "Mont-Ngafula - Mont-Amba",
    date: "Novembre 2026",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=1000",
    desc: "Remise de machines à coudre professionnelles et formation certifiante en micro-entrepreneuriat pour 120 jeunes femmes.",
    beneficiaries: "120 femmes",
  },
  {
    id: 6,
    title: "Cantine solidaire et parrainage à Kalamu",
    category: "Urgence",
    commune: "Kalamu - Funa",
    date: "Octobre 2026",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&q=80&w=1000",
    desc: "Préparation et distribution quotidienne de repas chauds nutritifs pour les enfants des rues et orphelins de la commune.",
    beneficiaries: "180 enfants",
  },
];

interface GalleryPageProps {
  lang: SupportedLanguage;
  onDonateClick: () => void;
  onToast: (msg: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ lang, onDonateClick, onToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');
  const [activeLightboxItem, setActiveLightboxItem] = useState<GalleryItem | null>(null);

  const categories = ['Toutes', 'Urgence', 'Santé', 'Éducation', 'Eau Potable', 'Autonomisation'];

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    if (selectedCategory === 'Toutes') return true;
    return item.category === selectedCategory;
  });

  const handleShare = async (item: GalleryItem) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: item.title,
          text: item.desc,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        onToast(lang === 'FR' ? "Lien de la galerie copié !" : "Gallery link copied!");
      }
    } catch {
      onToast(lang === 'FR' ? "Partage indisponible." : "Sharing unavailable.");
    }
  };

  return (
    <div className="px-4 sm:px-6 py-8 max-w-6xl mx-auto space-y-10 animate-in fade-in duration-300">
      {/* Hero Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1.5 rounded-full border border-amber-400/30">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{lang === 'FR' ? 'Galerie Photo & Actions' : 'Photo Gallery & Impact'}</span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          {lang === 'FR' ? 'Nos Actions sur le Terrain en Images' : 'Our Actions in Pictures'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {lang === 'FR'
            ? "Découvrez l'impact concret de vos dons à travers les communes de Kinshasa : secours d'urgence, cliniques mobiles, forages solaires et centres de formation."
            : "Explore the concrete impact of your donations across Kinshasa communes: emergency relief, mobile clinics, solar boreholes and training centers."}
        </p>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-slate-900/80 p-2 rounded-2xl border border-slate-800 shadow-lg">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl hover:border-amber-400/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="relative h-52 overflow-hidden cursor-pointer" onClick={() => setActiveLightboxItem(item)}>
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition" />
              
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-900/90 backdrop-blur-md text-amber-300 border border-amber-400/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{item.category}</span>
              </div>

              <div className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition shadow-lg">
                <ZoomIn className="w-4 h-4 text-amber-400" />
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-200 font-medium">
                <span className="flex items-center gap-1 bg-slate-950/70 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-800">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>{item.commune}</span>
                </span>
                <span className="flex items-center gap-1 bg-slate-950/70 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-800">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{item.date}</span>
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                <h3 className="font-black text-white text-base group-hover:text-amber-400 transition">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {item.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                  Bénéficiaires : {item.beneficiaries}
                </span>

                <button
                  onClick={() => handleShare(item)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Partager cette action"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Call to Action Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 border border-blue-500/30 rounded-3xl p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-black text-white">
            {lang === 'FR' ? "Envie de participer à nos prochaines actions ?" : "Want to join our next actions?"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {lang === 'FR'
              ? "Chaque don ou engagement bénévole permet d'amplifier notre impact dans les quartiers défavorisés de Kinshasa."
              : "Every donation or volunteer engagement helps amplify our impact in disadvantaged neighborhoods of Kinshasa."}
          </p>
        </div>
        <button
          onClick={onDonateClick}
          className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-amber-400/20 transition shrink-0 cursor-pointer flex items-center gap-2"
        >
          <Heart className="w-4 h-4 fill-slate-950" />
          <span>{lang === 'FR' ? "Soutenir la Fondation" : "Support Foundation"}</span>
        </button>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => setActiveLightboxItem(null)}
                className="p-2.5 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white border border-slate-700 shadow-xl cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative h-72 sm:h-96 w-full bg-slate-950">
              <img
                src={activeLightboxItem.image}
                alt={activeLightboxItem.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-6 space-y-4 bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  {activeLightboxItem.category}
                </span>
                <div className="flex items-center gap-3 text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-blue-400" />
                    {activeLightboxItem.commune}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-amber-400" />
                    {activeLightboxItem.date}
                  </span>
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white">
                {activeLightboxItem.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeLightboxItem.desc}
              </p>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/20">
                  Impact : {activeLightboxItem.beneficiaries}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShare(activeLightboxItem)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Partager</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveLightboxItem(null);
                      onDonateClick();
                    }}
                    className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer"
                  >
                    Faire un Don
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
