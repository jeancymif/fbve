import React, { useState, useEffect } from 'react';
import {
  Download,
  Smartphone,
  Monitor,
  Apple,
  Chrome,
  CheckCircle2,
  ExternalLink,
  Share2,
  PlusSquare,
  WifiOff,
  Zap,
  ShieldCheck,
  Copy,
  Check,
  RefreshCw,
  FileDown,
} from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

interface AppDownloadPageProps {
  onToast: (message: string) => void;
}

export const AppDownloadPage: React.FC<AppDownloadPageProps> = ({ onToast }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, swReady, install, deferredPrompt } = usePWAInstall();
  const [isPrompting, setIsPrompting] = useState(false);
  const [installDone, setInstallDone] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isCheckingSw, setIsCheckingSw] = useState(false);
  const [swVerified, setSwVerified] = useState(swReady);

  useEffect(() => {
    setSwVerified(swReady);
  }, [swReady]);

  const safeOriginUrl =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:')
      ? window.location.href
      : 'https://jeancymif.github.io/fbve';

  const handleNativeInstall = async () => {
    if (!deferredPrompt) {
      if (isInIframe) {
        onToast("Ouvrez l'application en plein écran pour déclencher l'installation système.");
      } else if (isIOS) {
        onToast("Sur iPhone/iPad, utilisez le bouton Partager de Safari → Sur l'écran d'accueil.");
      } else {
        onToast("Utilisez l'icône d'installation dans la barre d'adresse de votre navigateur.");
      }
      return;
    }

    setIsPrompting(true);
    try {
      const accepted = await install();
      if (accepted) {
        setInstallDone(true);
        onToast("✅ Application Fondation Bien Vivre Ensemble installée avec succès !");
      } else {
        onToast("Installation annulée. Vous pouvez la relancer à tout moment.");
      }
    } finally {
      setIsPrompting(false);
    }
  };

  const handleVerifyServiceWorker = async () => {
    setIsCheckingSw(true);
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update().catch(() => undefined);
          setSwVerified(true);
          onToast("✅ Service Worker PWA actif et cache hors-ligne à jour.");
          return;
        }
      }
      onToast("Service Worker en cours d'initialisation...");
    } finally {
      setIsCheckingSw(false);
    }
  };

  const handleCopyInstallUrl = async () => {
    try {
      await navigator.clipboard.writeText(safeOriginUrl);
      setCopiedUrl(true);
      onToast("Lien d'installation copié dans le presse-papiers !");
      setTimeout(() => setCopiedUrl(false), 3000);
    } catch {
      onToast("Copiez l'URL depuis la barre d'adresse de votre navigateur.");
    }
  };

  const handleDownloadDesktopLauncher = () => {
    const safeHrefJson = JSON.stringify(safeOriginUrl);
    const launcherContent = [
      '<!DOCTYPE html>',
      '<html lang="fr">',
      '<head>',
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      '  <title>Fondation Bien Vivre Ensemble — Lanceur Application</title>',
      `  <script>window.location.replace(${safeHrefJson});</script>`,
      '</head>',
      '<body style="font-family:system-ui,sans-serif;background:#020617;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">',
      '  <div>',
      '    <h1 style="font-size:20px;margin-bottom:8px;">Fondation Bien Vivre Ensemble</h1>',
      '    <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">Ouverture de l\'application officielle...</p>',
      `    <a href=${safeHrefJson} style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:12px;font-weight:700;">Ouvrir l\'application</a>`,
      '  </div>',
      '</body>',
      '</html>',
    ].join('\n');

    const blob = new Blob([launcherContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Fondation_Bien_Vivre_Ensemble_App.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast("📥 Raccourci d'application téléchargé !");
  };

  const installedState = isInstalled || installDone;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hero Download Card */}
      <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-slate-900 rounded-3xl p-6 sm:p-8 border border-blue-500/30 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-blue-400 p-0.5 shadow-xl shadow-blue-600/30 shrink-0">
              <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center overflow-hidden">
                <img
                  src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
                  alt="Logo Application BVE"
                  className="w-12 h-12 object-contain"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Application Officielle PWA
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    installedState
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : swVerified
                      ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {installedState
                    ? 'Installée sur cet appareil'
                    : swVerified
                    ? 'Prête à installer'
                    : 'Mode Web Standard'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Télécharger l'Application Bien Vivre Ensemble
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                Installez notre application sur Android, iPhone, Windows ou macOS pour recevoir les alertes d'urgence en temps réel, accéder à votre carte de donateur hors-ligne et suivre nos actions sur le terrain sans passer par le navigateur.
              </p>
            </div>
          </div>
        </div>

        {/* Primary Action Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {installedState ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Application déjà installée et opérationnelle en mode autonome</span>
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={() => void handleNativeInstall()}
              disabled={isPrompting}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition flex items-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{isPrompting ? 'Installation en cours...' : "Télécharger & Installer l'App (1 clic)"}</span>
            </button>
          ) : isInIframe ? (
            <a
              href={safeOriginUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition inline-flex items-center gap-2.5"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Ouvrir en plein écran pour installer en 1 clic</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => void handleNativeInstall()}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition flex items-center gap-2.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isIOS ? 'Voir les étapes iPhone / iPad' : "Installer l'application"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadDesktopLauncher}
            className="px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 transition flex items-center gap-2 cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>Télécharger le lanceur (.html)</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyInstallUrl()}
            className="px-4 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-800 transition flex items-center gap-2 cursor-pointer"
          >
            {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-blue-400" />}
            <span>{copiedUrl ? 'Lien copié' : 'Copier le lien'}</span>
          </button>
        </div>

        {/* Notice when previewed inside an embedded iframe */}
        {isInIframe && !installedState && !isInstallable && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-3">
            <ExternalLink className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Vous visualisez actuellement le site dans un aperçu intégré. Par sécurité, les navigateurs autorisent le téléchargement natif PWA uniquement dans un onglet principal : cliquez sur{' '}
              <strong>« Ouvrir en plein écran pour installer en 1 clic »</strong> ci-dessus pour lancer l'installation directe sur votre appareil.
            </p>
          </div>
        )}

        {/* Quick Technical Readiness Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="font-bold text-white">Service Worker</div>
                <div className="text-[11px] text-slate-400">
                  {swVerified ? 'Actif & prêt hors-ligne' : 'En attente de synchronisation'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleVerifyServiceWorker()}
              disabled={isCheckingSw}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              title="Vérifier et mettre à jour le Service Worker"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingSw ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <div className="font-bold text-white">Mode Hors-Ligne</div>
              <div className="text-[11px] text-slate-400">Reçus, carte membre & actions en cache</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="font-bold text-white">Paquet Vérifié</div>
              <div className="text-[11px] text-slate-400">Mises à jour automatiques sécurisées</div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Android */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Android (Chrome / Samsung)</h3>
              <span className="text-[10px] font-bold text-emerald-400">Installation native WebAPK</span>
            </div>
          </div>
          <ol className="text-xs text-slate-300 space-y-2 leading-relaxed list-decimal list-inside">
            <li>Ouvrez le site dans <strong>Chrome</strong> ou <strong>Edge</strong> sur Android.</li>
            <li>Cliquez sur <strong>« Télécharger & Installer l'App »</strong> ou sur le menu <strong>⋮</strong> du navigateur.</li>
            <li>Touchez <strong>« Installer l'application »</strong> pour ajouter l'icône officielle sur votre écran d'accueil.</li>
          </ol>
        </div>

        {/* Desktop */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Windows & macOS</h3>
              <span className="text-[10px] font-bold text-blue-400">Application Bureau autonome</span>
            </div>
          </div>
          <ol className="text-xs text-slate-300 space-y-2 leading-relaxed list-decimal list-inside">
            <li>Dans <strong>Chrome</strong> ou <strong>Microsoft Edge</strong>, cliquez sur le bouton d'installation en haut à droite de la barre d'adresse.</li>
            <li>Confirmez <strong>« Installer »</strong> pour lancer l'application dans sa propre fenêtre dédiée.</li>
            <li>Vous pouvez également conserver le lanceur <code>.html</code> sur votre bureau.</li>
          </ol>
        </div>

        {/* iOS Safari */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-white flex items-center justify-center">
              <Apple className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">iPhone & iPad (Safari)</h3>
              <span className="text-[10px] font-bold text-amber-400">Écran d'accueil iOS</span>
            </div>
          </div>
          <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
            <div className="flex items-start gap-2">
              <Chrome className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Ouvrez cette page directement dans <strong>Safari</strong>.</span>
            </div>
            <div className="flex items-start gap-2">
              <Share2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Touchez l'icône <strong>Partager</strong> dans la barre inférieure de Safari.</span>
            </div>
            <div className="flex items-start gap-2">
              <PlusSquare className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Sélectionnez <strong>« Sur l'écran d'accueil »</strong> puis validez <strong>Ajouter</strong>.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
