import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield, ShieldCheck, ShieldAlert, CheckCircle, AlertTriangle, Users, HeartHandshake,
  DollarSign, Plus, Download, Edit3, Trash2, Power, Eye,
  Search, Lock, Check, CheckCheck, Megaphone, X, KeyRound, Loader2, ServerOff,
  RefreshCw, Activity, Ban, Unlock, FileWarning, Award
} from 'lucide-react';
import { callSecureProxy, ProxyApiError, ProxyEndpointKey } from './lib/apiProxy';

export interface AdminCampaign {
  id: number;
  title: string;
  category: string;
  status: string;
  image: string;
  raised: number;
  target: number;
  beneficiaries: string;
  location: string;
  desc: string;
  badge: string;
  views: number;
}

export interface AdminDonation {
  id: string;
  txId: string;
  donorName: string;
  email: string;
  phone: string;
  date: string;
  amountUSD: number;
  paymentMethod: string;
  operator?: string;
  campaignTitle: string;
  status: 'Validé' | 'En attente' | 'Rejeté';
  receiptNumber: string;
}

export interface AdminVolunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  commune: string;
  skills: string;
  availability: string;
  status: 'Nouveau' | 'Contacté' | 'Validé' | 'En mission';
  date: string;
}

export interface AdminEmergencyAlert {
  active: boolean;
  text: string;
  badge: string;
  updatedAt: string;
}

interface AuthStatusResponse {
  configured: boolean;
  envLocked: boolean;
  authenticated: boolean;
  adminEmail?: string;
}

export interface SecurityAuditCheck {
  id: string;
  category: string;
  title: string;
  status: 'Conforme' | 'Avertissement';
  detail: string;
}

export interface SecurityAuditResult {
  score: number;
  status: string;
  auditedAt: string;
  totalChecks: number;
  passedChecks: number;
  checks: SecurityAuditCheck[];
}

export interface QuarantinedIpRecord {
  ip: string;
  reason: string;
  blockedAt: string;
  expiresAtMs: number;
  strikes: number;
}

export interface SecurityIncidentReport {
  id: string;
  timestamp: string;
  timestampMs: number;
  attackType: string;
  severity: 'Critique' | 'Élevée' | 'Moyenne';
  ip: string;
  targetPath: string;
  method: string;
  actionTaken: string;
  summary: string;
  detectedWhileAdminOffline: boolean;
  acknowledged: boolean;
}

export interface SecurityOverviewResponse {
  audit: SecurityAuditResult;
  shield: {
    active: boolean;
    mode: string;
    totalBlocked: number;
    offlineBlockedCount: number;
    unreadOfflineCount: number;
    unreadCount: number;
    protectedVectors: string[];
    quarantinedIps: QuarantinedIpRecord[];
  };
  reports: SecurityIncidentReport[];
}

export interface AdminPartner {
  id: number;
  name: string;
  category: string;
  contribution: string;
  badge: string;
  logoLetter: string;
  gradient: string;
}

interface AdminDashboardProps {
  authToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  campaigns: AdminCampaign[];
  onUpdateCampaigns: (campaigns: AdminCampaign[]) => void;
  partners: AdminPartner[];
  onUpdatePartners: (partners: AdminPartner[]) => void;
  emergencyAlert: AdminEmergencyAlert;
  onUpdateEmergencyAlert: (alert: AdminEmergencyAlert) => void;
  onClose: () => void;
}

function isSafeHttpUrl(raw: string): boolean {
  if (!raw.trim()) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  authToken,
  onAuthTokenChange,
  campaigns,
  onUpdateCampaigns,
  partners,
  onUpdatePartners,
  emergencyAlert,
  onUpdateEmergencyAlert,
  onClose,
}) => {
  // Server Auth Status
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  // Login / First-Run Setup Form States (never hardcoded or persisted in storage)
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>('');

  // Private Admin Data (kept strictly in authenticated memory, never in public state or localStorage)
  const [donations, setDonations] = useState<AdminDonation[]>([]);
  const [volunteers, setVolunteers] = useState<AdminVolunteer[]>([]);
  const [partnersList, setPartnersList] = useState<AdminPartner[]>(partners);
  const [securityData, setSecurityData] = useState<SecurityOverviewResponse | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [isAckingReports, setIsAckingReports] = useState(false);
  const [reportFilter, setReportFilter] = useState<'all' | 'offline' | 'Critique'>('all');

  // Active Admin Sub-tab
  const [adminTab, setAdminTab] = useState<'overview' | 'donations' | 'campaigns' | 'volunteers' | 'alert' | 'partners' | 'security'>('overview');

  // Inline feedback banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const triggerFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  // Search & Filter States
  const [donationSearch, setDonationSearch] = useState('');
  const [donationFilter, setDonationFilter] = useState<'all' | 'Validé' | 'En attente' | 'Rejeté'>('all');
  const [volunteerSearch, setVolunteerSearch] = useState('');

  // Inline delete confirmations
  const [confirmDeleteCampaignId, setConfirmDeleteCampaignId] = useState<number | null>(null);
  const [confirmDeleteVolunteerId, setConfirmDeleteVolunteerId] = useState<string | null>(null);
  const [confirmDeletePartnerId, setConfirmDeletePartnerId] = useState<number | null>(null);

  // New Partner Modal State
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<AdminPartner | null>(null);
  const [newPartner, setNewPartner] = useState({
    name: '',
    category: 'Partenaire RSE',
    contribution: '',
    badge: 'Partenaire Officiel',
    logoLetter: 'P',
    gradient: 'from-blue-600 to-indigo-700',
  });

  // New Manual Donation Modal State
  const [isAddDonationOpen, setIsAddDonationOpen] = useState(false);
  const [newDonation, setNewDonation] = useState({
    donorName: '',
    email: '',
    phone: '',
    amountUSD: 50,
    paymentMethod: 'Espèces (Siège Gombe)',
    campaignTitle: campaigns[0]?.title || 'Aide Humanitaire Générale',
  });

  // New / Edit Campaign Modal State
  const [isAddCampaignOpen, setIsAddCampaignOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<AdminCampaign | null>(null);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    category: 'Urgence',
    status: 'En cours',
    raised: 0,
    target: 5000,
    beneficiaries: '200+ familles',
    location: 'Kinshasa - Ndjili',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
    desc: '',
  });

  // Emergency Alert Draft
  const [alertDraft, setAlertDraft] = useState({
    active: emergencyAlert.active,
    text: emergencyAlert.text,
    badge: emergencyAlert.badge,
  });

  useEffect(() => {
    setAlertDraft({
      active: emergencyAlert.active,
      text: emergencyAlert.text,
      badge: emergencyAlert.badge,
    });
  }, [emergencyAlert]);

  const isAuthenticated = Boolean(authToken && authStatus?.authenticated);

  const handleUnauthorized = useCallback(() => {
    onAuthTokenChange(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, adminEmail: undefined } : prev));
    setDonations([]);
    setVolunteers([]);
    setSecurityData(null);
    setAdminEmail('');
    setAuthError('Votre session administrateur a expiré. Veuillez vous reconnecter.');
  }, [onAuthTokenChange]);

  const loadProtectedDashboard = useCallback(
    async (token: string) => {
      if (!token) {
        handleUnauthorized();
        return;
      }
      setIsLoadingDashboard(true);
      try {
        const [data, secOverview] = await Promise.all([
          callSecureProxy<{
            campaigns?: AdminCampaign[];
            donations?: AdminDonation[];
            volunteers?: AdminVolunteer[];
            partners?: AdminPartner[];
            emergencyAlert?: AdminEmergencyAlert;
          }>('admin/dashboard', { authToken: token }),
          callSecureProxy<SecurityOverviewResponse>('admin/security/overview', { authToken: token }),
        ]);
        if (Array.isArray(data.campaigns)) onUpdateCampaigns(data.campaigns);
        if (Array.isArray(data.donations)) setDonations(data.donations);
        if (Array.isArray(data.volunteers)) setVolunteers(data.volunteers);
        if (Array.isArray(data.partners)) {
          setPartnersList(data.partners);
          onUpdatePartners(data.partners);
        }
        if (data.emergencyAlert) onUpdateEmergencyAlert(data.emergencyAlert);
        if (secOverview?.audit) setSecurityData(secOverview);
      } catch (err) {
        if (err instanceof ProxyApiError && err.status === 401) {
          handleUnauthorized();
          return;
        }
        triggerFeedback(
          err instanceof Error ? err.message : 'Impossible de charger les données protégées.',
          'error'
        );
      } finally {
        setIsLoadingDashboard(false);
      }
    },
    [handleUnauthorized, onUpdateCampaigns, onUpdatePartners, onUpdateEmergencyAlert]
  );

  const openCreatePartnerModal = () => {
    setEditingPartner(null);
    setNewPartner({
      name: '',
      category: 'Partenaire RSE',
      contribution: '',
      badge: 'Partenaire Officiel',
      logoLetter: 'P',
      gradient: 'from-blue-600 to-indigo-700',
    });
    setIsAddPartnerOpen(true);
  };

  const openEditPartnerModal = (partner: AdminPartner) => {
    setEditingPartner(partner);
    setNewPartner({
      name: partner.name,
      category: partner.category,
      contribution: partner.contribution,
      badge: partner.badge,
      logoLetter: partner.logoLetter,
      gradient: partner.gradient,
    });
    setIsAddPartnerOpen(true);
  };

  const handleSavePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !authToken) return;
    if (!newPartner.name.trim() || !newPartner.contribution.trim()) return;

    const payload = {
      name: newPartner.name.trim(),
      category: newPartner.category.trim(),
      contribution: newPartner.contribution.trim(),
      badge: newPartner.badge.trim() || 'Partenaire',
      logoLetter: newPartner.logoLetter.trim().slice(0, 2) || newPartner.name.charAt(0).toUpperCase(),
      gradient: newPartner.gradient,
    };

    const data = editingPartner
      ? await adminRequest('admin/partners/update', { id: editingPartner.id, payload })
      : await adminRequest('admin/partners/create', { payload });

    if (data?.partners) {
      setPartnersList(data.partners);
      onUpdatePartners(data.partners);
      triggerFeedback(editingPartner ? "Partenaire mis à jour avec succès." : "Nouveau partenaire ajouté en temps réel sur la page À Propos.");
      setIsAddPartnerOpen(false);
      setEditingPartner(null);
    }
  };

  const handleDeletePartner = async (id: number) => {
    if (!isAuthenticated || !authToken) return;
    const data = await adminRequest('admin/partners/delete', { id });
    if (data?.partners) {
      setPartnersList(data.partners);
      onUpdatePartners(data.partners);
      setConfirmDeletePartnerId(null);
      triggerFeedback("Partenaire supprimé.");
    }
  };

  // Check backend & authentication status on open via secure server proxy
  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      setIsLoadingStatus(true);
      setBackendUnavailable(false);
      try {
        const data = await callSecureProxy<AuthStatusResponse>('admin/auth/status', {
          authToken,
        });
        if (!active) return;
        setAuthStatus(data);

        if (authToken && data.authenticated) {
          setAdminEmail(data.adminEmail || '');
          await loadProtectedDashboard(authToken);
        } else if (authToken && !data.authenticated) {
          onAuthTokenChange(null);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ProxyApiError && err.status === 401) {
          onAuthTokenChange(null);
        } else {
          setBackendUnavailable(true);
        }
      } finally {
        if (active) setIsLoadingStatus(false);
      }
    };
    checkStatus();
    return () => {
      active = false;
    };
  }, [authToken, loadProtectedDashboard, onAuthTokenChange]);

  // First-Run Admin Account Setup Handler
  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authPassword.length < 8) {
      setAuthError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (authPassword !== authConfirmPassword) {
      setAuthError('La confirmation du mot de passe ne correspond pas.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const data = await callSecureProxy<{ token: string; admin?: { email?: string } }>('admin/auth/setup', {
        payload: { email: authEmail.trim(), password: authPassword },
      });
      setAuthPassword('');
      setAuthConfirmPassword('');
      setAdminEmail(data.admin?.email || authEmail.trim());
      setAuthStatus({ configured: true, envLocked: false, authenticated: true, adminEmail: data.admin?.email });
      onAuthTokenChange(data.token);
      await loadProtectedDashboard(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Échec de la configuration initiale.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  // Real Server-Verified Login Handler (verifies ADMIN_PASSCODE or scrypt hash on server)
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmittingAuth(true);

    try {
      const data = await callSecureProxy<{ token: string; admin?: { email?: string } }>('admin/auth/login', {
        payload: { email: authEmail.trim(), password: authPassword },
      });
      setAuthPassword('');
      setAdminEmail(data.admin?.email || authEmail.trim());
      setAuthStatus({ configured: true, envLocked: !!authStatus?.envLocked, authenticated: true, adminEmail: data.admin?.email });
      onAuthTokenChange(data.token);
      await loadProtectedDashboard(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Identifiants administrateur invalides.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  // Server-Side Session Revocation Logout
  const handleLogout = async () => {
    if (authToken) {
      try {
        await callSecureProxy('admin/auth/logout', { authToken });
      } catch {
        // Clear client memory regardless
      }
    }
    onAuthTokenChange(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, adminEmail: undefined } : prev));
    setDonations([]);
    setVolunteers([]);
    setSecurityData(null);
    setAdminEmail('');
    setAuthPassword('');
  };

  // Protected API Helper (strictly inaccessible unless authenticated)
  const adminRequest = async (
    endpoint: ProxyEndpointKey,
    options?: { id?: string | number; payload?: Record<string, unknown> }
  ): Promise<any | null> => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return null;
    }
    try {
      return await callSecureProxy(endpoint, {
        authToken,
        id: options?.id,
        payload: options?.payload,
      });
    } catch (err) {
      if (err instanceof ProxyApiError && err.status === 401) {
        handleUnauthorized();
        return null;
      }
      triggerFeedback(
        err instanceof Error ? err.message : 'Erreur de communication avec le serveur.',
        'error'
      );
      return null;
    }
  };

  // Donation Status Change
  const handleUpdateDonationStatus = async (id: string, newStatus: 'Validé' | 'En attente' | 'Rejeté') => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/donations/update', {
      id,
      payload: { status: newStatus },
    });
    if (data?.donations) {
      setDonations(data.donations);
      triggerFeedback(`Statut du don mis à jour : ${newStatus}`);
    }
  };

  // Add Manual Donation Submit
  const handleAddDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    if (!newDonation.donorName.trim() || newDonation.amountUSD <= 0) return;

    const data = await adminRequest('admin/donations/create', {
      payload: {
        donorName: newDonation.donorName.trim(),
        email: newDonation.email.trim(),
        phone: newDonation.phone.trim(),
        amountUSD: Number(newDonation.amountUSD),
        paymentMethod: newDonation.paymentMethod,
        campaignTitle: newDonation.campaignTitle,
      },
    });

    if (data?.donations) {
      setDonations(data.donations);
      if (Array.isArray(data.campaigns)) onUpdateCampaigns(data.campaigns);
      setIsAddDonationOpen(false);
      setNewDonation({
        donorName: '',
        email: '',
        phone: '',
        amountUSD: 50,
        paymentMethod: 'Espèces (Siège Gombe)',
        campaignTitle: campaigns[0]?.title || 'Aide Humanitaire Générale',
      });
      triggerFeedback('Don manuel enregistré et vérifié côté serveur.');
    }
  };

  const openEditCampaignModal = (campaign: AdminCampaign) => {
    if (!isAuthenticated || !authToken) return;
    setEditingCampaign(campaign);
    setNewCampaign({
      title: campaign.title,
      category: campaign.category,
      status: campaign.status,
      raised: campaign.raised,
      target: campaign.target,
      beneficiaries: campaign.beneficiaries,
      location: campaign.location,
      image: campaign.image,
      desc: campaign.desc,
    });
    setIsAddCampaignOpen(true);
  };

  const openCreateCampaignModal = () => {
    if (!isAuthenticated || !authToken) return;
    setEditingCampaign(null);
    setNewCampaign({
      title: '',
      category: 'Urgence',
      status: 'En cours',
      raised: 0,
      target: 5000,
      beneficiaries: '200+ familles',
      location: 'Kinshasa - Ndjili',
      image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
      desc: '',
    });
    setIsAddCampaignOpen(true);
  };

  // Create or Update Campaign Submit
  const handleSaveCampaignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    if (!newCampaign.title.trim() || newCampaign.target < 100) return;
    if (newCampaign.image.trim() && !isSafeHttpUrl(newCampaign.image)) {
      triggerFeedback("L'URL de l'image doit utiliser un protocole sécurisé (https:// ou http://).", 'error');
      return;
    }

    const payload = {
      title: newCampaign.title.trim(),
      category: newCampaign.category,
      status: newCampaign.status,
      raised: Math.max(0, Number(newCampaign.raised)),
      target: Math.max(100, Number(newCampaign.target)),
      beneficiaries: newCampaign.beneficiaries.trim() || '100+ personnes',
      location: newCampaign.location.trim() || 'Kinshasa',
      image: newCampaign.image.trim(),
      desc: newCampaign.desc.trim() || 'Action humanitaire pour le bien-être des populations kinoises.',
    };

    const data = editingCampaign
      ? await adminRequest('admin/campaigns/update', {
          id: editingCampaign.id,
          payload,
        })
      : await adminRequest('admin/campaigns/create', {
          payload,
        });

    if (data?.campaigns) {
      onUpdateCampaigns(data.campaigns);
      triggerFeedback(
        editingCampaign
          ? `Projet "${payload.title}" mis à jour en direct.`
          : `Nouveau projet "${payload.title}" publié sur le site public.`
      );
      setIsAddCampaignOpen(false);
      setEditingCampaign(null);
    }
  };

  // Delete Campaign
  const handleDeleteCampaign = async (id: number) => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/campaigns/delete', { id });
    if (data?.campaigns) {
      onUpdateCampaigns(data.campaigns);
      setConfirmDeleteCampaignId(null);
      triggerFeedback('Campagne supprimée du site public.');
    }
  };

  // Update Campaign Raised Amount inline
  const handleInlineAmountChange = async (campaign: AdminCampaign, delta: number) => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const nextRaised = Math.max(0, campaign.raised + delta);
    const data = await adminRequest('admin/campaigns/update', {
      id: campaign.id,
      payload: { raised: nextRaised },
    });
    if (data?.campaigns) {
      onUpdateCampaigns(data.campaigns);
      triggerFeedback(`Montant collecté ajusté : $${nextRaised.toLocaleString()} USD`);
    }
  };

  // Update Volunteer Status
  const handleVolunteerStatusChange = async (id: string, status: AdminVolunteer['status']) => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/volunteers/update', {
      id,
      payload: { status },
    });
    if (data?.volunteers) {
      setVolunteers(data.volunteers);
      triggerFeedback(`Statut du volontaire mis à jour : ${status}`);
    }
  };

  // Delete Volunteer
  const handleDeleteVolunteer = async (id: string) => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/volunteers/delete', { id });
    if (data?.volunteers) {
      setVolunteers(data.volunteers);
      setConfirmDeleteVolunteerId(null);
      triggerFeedback('Fiche volontaire supprimée.');
    }
  };

  // Save Emergency Alert
  const handleSaveAlert = async () => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/alert/update', {
      payload: {
        active: alertDraft.active,
        badge: alertDraft.badge,
        text: alertDraft.text,
      },
    });
    if (data?.emergencyAlert) {
      onUpdateEmergencyAlert(data.emergencyAlert);
      triggerFeedback("Bannière d'alerte mise à jour en direct sur le site public.");
    }
  };

  // Export Donations CSV (Formula-injection safe & strictly gated)
  const handleExportCSV = () => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const headers = 'ID,Date,Donateur,Email,Téléphone,Montant USD,Méthode,Projet,Statut,Reçu\n';
    const rows = donations
      .map((d) =>
        [
          d.txId,
          d.date,
          d.donorName,
          d.email,
          d.phone,
          d.amountUSD,
          d.paymentMethod,
          d.campaignTitle,
          d.status,
          d.receiptNumber,
        ]
          .map(escapeCsvCell)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bve_dons_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerFeedback('Export CSV téléchargé.');
  };

  // Run Full Site-Wide Security Audit
  const handleRunSecurityAudit = async () => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    setIsRunningAudit(true);
    try {
      const data = await adminRequest('admin/security/audit');
      if (data?.audit) {
        setSecurityData((prev) =>
          prev
            ? { ...prev, audit: data.audit }
            : prev
        );
        triggerFeedback(`Audit complet terminé : Score ${data.audit.score}% (${data.audit.passedChecks}/${data.audit.totalChecks} conformes).`);
      }
    } finally {
      setIsRunningAudit(false);
    }
  };

  // Mark Security Reports as Acknowledged / Read
  const handleAcknowledgeReports = async () => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    setIsAckingReports(true);
    try {
      const data = await adminRequest('admin/security/acknowledge');
      if (Array.isArray(data?.reports)) {
        setSecurityData((prev) =>
          prev
            ? {
                ...prev,
                reports: data.reports,
                shield: {
                  ...prev.shield,
                  unreadOfflineCount: 0,
                  unreadCount: 0,
                },
              }
            : prev
        );
        triggerFeedback('Tous les rapports d\'attaques bloquées ont été marqués comme lus.');
      }
    } finally {
      setIsAckingReports(false);
    }
  };

  // Unblock / Release Quarantined IP
  const handleUnblockIp = async (ip: string) => {
    if (!isAuthenticated || !authToken) {
      handleUnauthorized();
      return;
    }
    const data = await adminRequest('admin/security/unblock-ip', { payload: { ip } });
    if (Array.isArray(data?.quarantinedIps)) {
      setSecurityData((prev) =>
        prev
          ? {
              ...prev,
              shield: {
                ...prev.shield,
                quarantinedIps: data.quarantinedIps,
              },
            }
          : prev
      );
      triggerFeedback(`Adresse ${ip} retirée de la quarantaine.`);
    }
  };

  // Export Security Incident Reports CSV (Formula-injection safe)
  const handleExportSecurityCSV = () => {
    if (!isAuthenticated || !authToken || !securityData) {
      handleUnauthorized();
      return;
    }
    const headers = 'ID,Date,Type Attaque,Sévérité,IP Source,Cible,Méthode,Action,Hors-Ligne,Résumé\n';
    const rows = securityData.reports
      .map((r) =>
        [
          r.id,
          r.timestamp,
          r.attackType,
          r.severity,
          r.ip,
          r.targetPath,
          r.method,
          r.actionTaken,
          r.detectedWhileAdminOffline ? 'Oui (Admin hors-ligne)' : 'Non',
          r.summary,
        ]
          .map(escapeCsvCell)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bve_rapports_securite_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerFeedback('Rapport de sécurité exporté en CSV.');
  };

  // Filtered Lists
  const filteredDonations = donations.filter((d) => {
    const matchesFilter = donationFilter === 'all' || d.status === donationFilter;
    const matchesSearch =
      d.donorName.toLowerCase().includes(donationSearch.toLowerCase()) ||
      d.txId.toLowerCase().includes(donationSearch.toLowerCase()) ||
      d.campaignTitle.toLowerCase().includes(donationSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredVolunteers = volunteers.filter(
    (v) =>
      v.name.toLowerCase().includes(volunteerSearch.toLowerCase()) ||
      v.commune.toLowerCase().includes(volunteerSearch.toLowerCase()) ||
      v.skills.toLowerCase().includes(volunteerSearch.toLowerCase())
  );

  const filteredSecurityReports = (securityData?.reports || []).filter((r) => {
    if (reportFilter === 'offline') return r.detectedWhileAdminOffline;
    if (reportFilter === 'Critique') return r.severity === 'Critique';
    return true;
  });

  // Aggregated Stats
  const totalRaisedDonations = donations
    .filter((d) => d.status === 'Validé')
    .reduce((sum, d) => sum + d.amountUSD, 0);
  const validatedCount = donations.filter((d) => d.status === 'Validé').length;
  const pendingCount = donations.filter((d) => d.status === 'En attente').length;

  // 0. LOADING AUTH CHECK
  if (isLoadingStatus) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Vérification sécurisée de la session...</p>
        </div>
      </div>
    );
  }

  // 0B. STATIC HOSTING SECURITY NOTICE (NO BACKEND AVAILABLE)
  if (backendUnavailable) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto">
            <ServerOff className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-white">Serveur Sécurisé Requis</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Pour garantir qu'aucun mot de passe ni donnée sensible de donateur ne soit exposé côté navigateur, l'espace administrateur fonctionne exclusivement avec le serveur sécurisé (Node.js API).
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Sur un hébergement purement statique (comme GitHub Pages), seul le site public est actif. Démarrez l'application avec le serveur actif pour gérer les dons et campagnes en toute sécurité.
          </p>
          <button
            onClick={onClose}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            ← Retour au site public
          </button>
        </div>
      </div>
    );
  }

  // 1. FIRST-RUN SETUP OR LOGIN SCREEN (WHEN NOT AUTHENTICATED)
  if (!isAuthenticated) {
    const needsSetup = authStatus && !authStatus.configured && !authStatus.envLocked;

    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/30 text-blue-400 mb-4 shadow-inner">
              {needsSetup ? <KeyRound className="w-8 h-8" /> : <Shield className="w-8 h-8" />}
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              {needsSetup ? 'Initialisation Administrateur' : 'Portail Administrateur'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {needsSetup
                ? 'Créez le premier compte administrateur sécurisé (chiffrement serveur scrypt).'
                : 'Fondation Bien Vivre Ensemble — Authentification serveur requise'}
            </p>
          </div>

          {authStatus?.envLocked && (
            <div className="mb-5 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-200 text-[11px] leading-relaxed">
              Le code d'accès administrateur configuré sur le serveur est actif. Saisissez-le ci-dessous pour déverrouiller les outils d'administration.
            </div>
          )}

          {authError && (
            <div className="mb-5 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {needsSetup ? (
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Administrateur</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@bienvivreensemble.org"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Mot de passe administrateur (8 caractères min.)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="••••••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Confirmer le mot de passe</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="••••••••••••"
                  value={authConfirmPassword}
                  onChange={(e) => setAuthConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full mt-2 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmittingAuth ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                Activer le compte administrateur
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {authStatus?.envLocked ? 'Email Administrateur (optionnel)' : 'Email Administrateur'}
                </label>
                <input
                  type="email"
                  required={!authStatus?.envLocked}
                  autoComplete="username"
                  placeholder="admin@bienvivreensemble.org"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Code d'accès sécurisé
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full mt-2 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmittingAuth ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                Connexion sécurisée
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
            <button
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-white transition cursor-pointer"
            >
              ← Retour au site public
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED DASHBOARD
  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* Inline Feedback Notification */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between shadow-lg border ${
            feedbackMsg.type === 'error'
              ? 'bg-rose-600/20 border-rose-500/40 text-rose-200'
              : 'bg-blue-600/20 border-blue-500/40 text-blue-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">Espace Administrateur</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 border border-blue-500/40 text-blue-300">
                Session Protégée {adminEmail ? `• ${adminEmail}` : ''}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestion centralisée des dons, actions sur le terrain, bénévoles et alertes d'urgence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-2 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Voir le site public
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold rounded-xl border border-rose-500/30 transition flex items-center gap-2 cursor-pointer"
          >
            <Power className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {isLoadingDashboard && (
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 text-xs text-slate-300">
          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          <span>Synchronisation sécurisée des données en cours...</span>
        </div>
      )}

      {/* Admin Tab Controls */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <button
          onClick={() => setAdminTab('overview')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'overview'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Vue d'ensemble
        </button>
        <button
          onClick={() => setAdminTab('donations')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'donations'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Gestion des Dons ({donations.length})
        </button>
        <button
          onClick={() => setAdminTab('campaigns')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'campaigns'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          Actions & Campagnes ({campaigns.length})
        </button>
        <button
          onClick={() => setAdminTab('volunteers')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'volunteers'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Users className="w-4 h-4" />
          Bénévoles ({volunteers.length})
        </button>
        <button
          onClick={() => setAdminTab('partners')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'partners'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Award className="w-4 h-4" />
          Partenaires ({partnersList.length})
        </button>
        <button
          onClick={() => setAdminTab('alert')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'alert'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          Alerte d'Urgence {emergencyAlert.active && '• Active'}
        </button>
        <button
          onClick={() => setAdminTab('security')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            adminTab === 'security'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Sécurité & Audit</span>
          {(securityData?.shield.unreadCount || 0) > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white">
              {securityData?.shield.unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* SUB-TAB 1: OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Total Dons Validés</span>
                <DollarSign className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                ${totalRaisedDonations.toLocaleString()} USD
              </div>
              <div className="text-[11px] text-blue-400 mt-1 font-medium">
                ~{(totalRaisedDonations * 2850).toLocaleString()} Francs Congolais (CDF)
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Transactions Traitées</span>
                <CheckCircle className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">{validatedCount}</div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">
                {pendingCount > 0 ? (
                  <span className="text-amber-400 font-bold">{pendingCount} don(s) en attente</span>
                ) : (
                  'Aucun don en attente'
                )}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Projets Actifs</span>
                <HeartHandshake className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">{campaigns.length}</div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">
                8 communes couvertes à Kinshasa
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Bénévoles Enregistrés</span>
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">{volunteers.length}</div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">
                {volunteers.filter((v) => v.status === 'En mission').length} actifs sur le terrain
              </div>
            </div>
          </div>

          {/* 3 SECURITY GOVERNANCE CARDS: SITE AUDIT, 24/7 AUTO-BLOCK SHIELD & OFFLINE REPORTS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* CARD 1: GLOBAL SITE AUDIT */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white">Audit Complet du Site</h3>
                      <p className="text-[11px] text-slate-400">Contrôle continu architecture & données</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-black border ${
                      (securityData?.audit.score ?? 100) >= 85
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {securityData ? `${securityData.audit.score}%` : '—'}
                  </span>
                </div>

                {securityData ? (
                  <>
                    <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300 font-semibold">
                          {securityData.audit.passedChecks}/{securityData.audit.totalChecks} contrôles conformes
                        </span>
                        <span className="text-emerald-400 font-bold">{securityData.audit.status}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${securityData.audit.score}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Dernier contrôle : {securityData.audit.auditedAt}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {securityData.audit.checks.slice(0, 4).map((chk) => (
                        <div key={chk.id} className="flex items-center justify-between text-[11px] gap-2">
                          <span className="text-slate-300 truncate">{chk.category}</span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                              chk.status === 'Conforme'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-amber-500/10 text-amber-400'
                            }`}
                          >
                            {chk.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-center text-xs text-slate-500">Chargement de l'audit...</div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={handleRunSecurityAudit}
                  disabled={isRunningAudit}
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRunningAudit ? 'animate-spin' : ''}`} />
                  {isRunningAudit ? 'Analyse...' : 'Lancer un audit'}
                </button>
                <button
                  onClick={() => setAdminTab('security')}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Détails ({securityData?.audit.totalChecks || 8})
                </button>
              </div>
            </div>

            {/* CARD 2: 24/7 ACTIVE SURVEILLANCE & IMMEDIATE AUTO-BLOCK SHIELD */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white">Bouclier Auto-Bloquant 24/7</h3>
                      <p className="text-[11px] text-slate-400">Surveillance & blocage immédiat</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    ACTIF
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                    <div className="text-[10px] text-slate-400 font-semibold">Menaces Bloquées</div>
                    <div className="text-xl font-black text-white mt-0.5">
                      {securityData?.shield.totalBlocked ?? 0}
                    </div>
                    <div className="text-[10px] text-blue-400 font-medium">Stoppées avant accès</div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                    <div className="text-[10px] text-slate-400 font-semibold">IP en Quarantaine</div>
                    <div className="text-xl font-black text-white mt-0.5">
                      {securityData?.shield.quarantinedIps.length ?? 0}
                    </div>
                    <div className="text-[10px] text-amber-400 font-medium">Isolation automatique</div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Vecteurs surveillés & neutralisés
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(securityData?.shield.protectedVectors || [
                      'XSS & Scripts',
                      'Injection SQL',
                      'Injection NoSQL',
                      'Traversée fichiers',
                      'Commandes RCE',
                      'SSRF',
                      'CSRF',
                      'Brute-Force',
                    ]).map((vec) => (
                      <span
                        key={vec}
                        className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded-md text-[10px] font-semibold text-slate-300"
                      >
                        {vec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] text-slate-400 font-medium">
                  Protection permanente même admin déconnecté
                </span>
                <button
                  onClick={() => setAdminTab('security')}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition shrink-0 cursor-pointer"
                >
                  Quarantaines
                </button>
              </div>
            </div>

            {/* CARD 3: OFFLINE BLOCKED ATTACKS REPORTS */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                        (securityData?.shield.unreadOfflineCount || 0) > 0
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      <FileWarning className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white">Rapports Hors-Ligne</h3>
                      <p className="text-[11px] text-slate-400">Bloqués pendant votre absence</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                      (securityData?.shield.unreadOfflineCount || 0) > 0
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {securityData?.shield.unreadOfflineCount ?? 0} non lu(s)
                  </span>
                </div>

                {securityData && securityData.reports.length > 0 ? (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {securityData.reports.slice(0, 3).map((rep) => (
                      <div
                        key={rep.id}
                        className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-white truncate">
                            {rep.attackType}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {rep.detectedWhileAdminOffline && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[9px] font-bold">
                                Hors-ligne
                              </span>
                            )}
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                rep.severity === 'Critique'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {rep.severity}
                            </span>
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {rep.method} {rep.targetPath} • IP {rep.ip}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>{rep.actionTaken}</span>
                          <span>{rep.timestamp}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-xl text-center space-y-1">
                    <ShieldCheck className="w-6 h-6 text-emerald-400 mx-auto" />
                    <p className="text-xs font-semibold text-slate-200">Aucune intrusion détectée</p>
                    <p className="text-[10px] text-slate-500">
                      Toute attaque bloquée en votre absence apparaîtra ici automatiquement.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                {(securityData?.shield.unreadCount || 0) > 0 && (
                  <button
                    onClick={handleAcknowledgeReports}
                    disabled={isAckingReports}
                    className="py-2 px-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Marquer lus
                  </button>
                )}
                <button
                  onClick={() => setAdminTab('security')}
                  className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Voir tous les rapports ({securityData?.reports.length ?? 0})
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 border border-blue-500/30 rounded-2xl p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-white text-base">Bannière d'Alerte Urgence sur le Site Public</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    emergencyAlert.active
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {emergencyAlert.active ? 'ACTIVE EN DIRECT' : 'DÉSACTIVÉE'}
                </span>
              </div>
              <p className="text-xs text-slate-300 max-w-2xl">{emergencyAlert.text}</p>
            </div>
            <button
              onClick={() => setAdminTab('alert')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition self-start md:self-auto shrink-0 cursor-pointer"
            >
              Modifier l'Alerte
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Derniers Dons Récents</h3>
              <button
                onClick={() => setAdminTab('donations')}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 transition cursor-pointer"
              >
                Gérer tous les dons →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Réf / Donateur</th>
                    <th className="pb-3 font-semibold">Projet</th>
                    <th className="pb-3 font-semibold">Méthode</th>
                    <th className="pb-3 font-semibold">Montant</th>
                    <th className="pb-3 font-semibold">Statut</th>
                    <th className="pb-3 font-semibold text-right">Action Rapide</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {donations.slice(0, 5).map((d) => (
                    <tr key={d.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 font-medium text-white">
                        <div>{d.donorName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{d.txId}</div>
                      </td>
                      <td className="py-3 text-slate-300">{d.campaignTitle}</td>
                      <td className="py-3 text-slate-400">{d.paymentMethod}</td>
                      <td className="py-3 font-bold text-blue-400">${d.amountUSD} USD</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.status === 'Validé'
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              : d.status === 'En attente'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {d.status === 'En attente' ? (
                          <button
                            onClick={() => handleUpdateDonationStatus(d.id, 'Validé')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-lg transition cursor-pointer"
                          >
                            Valider
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-500">Traité</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: DONATIONS MANAGEMENT */}
      {adminTab === 'donations' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Registre Officiel des Dons</h3>
                <p className="text-xs text-slate-400">
                  Transactions enregistrées, Mobile Money, cartes bancaires et dons en nature au siège.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsAddDonationOpen(true)}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md shadow-blue-600/30 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un Don Manuel
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Exporter CSV
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par donateur, transaction ID, projet..."
                  value={donationSearch}
                  onChange={(e) => setDonationSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="flex items-center gap-1 w-full sm:w-auto">
                {(['all', 'Validé', 'En attente', 'Rejeté'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setDonationFilter(filter)}
                    className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      donationFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {filter === 'all' ? 'Tous' : filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Date & Réf</th>
                    <th className="pb-3 font-semibold">Donateur</th>
                    <th className="pb-3 font-semibold">Projet Ciblé</th>
                    <th className="pb-3 font-semibold">Mode de Paiement</th>
                    <th className="pb-3 font-semibold">Montant</th>
                    <th className="pb-3 font-semibold">Statut</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredDonations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        Aucun don ne correspond aux critères de recherche.
                      </td>
                    </tr>
                  ) : (
                    filteredDonations.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 text-slate-300">
                          <div>{d.date}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{d.txId}</div>
                        </td>
                        <td className="py-3 text-white font-medium">
                          <div>{d.donorName}</div>
                          <div className="text-[10px] text-slate-400">{d.phone}</div>
                        </td>
                        <td className="py-3 text-slate-300 max-w-[200px] truncate">{d.campaignTitle}</td>
                        <td className="py-3 text-slate-400">{d.paymentMethod}</td>
                        <td className="py-3 font-bold text-blue-400">${d.amountUSD} USD</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              d.status === 'Validé'
                                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                : d.status === 'En attente'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {d.status !== 'Validé' && (
                              <button
                                onClick={() => handleUpdateDonationStatus(d.id, 'Validé')}
                                title="Valider le don"
                                className="p-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg transition cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {d.status !== 'Rejeté' && (
                              <button
                                onClick={() => handleUpdateDonationStatus(d.id, 'Rejeté')}
                                title="Rejeter le don"
                                className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CAMPAIGNS & HUMANITARIAN ACTIONS */}
      {adminTab === 'campaigns' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Gestion des Campagnes & Projets</h3>
                <p className="text-xs text-slate-400">
                  Créez, modifiez ou supprimez des actions humanitaires visibles immédiatement sur le site public.
                </p>
              </div>

              <button
                onClick={openCreateCampaignModal}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md shadow-blue-600/30 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Créer un Nouveau Projet
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {campaigns.map((c) => {
                const percent = Math.min(100, Math.round((c.raised / c.target) * 100));
                const isConfirming = confirmDeleteCampaignId === c.id;
                return (
                  <div
                    key={c.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-40">
                      <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 backdrop-blur-md text-blue-300 border border-blue-500/30">
                        {c.category} • {c.status}
                      </div>
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 backdrop-blur-md text-white">
                        {c.location}
                      </div>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-1">{c.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.desc}</p>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-800">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">
                            Collecté : <strong className="text-white">${c.raised.toLocaleString()}</strong>
                          </span>
                          <span className="text-slate-400">
                            Objectif : <strong className="text-blue-400">${c.target.toLocaleString()}</strong>
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-blue-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="text-right text-[10px] font-bold text-blue-400">{percent}% financé</div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-800">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleInlineAmountChange(c, 250)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold rounded cursor-pointer"
                            title="Ajouter 250$"
                          >
                            +$250
                          </button>
                          <button
                            onClick={() => handleInlineAmountChange(c, 500)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold rounded cursor-pointer"
                            title="Ajouter 500$"
                          >
                            +$500
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEditCampaignModal(c)}
                            className="p-1.5 bg-blue-500/10 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg transition cursor-pointer"
                            title="Modifier le projet"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {isConfirming ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteCampaign(c.id)}
                                className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                              >
                                Supprimer
                              </button>
                              <button
                                onClick={() => setConfirmDeleteCampaignId(null)}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] rounded-lg cursor-pointer"
                              >
                                Non
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteCampaignId(c.id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg transition cursor-pointer"
                              title="Supprimer le projet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: VOLUNTEERS */}
      {adminTab === 'volunteers' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Bénévoles & Volontaires Kinshasa</h3>
                <p className="text-xs text-slate-400">
                  Candidatures reçues en temps réel depuis le formulaire Contact/Volontariat et membres actifs.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filtrer par nom ou commune..."
                  value={volunteerSearch}
                  onChange={(e) => setVolunteerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Nom & Date</th>
                    <th className="pb-3 font-semibold">Contact</th>
                    <th className="pb-3 font-semibold">Commune Ciblée</th>
                    <th className="pb-3 font-semibold">Compétences</th>
                    <th className="pb-3 font-semibold">Statut</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredVolunteers.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 text-white font-medium">
                        <div>{v.name}</div>
                        <div className="text-[10px] text-slate-500">{v.date}</div>
                      </td>
                      <td className="py-3 text-slate-300">
                        <div>{v.phone}</div>
                        <div className="text-[10px] text-slate-500">{v.email}</div>
                      </td>
                      <td className="py-3 text-blue-400 font-medium">{v.commune}</td>
                      <td className="py-3 text-slate-300">{v.skills}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            v.status === 'En mission'
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                              : v.status === 'Validé'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                              : v.status === 'Contacté'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <select
                            value={v.status}
                            onChange={(e) =>
                              handleVolunteerStatusChange(v.id, e.target.value as AdminVolunteer['status'])
                            }
                            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1 outline-none cursor-pointer"
                          >
                            <option value="Nouveau">Nouveau</option>
                            <option value="Contacté">Contacté</option>
                            <option value="Validé">Validé</option>
                            <option value="En mission">En mission</option>
                          </select>

                          {confirmDeleteVolunteerId === v.id ? (
                            <button
                              onClick={() => handleDeleteVolunteer(v.id)}
                              className="px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                            >
                              Confirmer
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteVolunteerId(v.id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg transition cursor-pointer"
                              title="Retirer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: EMERGENCY ALERT CONFIGURATION */}
      {adminTab === 'alert' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Gestion de l'Alerte d'Urgence en Direct</h3>
              <p className="text-xs text-slate-400">
                Activez ou désactivez la bannière d'urgence affichée en haut de tout le site public.
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-3 p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <input
                  type="checkbox"
                  id="alertToggle"
                  checked={alertDraft.active}
                  onChange={(e) => setAlertDraft({ ...alertDraft, active: e.target.checked })}
                  className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                />
                <label htmlFor="alertToggle" className="cursor-pointer text-sm font-bold text-white">
                  Afficher la bannière d'alerte sur le site public
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Badge de l'Alerte (ex : "URGENCE KINSHASA", "AVIS IMPORTANT")
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={alertDraft.badge}
                  onChange={(e) => setAlertDraft({ ...alertDraft, badge: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Message d'Alerte Public
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={alertDraft.text}
                  onChange={(e) => setAlertDraft({ ...alertDraft, text: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={handleSaveAlert}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Enregistrer & Appliquer au Site Public
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB: PARTNERS MANAGEMENT */}
      {adminTab === 'partners' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div>
              <h2 className="text-lg font-black text-white">Gestion des Partenaires & RSE</h2>
              <p className="text-xs text-slate-400 mt-1">
                Ajoutez de nouveaux partenaires, modifiez leurs contributions ou supprimez des logos. Les modifications sont appliquées en temps réel sur la page À Propos.
              </p>
            </div>
            <button
              onClick={openCreatePartnerModal}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter un Partenaire</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partnersList.map((partner) => (
              <div
                key={partner.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${partner.gradient} text-white font-black text-lg flex items-center justify-center shadow-md`}>
                        {partner.logoLetter}
                      </div>
                      <div>
                        <h3 className="font-black text-white text-base">{partner.name}</h3>
                        <span className="text-[11px] font-semibold text-blue-400">{partner.category}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30">
                      {partner.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
                    "{partner.contribution}"
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
                  <button
                    onClick={() => openEditPartnerModal(partner)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={() => setConfirmDeletePartnerId(partner.id)}
                    className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Delete Partner Confirmation Modal */}
          {confirmDeletePartnerId !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-black text-white">Confirmer la suppression</h3>
                <p className="text-xs text-slate-300">
                  Voulez-vous vraiment supprimer ce partenaire de la page À Propos ?
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setConfirmDeletePartnerId(null)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => handleDeletePartner(confirmDeletePartnerId)}
                    className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-rose-600/30 cursor-pointer"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add / Edit Partner Modal */}
          {isAddPartnerOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white">
                    {editingPartner ? "Modifier le Partenaire" : "Ajouter un Nouveau Partenaire"}
                  </h3>
                  <button
                    onClick={() => setIsAddPartnerOpen(false)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSavePartnerSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nom de l'organisation partenaire</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Rawbank RDC"
                      value={newPartner.name}
                      onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Catégorie</label>
                      <input
                        type="text"
                        required
                        placeholder="ex: Secteur Bancaire"
                        value={newPartner.category}
                        onChange={(e) => setNewPartner({ ...newPartner, category: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Badge / Mention</label>
                      <input
                        type="text"
                        required
                        placeholder="ex: Partenaire RSE Majeur"
                        value={newPartner.badge}
                        onChange={(e) => setNewPartner({ ...newPartner, badge: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Lettre du Logo (1-2 car.)</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        placeholder="ex: R"
                        value={newPartner.logoLetter}
                        onChange={(e) => setNewPartner({ ...newPartner, logoLetter: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none text-center font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Style / Gradient Tailwind</label>
                      <select
                        value={newPartner.gradient}
                        onChange={(e) => setNewPartner({ ...newPartner, gradient: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none"
                      >
                        <option value="from-amber-500 to-amber-700">Ambre / Or</option>
                        <option value="from-blue-600 to-indigo-700">Bleu / Indigo</option>
                        <option value="from-emerald-600 to-teal-700">Émeraude / Teal</option>
                        <option value="from-orange-600 to-amber-600">Orange / Ambre</option>
                        <option value="from-sky-500 to-cyan-600">Cyan / Ciel</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Contribution & Description</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Décrivez la contribution humanitaire ou le partenariat..."
                      value={newPartner.contribution}
                      onChange={(e) => setNewPartner({ ...newPartner, contribution: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-none resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsAddPartnerOpen(false)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-blue-600/30 cursor-pointer"
                    >
                      {editingPartner ? "Mettre à jour" : "Enregistrer le Partenaire"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 6: DEDICATED SECURITY AUDIT, 24/7 SHIELD & OFFLINE REPORTS */}
      {adminTab === 'security' && (
        <div className="space-y-6">
          {/* SECTION 1: FULL SITE SECURITY AUDIT */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">Audit de Sécurité Global du Site</h3>
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {securityData ? `${securityData.audit.score}% • ${securityData.audit.status}` : '—'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Vérification en temps réel de l'isolation des clés, sessions, proxy, données personnelles et bouclier serveur.
                  </p>
                </div>
              </div>

              <button
                onClick={handleRunSecurityAudit}
                disabled={isRunningAudit}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${isRunningAudit ? 'animate-spin' : ''}`} />
                {isRunningAudit ? 'Audit en cours...' : 'Lancer un nouvel audit'}
              </button>
            </div>

            {securityData && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {securityData.audit.checks.map((check) => (
                  <div
                    key={check.id}
                    className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {check.category}
                      </div>
                      <div className="text-xs font-bold text-white">{check.title}</div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{check.detail}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 border ${
                        check.status === 'Conforme'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {check.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 2: 24/7 ACTIVE SHIELD & IP QUARANTINE MANAGEMENT */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">Surveillance 24/7 & Adresses en Quarantaine</h3>
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {securityData?.shield.mode || 'Blocage immédiat actif'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Chaque tentative d'intrusion est stoppée immédiatement en amont avant d'atteindre l'application ou la base de données.
                  </p>
                </div>
              </div>
            </div>

            {securityData && securityData.shield.quarantinedIps.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Adresse IP</th>
                      <th className="pb-3 font-semibold">Motif du Blocage</th>
                      <th className="pb-3 font-semibold">Récidives</th>
                      <th className="pb-3 font-semibold">Bloquée le</th>
                      <th className="pb-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {securityData.shield.quarantinedIps.map((q) => (
                      <tr key={q.ip} className="hover:bg-slate-800/30">
                        <td className="py-3 font-mono font-bold text-rose-300 flex items-center gap-1.5">
                          <Ban className="w-3.5 h-3.5 text-rose-400" />
                          {q.ip}
                        </td>
                        <td className="py-3 text-slate-300">{q.reason}</td>
                        <td className="py-3 text-amber-400 font-bold">{q.strikes} tentatives</td>
                        <td className="py-3 text-slate-400">{q.blockedAt}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleUnblockIp(q.ip)}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            Lever la quarantaine
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Aucune adresse IP n'est actuellement placée en quarantaine prolongée.</span>
              </div>
            )}
          </div>

          {/* SECTION 3: OFFLINE & REAL-TIME ATTACK REPORTS LOG */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Journal des Rapports d'Attaques Bloquées</h3>
                <p className="text-xs text-slate-400">
                  Historique complet des menaces neutralisées, avec mise en évidence des attaques interceptées lorsque l'administrateur n'était pas connecté.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'offline', 'Critique'] as const).map((filterKey) => (
                  <button
                    key={filterKey}
                    onClick={() => setReportFilter(filterKey)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      reportFilter === filterKey
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {filterKey === 'all'
                      ? `Tous (${securityData?.reports.length ?? 0})`
                      : filterKey === 'offline'
                      ? `Admin hors-ligne (${securityData?.shield.offlineBlockedCount ?? 0})`
                      : 'Critiques'}
                  </button>
                ))}

                {(securityData?.shield.unreadCount || 0) > 0 && (
                  <button
                    onClick={handleAcknowledgeReports}
                    disabled={isAckingReports}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Marquer tous comme lus
                  </button>
                )}

                <button
                  onClick={handleExportSecurityCSV}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Exporter CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Date & État</th>
                    <th className="pb-3 font-semibold">Type d'Attaque</th>
                    <th className="pb-3 font-semibold">Sévérité</th>
                    <th className="pb-3 font-semibold">Cible & IP Source</th>
                    <th className="pb-3 font-semibold">Action Immédiate</th>
                    <th className="pb-3 font-semibold">Détail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredSecurityReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Aucun rapport d'incident dans cette catégorie.
                      </td>
                    </tr>
                  ) : (
                    filteredSecurityReports.map((rep) => (
                      <tr
                        key={rep.id}
                        className={`hover:bg-slate-800/30 transition ${
                          !rep.acknowledged ? 'bg-rose-500/5' : ''
                        }`}
                      >
                        <td className="py-3 text-slate-300">
                          <div>{rep.timestamp}</div>
                          <div className="flex items-center gap-1 mt-0.5">
                            {rep.detectedWhileAdminOffline && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[9px] font-bold">
                                Hors-ligne
                              </span>
                            )}
                            {!rep.acknowledged && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                                Nouveau
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 font-bold text-white">{rep.attackType}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              rep.severity === 'Critique'
                                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                : rep.severity === 'Élevée'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                            }`}
                          >
                            {rep.severity}
                          </span>
                        </td>
                        <td className="py-3 text-slate-300">
                          <div className="font-mono text-[11px]">{rep.method} {rep.targetPath}</div>
                          <div className="text-[10px] text-slate-500 font-mono">IP : {rep.ip}</div>
                        </td>
                        <td className="py-3 font-semibold text-emerald-400">{rep.actionTaken}</td>
                        <td className="py-3 text-slate-400 max-w-xs">{rep.summary}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: AJOUTER UN DON MANUEL */}
      {isAddDonationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Enregistrer un Don Manuel</h3>
            <form onSubmit={handleAddDonationSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Nom du Donateur</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Ex : Jean-Paul Mukendi"
                  value={newDonation.donorName}
                  onChange={(e) => setNewDonation({ ...newDonation, donorName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Montant ($ USD)</label>
                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    required
                    value={newDonation.amountUSD}
                    onChange={(e) => setNewDonation({ ...newDonation, amountUSD: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Mode de Paiement</label>
                  <select
                    value={newDonation.paymentMethod}
                    onChange={(e) => setNewDonation({ ...newDonation, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  >
                    <option value="Espèces (Siège Gombe)">Espèces (Siège Gombe)</option>
                    <option value="M-Pesa RDC">M-Pesa RDC</option>
                    <option value="Orange Money">Orange Money</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Virement Bancaire (Equity/Rawbank)">Virement Bancaire</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Campagne Ciblée</label>
                <select
                  value={newDonation.campaignTitle}
                  onChange={(e) => setNewDonation({ ...newDonation, campaignTitle: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddDonationOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Confirmer le Don
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CRÉER OU MODIFIER UN PROJET */}
      {isAddCampaignOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">
              {editingCampaign ? 'Modifier le Projet Humanitaire' : 'Créer une Nouvelle Action Humanitaire'}
            </h3>
            <form onSubmit={handleSaveCampaignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Titre de l'Action</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Ex : Forage Solaire Eau Potable Maluku"
                  value={newCampaign.title}
                  onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Catégorie</label>
                  <select
                    value={newCampaign.category}
                    onChange={(e) => setNewCampaign({ ...newCampaign, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  >
                    <option value="Urgence">Urgence</option>
                    <option value="Santé">Santé</option>
                    <option value="Éducation">Éducation</option>
                    <option value="Formation">Formation</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Statut</label>
                  <select
                    value={newCampaign.status}
                    onChange={(e) => setNewCampaign({ ...newCampaign, status: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  >
                    <option value="En cours">En cours</option>
                    <option value="Terminé">Terminé</option>
                    <option value="Futur">Futur</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Montant Collecté ($ USD)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newCampaign.raised}
                    onChange={(e) => setNewCampaign({ ...newCampaign, raised: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Objectif Financier ($ USD)</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={newCampaign.target}
                    onChange={(e) => setNewCampaign({ ...newCampaign, target: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Commune / Lieu</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Ex : Kinshasa - Maluku"
                    value={newCampaign.location}
                    onChange={(e) => setNewCampaign({ ...newCampaign, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Bénéficiaires Estimés</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="Ex : 400 familles"
                    value={newCampaign.beneficiaries}
                    onChange={(e) => setNewCampaign({ ...newCampaign, beneficiaries: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Image (URL HTTPS)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newCampaign.image}
                  onChange={(e) => setNewCampaign({ ...newCampaign, image: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  maxLength={800}
                  placeholder="Décrivez les objectifs humanitaires de cette action..."
                  value={newCampaign.desc}
                  onChange={(e) => setNewCampaign({ ...newCampaign, desc: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCampaignOpen(false);
                    setEditingCampaign(null);
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  {editingCampaign ? 'Enregistrer les modifications' : "Publier l'Action"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
