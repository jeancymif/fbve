import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  X,
  Check,
  Apple,
  Chrome,
  Share2,
  PlusSquare,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'primary' | 'subtle' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'primary',
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, swReady, install, deferredPrompt } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      setIsPrompting(true);
      try {
        const accepted = await install();
        if (accepted) {
          setInstallSuccess(true);
          setTimeout(() => setInstallSuccess(false), 4000);
          return;
        }
      } finally {
        setIsPrompting(false);
      }
    }
    setShowModal(true);
  };

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        disabled={isPrompting}
        title={isInstallable ? "Installer l'application en un clic" : "Télécharger et installer l'application (PWA)"}
        className={`inline-flex items-center justify-center gap-2 font-bold text-xs rounded-xl transition duration-200 cursor-pointer disabled:opacity-70 ${
          installSuccess
            ? 'px-4 py-2 bg-emerald-600 text-white border border-emerald-400/30'
            : variant === 'primary'
            ? 'px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white shadow-lg shadow-blue-600/25 border border-blue-400/30'
            : variant === 'subtle'
            ? 'px-3 py-1.5 bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80'
            : 'p-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg'
        } ${className}`}
      >
        {installSuccess ? (
          <>
            <Check className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Installée !</span>
          </>
        ) : (
          <>
            <Download className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">
              {variant === 'compact'
                ? 'App'
                : isIOS
                ? 'Installer sur iOS'
                : isInstallable
                ? "Installer l'App (1 clic)"
                : "Télécharger l'App (PWA)"}
            </span>
          </>
        )}
      </button>

      {/* Installation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden animate-fadeIn">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/40 shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Installer l'Application BVE</h3>
                <p className="text-xs text-slate-400">Fondation Bien Vivre Ensemble (Kinshasa)</p>
              </div>
            </div>

            {swReady && (
              <div className="mb-4 px-3 py-2 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center gap-2 text-[11px] text-blue-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Application web vérifiée et prête pour l'installation hors-ligne.</span>
              </div>
            )}

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Installez l'application officielle directement sur votre téléphone ou ordinateur pour un accès instantané et un mode hors-ligne complet.
            </p>

            {/* Native Install Button if browser prompt is ready */}
            {deferredPrompt && (
              <button
                onClick={async () => {
                  const accepted = await install();
                  if (accepted) {
                    setInstallSuccess(true);
                    setShowModal(false);
                  }
                }}
                className="mb-4 w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Lancer le téléchargement et l'installation maintenant
              </button>
            )}

            {/* Embedded iframe notice + direct top-level tab CTA */}
            {isInIframe && !deferredPrompt && (
              <div className="mb-4 p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2.5 text-xs">
                <p className="text-amber-200 font-semibold leading-relaxed">
                  Votre navigateur bloque l'installation PWA directe depuis un aperçu intégré. Ouvrez l'application dans un onglet autonome pour déclencher l'installation officielle en 1 clic :
                </p>
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Ouvrir en plein écran pour installer l'App
                </a>
              </div>
            )}

            <div className="space-y-3 mb-5 text-xs">
              {/* Android / Chrome / Edge */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
                <div className="flex items-center gap-2 text-blue-400 font-bold mb-1">
                  <Chrome className="w-4 h-4" />
                  <span>Android, Chrome & Edge (Bureau)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Dans la barre d'adresse ou le menu <strong>⋮</strong> du navigateur, cliquez sur l'icône d'installation ou sur <strong>"Installer l'application"</strong>.
                </p>
              </div>

              {/* iPhone / Safari */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
                <div className="flex items-center gap-2 text-slate-200 font-bold mb-1">
                  <Apple className="w-4 h-4" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <div className="text-slate-300 space-y-1">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>1. Appuyez sur le bouton <strong>Partager</strong> en bas de Safari.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PlusSquare className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>2. Faites défiler et touchez <strong>"Sur l'écran d'accueil"</strong>.</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Compris, fermer
            </button>
          </div>
        </div>
      )}
    </>
  );
};
