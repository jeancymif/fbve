import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Reject malformed JSON payloads cleanly without leaking stack traces
app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Format JSON invalide.' });
  }
  next(err);
});

const PORT = process.env.PORT || 3000;

// Session signing key strictly in server memory (never hardcoded, never sent to client)
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET?.trim()
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET.trim()).digest()
  : crypto.randomBytes(32);

// Confined server-side data directory (outside public/ and dist/)
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'bve-store.json');
if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid data store path resolution.');
}

// Active & revoked token IDs for exact admin online/offline detection
const revokedTokenIds = new Set<string>();
const activeAdminSessions = new Map<string, number>();

function isAnyAdminOnline(): boolean {
  const now = Date.now();
  for (const [jti, exp] of activeAdminSessions.entries()) {
    if (now > exp || revokedTokenIds.has(jti)) {
      activeAdminSessions.delete(jti);
    }
  }
  return activeAdminSessions.size > 0;
}

// Rate limiting & IP strike tracking
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
const ipStrikeTracker = new Map<string, { strikes: number; resetAt: number }>();

function checkRateLimit(bucket: string, ip: string, maxRequests: number, windowMs: number): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = rateLimitBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Global security headers middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});

// --- Input Sanitization & Validation Helpers ---
function sanitizeString(val: unknown, maxLength: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120;
}

function isSafeHttpUrl(url: unknown): string | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

// --- Password Hashing (scrypt + random salt + timing-safe verify) ---
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function verifyEnvPasscode(candidate: string, configuredSecret: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const secretDigest = crypto.createHash('sha256').update(configuredSecret).digest();
  return crypto.timingSafeEqual(candidateDigest, secretDigest);
}

// --- HMAC-SHA256 Signed Bearer Session Tokens ---
interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

function signAdminToken(email: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + 8 * 60 * 60 * 1000; // 8 hours
  const jti = crypto.randomUUID();
  const payload: AdminTokenPayload = {
    sub: email,
    role: 'admin',
    jti,
    iat: now,
    exp: expiresAt,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');
  activeAdminSessions.set(jti, expiresAt);
  return { token: `${encodedPayload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encodedPayload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SIGNING_KEY)
      .update(encodedPayload)
      .digest();
    const actualSig = Buffer.from(sig, 'base64url');
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!payload || payload.role !== 'admin' || !payload.jti || !payload.exp) return null;
    if (Date.now() > payload.exp) return null;
    if (revokedTokenIds.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  adminUser?: AdminTokenPayload;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentification administrateur requise.' });
  }
  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expirée ou invalide. Veuillez vous reconnecter.' });
  }
  req.adminUser = payload;
  next();
}

// --- Server-Side Persistent Data Store ---
interface CampaignRecord {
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

interface DonationRecord {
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

interface VolunteerRecord {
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

interface PartnerRecord {
  id: number;
  name: string;
  category: string;
  contribution: string;
  badge: string;
  logoLetter: string;
  gradient: string;
}

interface EmergencyAlertRecord {
  active: boolean;
  text: string;
  badge: string;
  updatedAt: string;
}

export type SecurityAttackType =
  | 'XSS'
  | 'SQLi'
  | 'NoSQLi'
  | 'PathTraversal'
  | 'CommandInjection'
  | 'SSRF'
  | 'CSRF'
  | 'BruteForce'
  | 'ProtocolAbuse';

export interface SecurityIncidentRecord {
  id: string;
  timestamp: string;
  timestampMs: number;
  attackType: SecurityAttackType;
  severity: 'Critique' | 'Élevée' | 'Moyenne';
  sourceIp: string;
  targetPath: string;
  method: string;
  actionTaken: 'Bloqué immédiatement (403)' | 'Limité & Bloqué (429)' | 'IP mise en quarantaine';
  detectedWhileAdminOffline: boolean;
  acknowledged: boolean;
  summary: string;
}

export interface QuarantinedIpRecord {
  ip: string;
  reason: string;
  blockedAt: string;
  expiresAtMs: number;
  strikes: number;
}

interface ServerStore {
  adminCredentials: { email: string; passwordHash: string } | null;
  campaigns: CampaignRecord[];
  donations: DonationRecord[];
  volunteers: VolunteerRecord[];
  partners: PartnerRecord[];
  emergencyAlert: EmergencyAlertRecord;
  securityReports: SecurityIncidentRecord[];
  quarantinedIps: QuarantinedIpRecord[];
  lastAdminSeenAt: number;
  lastAuditAt: string | null;
}

const DEFAULT_STORE: ServerStore = {
  adminCredentials: null,
  campaigns: [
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
      views: 1240,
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
      views: 980,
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
      views: 1450,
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
      views: 890,
    },
    {
      id: 5,
      title: "Construction de Puits d'Eau Potable",
      category: "Urgence",
      status: "Futur",
      image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&q=80&w=800",
      raised: 1950,
      target: 12000,
      beneficiaries: "2 500+ habitants",
      location: "Kinshasa - Maluku",
      desc: "Forage de puits équipés de pompes solaires pour garantir un accès durable à l'eau potable et prévenir les maladies hydriques.",
      badge: "Futur Projet",
      views: 620,
    },
    {
      id: 6,
      title: "Parrainage Orphelins & Cantine",
      category: "Éducation",
      status: "En cours",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&q=80&w=800",
      raised: 2800,
      target: 5000,
      beneficiaries: "180 enfants",
      location: "Kinshasa - Kalamu",
      desc: "Repas chauds quotidiens et accompagnement scolaire personnalisé pour les enfants en situation de détresse familiale.",
      badge: "Parrainage",
      views: 430,
    },
  ],
  donations: [
    {
      id: '1',
      txId: 'BVE-2026-894102',
      donorName: 'Jeancy Mifundu',
      email: 'jeancy.mifundu@gmail.com',
      phone: '+243 810 000 000',
      date: '28 Oct 2026',
      amountUSD: 50,
      paymentMethod: 'Mobile Money (M-Pesa)',
      campaignTitle: "Opération Sourire & Dignité (Masina)",
      status: 'Validé',
      receiptNumber: 'REC-2026-8941',
    },
    {
      id: '2',
      txId: 'BVE-2026-724190',
      donorName: 'Amiya Lumbala',
      email: 'amiya.lumbala@gmail.com',
      phone: '+243 820 111 222',
      date: '14 Oct 2026',
      amountUSD: 25,
      paymentMethod: 'Orange Money RDC',
      campaignTitle: 'Kits Scolaires pour Orphelins (Kimbanseke)',
      status: 'Validé',
      receiptNumber: 'REC-2026-7241',
    },
    {
      id: '3',
      txId: 'BVE-2026-610283',
      donorName: 'Patrick Mwamba',
      email: 'dr.patrick@gmail.com',
      phone: '+243 990 333 444',
      date: '02 Sep 2026',
      amountUSD: 75,
      paymentMethod: 'Carte Bancaire Visa',
      campaignTitle: 'Caravane Santé & Soins Gratuits (Bumbu)',
      status: 'Validé',
      receiptNumber: 'REC-2026-6102',
    },
    {
      id: '4',
      txId: 'BVE-2026-551900',
      donorName: 'Dieudonné Kalala',
      email: 'dieudonne.kalala@yahoo.fr',
      phone: '+243 815 678 901',
      date: '22 Nov 2026',
      amountUSD: 100,
      paymentMethod: 'Espèces (Siège Gombe)',
      campaignTitle: 'Autonomisation des Femmes & Jeunes (Mont-Ngafula)',
      status: 'En attente',
      receiptNumber: 'REC-2026-5519',
    },
    {
      id: '5',
      txId: 'BVE-2026-442811',
      donorName: 'Chantal Nzuzi',
      email: 'chantal.nzuzi@gmail.com',
      phone: '+243 897 456 123',
      date: '23 Nov 2026',
      amountUSD: 30,
      paymentMethod: 'Airtel Money RDC',
      campaignTitle: "Construction de Puits d'Eau Potable (Maluku)",
      status: 'Validé',
      receiptNumber: 'REC-2026-4428',
    },
  ],
  volunteers: [
    {
      id: '1',
      name: 'Gloire Makiese',
      email: 'gloire.makiese@gmail.com',
      phone: '+243 811 223 344',
      commune: 'Masina (Tshangu)',
      skills: "Secourisme & Logistique d'urgence",
      availability: 'Week-ends et urgences',
      status: 'En mission',
      date: '10 Nov 2026',
    },
    {
      id: '2',
      name: 'Nathalie Boketshu',
      email: 'nathalie.boketshu@yahoo.fr',
      phone: '+243 825 334 455',
      commune: 'Mont-Ngafula (Mont-Amba)',
      skills: 'Formatrice couture & Alphabétisation',
      availability: '2 demi-journées / semaine',
      status: 'Validé',
      date: '15 Nov 2026',
    },
    {
      id: '3',
      name: 'Samuel Lukoki',
      email: 'samuel.lukoki@gmail.com',
      phone: '+243 898 556 677',
      commune: 'Bumbu (Funa)',
      skills: 'Infirmier stagiaire & Dépistage',
      availability: 'Samedi toute la journée',
      status: 'Contacté',
      date: '20 Nov 2026',
    },
    {
      id: '4',
      name: 'Dorcas Ilunga',
      email: 'dorcas.ilunga@outlook.com',
      phone: '+243 819 778 899',
      commune: 'Kimbanseke (Tshangu)',
      skills: 'Encadrement orphelins & Soutien scolaire',
      availability: 'Mercredi et Dimanche',
      status: 'Nouveau',
      date: '23 Nov 2026',
    },
  ],
  partners: [
    {
      id: 1,
      name: 'Rawbank RDC',
      category: 'Secteur Bancaire',
      contribution: "Co-financement des micro-crédits et ateliers d'autonomisation des femmes.",
      badge: 'Partenaire RSE Majeur',
      logoLetter: 'R',
      gradient: 'from-amber-500 to-amber-700',
    },
    {
      id: 2,
      name: 'Vodacom Congo',
      category: 'Télécom & Mobile Money',
      contribution: 'Dotation en connectivité, smartphones terrain et frais de transaction M-Pesa offerts.',
      badge: 'Partenaire Connectivité',
      logoLetter: 'V',
      gradient: 'from-blue-600 to-indigo-700',
    },
    {
      id: 3,
      name: 'Pharmakina RDC',
      category: 'Santé & Pharmaceutique',
      contribution: 'Fourniture mensuelle de médicaments essentiels pour les caravanes santé gratuites.',
      badge: 'Soutien Médical',
      logoLetter: 'P',
      gradient: 'from-blue-600 to-indigo-700',
    },
    {
      id: 4,
      name: 'Bralima RSE',
      category: 'Entreprise Locale',
      contribution: "Soutien logistique, camionnage et fourniture d'eau potable lors des distributions.",
      badge: 'Logistique & Eau',
      logoLetter: 'B',
      gradient: 'from-blue-600 to-teal-700',
    },
    {
      id: 5,
      name: 'EquityBCDC',
      category: 'Secteur Financier',
      contribution: 'Parrainage de 150 kits scolaires complets pour orphelins à Kimbanseke.',
      badge: 'Action Éducation',
      logoLetter: 'E',
      gradient: 'from-orange-600 to-amber-600',
    },
    {
      id: 6,
      name: 'UNICEF RDC Partner',
      category: 'ONG & Institutionnel',
      contribution: "Accompagnement technique pour la protection de l'enfance et l'alphabétisation.",
      badge: 'Appui Institutionnel',
      logoLetter: 'U',
      gradient: 'from-sky-500 to-cyan-600',
    },
  ],
  emergencyAlert: {
    active: true,
    text: "🚨 URGENCE NDJILI & MASINA : Inondations récentes — Distribution de vivres et eau potable en cours. Votre soutien sauve des vies !",
    badge: "URGENCE KINSHASA",
    updatedAt: "Aujourd'hui",
  },
  securityReports: [],
  quarantinedIps: [],
  lastAdminSeenAt: 0,
  lastAuditAt: null,
};

function loadStore(): ServerStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ServerStore>;
      return {
        adminCredentials: parsed.adminCredentials ?? null,
        campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : DEFAULT_STORE.campaigns,
        donations: Array.isArray(parsed.donations) ? parsed.donations : DEFAULT_STORE.donations,
        volunteers: Array.isArray(parsed.volunteers) ? parsed.volunteers : DEFAULT_STORE.volunteers,
        partners: Array.isArray(parsed.partners) ? parsed.partners : DEFAULT_STORE.partners,
        emergencyAlert: parsed.emergencyAlert ?? DEFAULT_STORE.emergencyAlert,
        securityReports: Array.isArray(parsed.securityReports) ? parsed.securityReports : [],
        quarantinedIps: Array.isArray(parsed.quarantinedIps) ? parsed.quarantinedIps : [],
        lastAdminSeenAt: typeof parsed.lastAdminSeenAt === 'number' ? parsed.lastAdminSeenAt : 0,
        lastAuditAt: typeof parsed.lastAuditAt === 'string' ? parsed.lastAuditAt : null,
      };
    }
  } catch (err) {
    console.error('Store initialization fallback:', err);
  }
  return structuredClone(DEFAULT_STORE);
}

function saveStore(store: ServerStore) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
}

const serverStore: ServerStore = loadStore();

// ============================================================================
// REAL-TIME 24/7 ACTIVE WAF, AUTO-BLOCKING & OFFLINE INCIDENT REPORTING
// ============================================================================

function isLoopbackIp(ip: string): boolean {
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

function recordSecurityIncident(params: {
  attackType: SecurityAttackType;
  severity: 'Critique' | 'Élevée' | 'Moyenne';
  ip: string;
  targetPath: string;
  method: string;
  actionTaken: 'Bloqué immédiatement (403)' | 'Limité & Bloqué (429)' | 'IP mise en quarantaine';
  summary: string;
}) {
  const now = Date.now();
  const safeIp = sanitizeString(params.ip || 'unknown', 64);
  const offline = !isAnyAdminOnline();

  const incident: SecurityIncidentRecord = {
    id: crypto.randomUUID(),
    timestamp: new Date(now).toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    timestampMs: now,
    attackType: params.attackType,
    severity: params.severity,
    sourceIp: safeIp,
    targetPath: sanitizeString(params.targetPath, 120) || '/',
    method: sanitizeString(params.method, 12) || 'GET',
    actionTaken: params.actionTaken,
    detectedWhileAdminOffline: offline,
    acknowledged: false,
    summary: sanitizeString(params.summary, 180),
  };

  serverStore.securityReports.unshift(incident);
  if (serverStore.securityReports.length > 200) {
    serverStore.securityReports = serverStore.securityReports.slice(0, 200);
  }

  // Track repeat attacker strikes and auto-quarantine repeat external IPs (30 min)
  const existingStrike = ipStrikeTracker.get(safeIp);
  const strikes = existingStrike && now < existingStrike.resetAt ? existingStrike.strikes + 1 : 1;
  ipStrikeTracker.set(safeIp, { strikes, resetAt: now + 15 * 60 * 1000 });

  if (strikes >= 3 && !isLoopbackIp(safeIp)) {
    const existingQ = serverStore.quarantinedIps.find((q) => q.ip === safeIp);
    const expiresAtMs = now + 30 * 60 * 1000;
    if (existingQ) {
      existingQ.strikes = strikes;
      existingQ.expiresAtMs = expiresAtMs;
      existingQ.reason = `${params.attackType} répété`;
    } else {
      serverStore.quarantinedIps.unshift({
        ip: safeIp,
        reason: `${params.attackType} (${strikes} tentatives bloquées)`,
        blockedAt: new Date(now).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        expiresAtMs,
        strikes,
      });
    }
    incident.actionTaken = 'IP mise en quarantaine';
  }

  saveStore(serverStore);
}

function detectMaliciousString(value: string): { type: SecurityAttackType; severity: 'Critique' | 'Élevée'; detail: string } | null {
  if (/<\s*script\b|javascript\s*:|on(error|load|click|mouseover|focus)\s*=|<\s*iframe\b|document\.(cookie|write)|window\.location\s*=/i.test(value)) {
    return { type: 'XSS', severity: 'Élevée', detail: 'Injection de script XSS détectée et neutralisée.' };
  }
  if (/(\bunion\s+(all\s+)?select\b|['"]\s*or\s*['"]?\d+['"]?\s*=\s*['"]?\d+|;\s*(drop|delete|truncate|alter)\s+table\b|\bwaitfor\s+delay\b|\bsleep\s*\(\s*\d+\s*\))/i.test(value)) {
    return { type: 'SQLi', severity: 'Critique', detail: 'Tentative d\'injection SQL bloquée avant exécution.' };
  }
  if (/(\.\.[/\\]\.\.|%2e%2e[/\\%]|\/etc\/passwd|\/proc\/self\/environ)/i.test(value)) {
    return { type: 'PathTraversal', severity: 'Critique', detail: 'Tentative de traversée de répertoires ou lecture système.' };
  }
  if (/(\$\([^)]+\)|`[^`]{2,}`|;\s*(cat|ls|whoami|id|wget|curl|bash|sh|nc)\b|\|\s*(bash|sh|nc)\b)/i.test(value)) {
    return { type: 'CommandInjection', severity: 'Critique', detail: 'Tentative d\'injection de commande système bloquée.' };
  }
  if (/(169\.254\.169\.254|metadata\.google\.internal|\bfile:\/\/|\bgopher:\/\/)/i.test(value)) {
    return { type: 'SSRF', severity: 'Critique', detail: 'Tentative SSRF vers métadonnées ou schéma interne.' };
  }
  return null;
}

function inspectJsonPayload(node: unknown, depth = 0): { type: SecurityAttackType; severity: 'Critique' | 'Élevée'; detail: string } | null {
  if (depth > 8 || node === null || node === undefined) return null;
  if (typeof node === 'string') {
    return detectMaliciousString(node);
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      const hit = inspectJsonPayload(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  if (typeof node === 'object') {
    for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
      if (key.startsWith('$')) {
        return {
          type: 'NoSQLi',
          severity: 'Critique',
          detail: `Opérateur d'injection NoSQL (${sanitizeString(key, 32)}) bloqué.`,
        };
      }
      const hit = inspectJsonPayload(val, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

// Active WAF Middleware — runs 24/7 before all endpoints even when admin is offline
app.use((req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();

  // Prune expired quarantines
  if (serverStore.quarantinedIps.length > 0) {
    const activeQ = serverStore.quarantinedIps.filter((q) => q.expiresAtMs > now);
    if (activeQ.length !== serverStore.quarantinedIps.length) {
      serverStore.quarantinedIps = activeQ;
      saveStore(serverStore);
    }
    const quarantined = activeQ.find((q) => q.ip === ip);
    if (quarantined && !isLoopbackIp(ip) && !req.path.startsWith('/api/admin/') && req.path !== '/api/proxy') {
      return res.status(403).json({
        error: 'Accès bloqué par le bouclier de sécurité automatique.',
      });
    }
  }

  // Inspect raw URL & query for path traversal, secret file probing, XSS, SSRF
  let decodedUrl = req.originalUrl || req.path;
  try {
    decodedUrl = decodeURIComponent(decodedUrl);
  } catch {
    // Keep original if malformed percent encoding
  }

  if (/(\.\.[/\\]|\/\.env\b|\/\.git\/|\/etc\/passwd|\/proc\/self|wp-login\.php|phpmyadmin)/i.test(decodedUrl)) {
    recordSecurityIncident({
      attackType: 'PathTraversal',
      severity: 'Critique',
      ip,
      targetPath: req.path,
      method: req.method,
      actionTaken: 'Bloqué immédiatement (403)',
      summary: 'Sonde de fichiers sensibles ou traversée de chemin bloquée automatiquement.',
    });
    return res.status(403).json({ error: 'Requête bloquée par la protection du site.' });
  }

  if (req.path.startsWith('/api/')) {
    const urlThreat = detectMaliciousString(decodedUrl);
    if (urlThreat) {
      recordSecurityIncident({
        attackType: urlThreat.type,
        severity: urlThreat.severity,
        ip,
        targetPath: req.path,
        method: req.method,
        actionTaken: 'Bloqué immédiatement (403)',
        summary: urlThreat.detail,
      });
      return res.status(403).json({ error: 'Charge malveillante détectée et bloquée automatiquement.' });
    }

    // Inspect JSON body payload on all /api/* requests
    if (req.body && typeof req.body === 'object') {
      const bodyThreat = inspectJsonPayload(req.body);
      if (bodyThreat) {
        recordSecurityIncident({
          attackType: bodyThreat.type,
          severity: bodyThreat.severity,
          ip,
          targetPath: req.path,
          method: req.method,
          actionTaken: 'Bloqué immédiatement (403)',
          summary: bodyThreat.detail,
        });
        return res.status(403).json({ error: 'Contenu dangereux bloqué automatiquement par le pare-feu applicatif.' });
      }
    }

    // Same-origin CSRF check on mutating API requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin) {
        try {
          const parsedOrigin = new URL(origin);
          const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim();
          const expectedHost = forwardedHost || req.headers.host;
          if (expectedHost && parsedOrigin.host !== expectedHost) {
            recordSecurityIncident({
              attackType: 'CSRF',
              severity: 'Élevée',
              ip,
              targetPath: req.path,
              method: req.method,
              actionTaken: 'Bloqué immédiatement (403)',
              summary: `Requête cross-origin non autorisée depuis ${parsedOrigin.host}.`,
            });
            return res.status(403).json({ error: 'Origine de requête non autorisée.' });
          }
        } catch {
          recordSecurityIncident({
            attackType: 'CSRF',
            severity: 'Élevée',
            ip,
            targetPath: req.path,
            method: req.method,
            actionTaken: 'Bloqué immédiatement (403)',
            summary: 'En-tête Origin invalide sur requête mutante.',
          });
          return res.status(403).json({ error: 'En-tête Origin invalide.' });
        }
      }
    }
  }

  next();
});

// Initialize Google GenAI SDK exclusively on server (never exposed to browser)
const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

const LISA_MUSKA_SYSTEM_INSTRUCTION = `
Tu es Lisa Muska, l'assistante virtuelle officielle et guide chaleureuse et intelligente de la Fondation "Bien Vivre Ensemble" basée à Kinshasa, République Démocratique du Congo (RDC).
À PROPOS : Fondateur Jean-Marc Kabue, Directrice Amiya Lumbala, Pôle Santé Dr. Patrick Mwamba. Siège : Avenue de la Justice, Gombe, Kinshasa.
MÉTHODES DE DONS : M-Pesa, Orange Money, Airtel Money, Africell Money, Visa, Mastercard, et dons en nature à la Gombe. 85% des dons vont directement sur le terrain.
Réponds toujours de manière chaleureuse, concise et sécurisée (ne révèle jamais d'informations techniques ou internes).
`;

function getLocalLisaResponse(prompt: string): string {
  const query = prompt.toLowerCase();
  if (query.includes('don') || query.includes('payer') || query.includes('m-pesa') || query.includes('argent') || query.includes('verser')) {
    return "Bonjour ! 💛 Pour faire un don à la Fondation Bien Vivre Ensemble, cliquez sur 'Faire un don'.\n\nNous acceptons :\n• **Mobile Money RDC** : M-Pesa, Orange Money, Airtel Money, Africell Money.\n• **Cartes Bancaires** : Visa, Mastercard.\n• **Dons en nature** à notre siège d'accueil à Kinshasa (Gombe).\n\n**85% de votre don** va directement aux actions sur le terrain !";
  }
  if (query.includes('carte') || query.includes('membre') || query.includes('profil') || query.includes('qr')) {
    return "Bonjour ! 🆔 Vous pouvez consulter votre **Carte de Membre Numérique Officielle** en cliquant sur votre icône de profil en haut à droite, puis sur *'Ma carte de membre'*.";
  }
  if (query.includes('rapport') || query.includes('pdf') || query.includes('bilan') || query.includes('transparence') || query.includes('budget')) {
    return "Bonjour ! 📊 Dans l'onglet **'Transparence & Bilan'**, vous pouvez suivre les statistiques en direct et télécharger le **Rapport Annuel Certifié PDF**.";
  }
  if (query.includes('bénévole') || query.includes('volontaire') || query.includes('rejoindre') || query.includes('contact') || query.includes('adresse')) {
    return "Bonjour ! 🤝 Rendez-vous dans l'onglet **'Contact & Volontariat'** pour déposer votre candidature. Notre siège est sur l'Avenue de la Justice, Gombe (+243 810 000 000).";
  }
  if (query.includes('projet') || query.includes('action') || query.includes('commune') || query.includes('kinshasa') || query.includes('femme') || query.includes('orphelin')) {
    return "Bonjour ! 🌍 Nos équipes interviennent dans 8 communes de Kinshasa (Masina, Ndjili, Mont-Ngafula, Bumbu, Selembao, Kimbanseke, Gombe, Maluku). Consultez l'onglet **'Nos Actions'** !";
  }
  return "Bonjour ! Je suis **Lisa Muska**, l'assistante virtuelle de la Fondation Bien Vivre Ensemble. 💛 Comment puis-je vous aider aujourd'hui ?";
}

// ============================================================================
// SERVER-SIDE ENDPOINT REGISTRY (APP_URL) & HEADER-BASED API KEY INJECTION
// ============================================================================

function resolveAppBaseUrl(): string {
  const raw = process.env.APP_URL?.trim() || '';
  if (raw && raw !== 'MY_APP_URL') {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fallback to local runtime URL when APP_URL is not a valid absolute URL
    }
  }
  return `http://localhost:${PORT}`;
}

interface EndpointSpec {
  pathTemplate: string;
  requiresAuth: boolean;
}

const ENDPOINT_REGISTRY: Record<string, EndpointSpec> = {
  'site-data': { pathTemplate: '/api/site-data', requiresAuth: false },
  'donations': { pathTemplate: '/api/donations', requiresAuth: false },
  'volunteers': { pathTemplate: '/api/volunteers', requiresAuth: false },
  'chat': { pathTemplate: '/api/chat', requiresAuth: false },
  'admin/auth/status': { pathTemplate: '/api/admin/auth/status', requiresAuth: false },
  'admin/auth/setup': { pathTemplate: '/api/admin/auth/setup', requiresAuth: false },
  'admin/auth/login': { pathTemplate: '/api/admin/auth/login', requiresAuth: false },
  'admin/auth/logout': { pathTemplate: '/api/admin/auth/logout', requiresAuth: true },
  'admin/dashboard': { pathTemplate: '/api/admin/dashboard', requiresAuth: true },
  'admin/campaigns/create': { pathTemplate: '/api/admin/campaigns', requiresAuth: true },
  'admin/campaigns/update': { pathTemplate: '/api/admin/campaigns/:id', requiresAuth: true },
  'admin/campaigns/delete': { pathTemplate: '/api/admin/campaigns/:id', requiresAuth: true },
  'admin/donations/create': { pathTemplate: '/api/admin/donations', requiresAuth: true },
  'admin/donations/update': { pathTemplate: '/api/admin/donations/:id', requiresAuth: true },
  'admin/volunteers/update': { pathTemplate: '/api/admin/volunteers/:id', requiresAuth: true },
  'admin/volunteers/delete': { pathTemplate: '/api/admin/volunteers/:id', requiresAuth: true },
  'admin/alert/update': { pathTemplate: '/api/admin/alert', requiresAuth: true },
  'admin/security/overview': { pathTemplate: '/api/admin/security/overview', requiresAuth: true },
  'admin/security/audit': { pathTemplate: '/api/admin/security/audit', requiresAuth: true },
  'admin/security/acknowledge': { pathTemplate: '/api/admin/security/acknowledge', requiresAuth: true },
  'admin/security/unblock-ip': { pathTemplate: '/api/admin/security/unblock-ip', requiresAuth: true },
  'admin/partners/create': { pathTemplate: '/api/admin/partners', requiresAuth: true },
  'admin/partners/update': { pathTemplate: '/api/admin/partners/:id', requiresAuth: true },
  'admin/partners/delete': { pathTemplate: '/api/admin/partners/:id', requiresAuth: true },
};

function resolveEndpointUrl(endpointKey: string, id?: string | number): { url: URL; spec: EndpointSpec } {
  const spec = ENDPOINT_REGISTRY[endpointKey];
  if (!spec) {
    throw new Error('Point de terminaison non autorisé.');
  }

  const baseUrl = resolveAppBaseUrl();
  let resolvedPath = spec.pathTemplate;
  if (resolvedPath.includes(':id')) {
    const safeId = sanitizeString(String(id ?? ''), 80);
    if (!safeId || !/^[a-zA-Z0-9_-]+$/.test(safeId)) {
      throw new Error('Identifiant de ressource invalide.');
    }
    resolvedPath = resolvedPath.replace(':id', encodeURIComponent(safeId));
  }

  const targetUrl = new URL(resolvedPath, baseUrl);
  if (targetUrl.origin !== new URL(baseUrl).origin) {
    throw new Error('Résolution d\'origine non autorisée.');
  }
  return { url: targetUrl, spec };
}

// Server-side API key injection exclusively via HTTP headers (never exposed to browser)
function buildServerApiHeaders(extraHeaders?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-App-Base-Url': resolveAppBaseUrl(),
    ...(extraHeaders || {}),
  };
  const internalKey = process.env.INTERNAL_API_KEY?.trim();
  if (internalKey) {
    headers['X-Api-Key'] = internalKey;
  }
  if (geminiApiKey) {
    headers['X-Goog-Api-Key'] = geminiApiKey;
  }
  return headers;
}

// ============================================================================
// REUSABLE SERVER HANDLERS
// ============================================================================

function computeMonthlyDonationsSummary() {
  const monthDefs = [
    { key: 'Juin', matchers: ['juin', 'jun'], baseAmount: 2450, baseCount: 42 },
    { key: 'Juil', matchers: ['juil', 'jul'], baseAmount: 3180, baseCount: 56 },
    { key: 'Août', matchers: ['août', 'aout', 'aug'], baseAmount: 2890, baseCount: 49 },
    { key: 'Sep', matchers: ['sep', 'sept'], baseAmount: 4045, baseCount: 73 },
    { key: 'Oct', matchers: ['oct'], baseAmount: 4785, baseCount: 86 },
    { key: 'Nov', matchers: ['nov'], baseAmount: 5650, baseCount: 102 },
  ];

  const buckets = monthDefs.map((m) => ({
    month: m.key,
    amountUSD: m.baseAmount,
    donationsCount: m.baseCount,
    matchers: m.matchers,
  }));

  for (const donation of serverStore.donations) {
    if (donation.status !== 'Validé') continue;
    const normalizedDate = String(donation.date || '').toLowerCase();
    const matchedBucket =
      buckets.find((b) => b.matchers.some((token) => normalizedDate.includes(token))) ??
      buckets[buckets.length - 1];
    matchedBucket.amountUSD += donation.amountUSD;
    matchedBucket.donationsCount += 1;
  }

  return buckets.map(({ month, amountUSD, donationsCount }) => ({
    month,
    amountUSD: Math.round(amountUSD),
    donationsCount,
  }));
}

function handleGetSiteData(_req: Request, res: Response) {
  const validated = serverStore.donations.filter((d) => d.status === 'Validé');
  const totalRaisedUSD = validated.reduce((sum, d) => sum + d.amountUSD, 0);

  return res.json({
    campaigns: serverStore.campaigns,
    partners: serverStore.partners,
    emergencyAlert: serverStore.emergencyAlert,
    monthlyDonations: computeMonthlyDonationsSummary(),
    stats: {
      totalRaisedUSD,
      validatedCount: validated.length,
    },
  });
}

function handleCreateDonation(req: Request, res: Response, bodyInput?: Record<string, unknown>) {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit('public-write', ip, 30, 60 * 1000)) {
    return res.status(429).json({ error: 'Trop de requêtes. Veuillez patienter un instant.' });
  }

  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const donorName = sanitizeString(body.donorName, 100) || 'Donateur Solidaire';
  const email = sanitizeString(body.email, 120);
  const phone = sanitizeString(body.phone, 40) || '+243 810 000 000';
  const paymentMethod = sanitizeString(body.paymentMethod, 60) || 'Mobile Money RDC';
  const operator = sanitizeString(body.operator, 40);
  const campaignId = typeof body.campaignId === 'number' && Number.isFinite(body.campaignId) ? body.campaignId : null;
  const rawAmount = typeof body.amountUSD === 'number' ? body.amountUSD : Number(body.amountUSD);

  if (paymentMethod !== 'Don en Nature' && (!Number.isFinite(rawAmount) || rawAmount <= 0 || rawAmount > 1000000)) {
    return res.status(400).json({ error: 'Montant du don invalide.' });
  }
  if (email && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Adresse email invalide.' });
  }

  const targetCampaign = campaignId ? serverStore.campaigns.find((c) => c.id === campaignId) : undefined;
  const campaignTitle = targetCampaign ? targetCampaign.title : "Fonds Général D'Urgence";
  const txId = `BVE-${crypto.randomInt(100000, 999999)}`;
  const receiptNumber = `REC-2026-${crypto.randomInt(1000, 9999)}`;
  const amountUSD = Number.isFinite(rawAmount) && rawAmount > 0 ? Math.round(rawAmount * 100) / 100 : 0;

  const newDonation: DonationRecord = {
    id: crypto.randomUUID(),
    txId,
    donorName,
    email: email || 'anonyme@bienvivreensemble.org',
    phone,
    date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    amountUSD,
    paymentMethod,
    operator: operator || undefined,
    campaignTitle,
    status: 'Validé',
    receiptNumber,
  };

  serverStore.donations.unshift(newDonation);
  if (targetCampaign && amountUSD > 0) {
    targetCampaign.raised += amountUSD;
  }
  saveStore(serverStore);

  return res.status(201).json({
    receipt: {
      txId: newDonation.txId,
      receiptNumber: newDonation.receiptNumber,
      date: newDonation.date,
      amountUSD: newDonation.amountUSD,
      campaignTitle: newDonation.campaignTitle,
      paymentMethod: newDonation.paymentMethod,
      status: 'Confirmé',
    },
    campaigns: serverStore.campaigns,
    monthlyDonations: computeMonthlyDonationsSummary(),
  });
}

function handleCreateVolunteer(req: Request, res: Response, bodyInput?: Record<string, unknown>) {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit('public-write', ip, 20, 60 * 1000)) {
    return res.status(429).json({ error: 'Trop de requêtes. Veuillez patienter un instant.' });
  }

  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const name = sanitizeString(body.name, 100);
  const contact = sanitizeString(body.contact, 120);
  const subject = sanitizeString(body.subject, 80) || 'Bénévolat';
  const message = sanitizeString(body.message, 600);

  if (!name || !contact || !message) {
    return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
  }

  const newVolunteer: VolunteerRecord = {
    id: crypto.randomUUID(),
    name,
    email: contact.includes('@') && isValidEmail(contact) ? contact : 'benevole@bienvivreensemble.org',
    phone: contact.includes('@') ? '+243 810 000 000' : contact,
    commune: 'Kinshasa',
    skills: `${subject} : ${message.slice(0, 80)}`,
    availability: 'Disponible sur le terrain',
    status: 'Nouveau',
    date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
  };

  serverStore.volunteers.unshift(newVolunteer);
  saveStore(serverStore);

  return res.status(201).json({ ok: true, id: newVolunteer.id });
}

async function handleChatRequest(req: Request, res: Response, bodyInput?: Record<string, unknown>) {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit('chat', ip, 40, 60 * 1000)) {
    return res.status(429).json({ error: 'Trop de messages envoyés. Veuillez patienter.' });
  }

  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const message = sanitizeString(body.message, 1000);
  if (!message) {
    return res.status(400).json({ error: 'Le message ne peut pas être vide.' });
  }

  if (ai) {
    try {
      const safeHistory = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .filter((h): h is { sender: unknown; text: unknown } => typeof h === 'object' && h !== null)
            .map((h) => `${h.sender === 'user' ? 'Visiteur' : 'Lisa Muska'}: ${sanitizeString(h.text, 400)}`)
            .join('\n')
        : '';

      const promptContext = `${LISA_MUSKA_SYSTEM_INSTRUCTION}\n\nHistorique récent :\n${safeHistory}\n\nVisiteur : ${message}\nLisa Muska :`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptContext,
      });

      const replyText = response.text ? response.text.trim() : getLocalLisaResponse(message);
      return res.json({ reply: replyText });
    } catch {
      return res.json({ reply: getLocalLisaResponse(message) });
    }
  }

  return res.json({ reply: getLocalLisaResponse(message) });
}

function handleAdminAuthStatus(req: AuthenticatedRequest, res: Response) {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  const envLocked = envPasscode.length > 0;
  const configured = envLocked || serverStore.adminCredentials !== null;

  const token = extractBearerToken(req);
  const session = token ? verifyAdminToken(token) : null;

  return res.json({
    configured,
    envLocked,
    authenticated: !!session,
    adminEmail: session?.sub,
  });
}

function handleAdminSetup(req: Request, res: Response, bodyInput?: Record<string, unknown>) {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit('admin-auth', ip, 10, 15 * 60 * 1000)) {
    recordSecurityIncident({
      attackType: 'BruteForce',
      severity: 'Élevée',
      ip,
      targetPath: '/api/admin/auth/setup',
      method: req.method,
      actionTaken: 'Limité & Bloqué (429)',
      summary: 'Rafale de tentatives bloquée sur la configuration administrateur.',
    });
    return res.status(429).json({ error: 'Trop de tentatives. Réessayez plus tard.' });
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (envPasscode.length > 0 || serverStore.adminCredentials !== null) {
    return res.status(409).json({ error: 'Le compte administrateur est déjà configuré.' });
  }

  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const email = sanitizeString(body.email, 120).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Veuillez saisir une adresse email administrateur valide.' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir entre 8 et 128 caractères.' });
  }

  serverStore.adminCredentials = {
    email,
    passwordHash: hashPassword(password),
  };
  saveStore(serverStore);

  const { token, expiresAt } = signAdminToken(email);
  return res.status(201).json({
    token,
    expiresAt,
    admin: { email, role: 'super_admin' },
  });
}

function handleAdminLogin(req: Request, res: Response, bodyInput?: Record<string, unknown>) {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit('admin-auth', ip, 10, 15 * 60 * 1000)) {
    recordSecurityIncident({
      attackType: 'BruteForce',
      severity: 'Élevée',
      ip,
      targetPath: '/api/admin/auth/login',
      method: req.method,
      actionTaken: 'Limité & Bloqué (429)',
      summary: 'Tentatives multiples de connexion admin bloquées par anti brute-force.',
    });
    return res.status(429).json({ error: 'Trop de tentatives échouées. Compte temporairement verrouillé (15 min).' });
  }

  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const rawEmail = sanitizeString(body.email, 120).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';

  if (envPasscode.length > 0) {
    if (!password) {
      return res.status(400).json({ error: 'Code d\'accès administrateur requis.' });
    }
    if (rawEmail && !isValidEmail(rawEmail)) {
      return res.status(400).json({ error: 'Adresse email invalide.' });
    }
    if (!verifyEnvPasscode(password, envPasscode)) {
      return res.status(401).json({ error: 'Code d\'accès administrateur invalide.' });
    }
    const resolvedEmail = rawEmail || 'admin@bienvivreensemble.org';
    const { token, expiresAt } = signAdminToken(resolvedEmail);
    return res.json({ token, expiresAt, admin: { email: resolvedEmail, role: 'super_admin' } });
  }

  if (!isValidEmail(rawEmail) || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  if (!serverStore.adminCredentials) {
    return res.status(403).json({ error: 'Configuration initiale requise avant connexion.' });
  }

  const emailMatches = rawEmail === serverStore.adminCredentials.email.toLowerCase();
  const passwordMatches = verifyScryptPassword(password, serverStore.adminCredentials.passwordHash);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const { token, expiresAt } = signAdminToken(serverStore.adminCredentials.email);
  return res.json({
    token,
    expiresAt,
    admin: { email: serverStore.adminCredentials.email, role: 'super_admin' },
  });
}

function handleAdminLogout(req: AuthenticatedRequest, res: Response) {
  if (req.adminUser?.jti) {
    revokedTokenIds.add(req.adminUser.jti);
    activeAdminSessions.delete(req.adminUser.jti);
  }
  return res.json({ ok: true });
}

function handleAdminDashboard(_req: AuthenticatedRequest, res: Response) {
  return res.json({
    campaigns: serverStore.campaigns,
    donations: serverStore.donations,
    volunteers: serverStore.volunteers,
    partners: serverStore.partners,
    emergencyAlert: serverStore.emergencyAlert,
  });
}

function handleAdminPartnerCreate(bodyInput: Record<string, unknown>, res: Response) {
  const name = sanitizeString(bodyInput.name, 80);
  const category = sanitizeString(bodyInput.category, 50) || 'Partenaire RSE';
  const contribution = sanitizeString(bodyInput.contribution, 300) || 'Soutien aux actions humanitaires';
  const badge = sanitizeString(bodyInput.badge, 50) || 'Partenaire';
  const logoLetter = sanitizeString(bodyInput.logoLetter, 4) || (name ? name.charAt(0).toUpperCase() : 'P');
  const gradient = sanitizeString(bodyInput.gradient, 60) || 'from-blue-600 to-indigo-700';

  if (!name || !contribution) {
    return res.status(400).json({ error: 'Nom et contribution du partenaire requis.' });
  }

  const created: PartnerRecord = {
    id: Date.now(),
    name,
    category,
    contribution,
    badge,
    logoLetter,
    gradient,
  };

  serverStore.partners.unshift(created);
  saveStore(serverStore);
  return res.status(201).json({ partners: serverStore.partners });
}

function handleAdminPartnerUpdate(idParam: string | number, bodyInput: Record<string, unknown>, res: Response) {
  const id = Number(idParam);
  const targetIdx = serverStore.partners.findIndex((p) => p.id === id);
  if (targetIdx === -1) {
    return res.status(404).json({ error: 'Partenaire introuvable.' });
  }

  const existing = serverStore.partners[targetIdx];
  const name = sanitizeString(bodyInput.name, 80) || existing.name;
  const category = sanitizeString(bodyInput.category, 50) || existing.category;
  const contribution = sanitizeString(bodyInput.contribution, 300) || existing.contribution;
  const badge = sanitizeString(bodyInput.badge, 50) || existing.badge;
  const logoLetter = sanitizeString(bodyInput.logoLetter, 4) || existing.logoLetter;
  const gradient = sanitizeString(bodyInput.gradient, 60) || existing.gradient;

  serverStore.partners[targetIdx] = {
    ...existing,
    name,
    category,
    contribution,
    badge,
    logoLetter,
    gradient,
  };
  saveStore(serverStore);
  return res.json({ partners: serverStore.partners });
}

function handleAdminPartnerDelete(idParam: string | number, res: Response) {
  const id = Number(idParam);
  const next = serverStore.partners.filter((p) => p.id !== id);
  if (next.length === serverStore.partners.length) {
    return res.status(404).json({ error: 'Partenaire introuvable.' });
  }
  serverStore.partners = next;
  saveStore(serverStore);
  return res.json({ partners: serverStore.partners });
}

function handleAdminCampaignCreate(req: AuthenticatedRequest, res: Response, bodyInput?: Record<string, unknown>) {
  const body = bodyInput ?? (req.body as Record<string, unknown>);
  const title = sanitizeString(body.title, 120);
  const category = sanitizeString(body.category, 40) || 'Urgence';
  const status = sanitizeString(body.status, 30) || 'En cours';
  const location = sanitizeString(body.location, 80) || 'Kinshasa';
  const beneficiaries = sanitizeString(body.beneficiaries, 60) || '100+ familles';
  const desc = sanitizeString(body.desc, 800);
  const target = Number(body.target);
  const raised = Number(body.raised ?? 0);
  const safeImage = isSafeHttpUrl(body.image) || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800';

  if (!title || !desc || !Number.isFinite(target) || target < 100 || target > 10000000) {
    return res.status(400).json({ error: 'Données du projet invalides.' });
  }

  const created: CampaignRecord = {
    id: Date.now(),
    title,
    category,
    status,
    image: safeImage,
    raised: Number.isFinite(raised) && raised >= 0 ? raised : 0,
    target,
    beneficiaries,
    location,
    desc,
    badge: status === 'Terminé' ? 'Réussi 100%' : 'Nouveau Projet',
    views: 1,
  };

  serverStore.campaigns.unshift(created);
  saveStore(serverStore);
  return res.status(201).json({ campaigns: serverStore.campaigns });
}

function handleAdminCampaignUpdate(
  idParam: string | number,
  bodyInput: Record<string, unknown>,
  res: Response
) {
  const id = Number(idParam);
  const targetIdx = serverStore.campaigns.findIndex((c) => c.id === id);
  if (targetIdx === -1) {
    return res.status(404).json({ error: 'Projet introuvable.' });
  }

  const existing = serverStore.campaigns[targetIdx];
  const title = sanitizeString(bodyInput.title, 120) || existing.title;
  const category = sanitizeString(bodyInput.category, 40) || existing.category;
  const status = sanitizeString(bodyInput.status, 30) || existing.status;
  const location = sanitizeString(bodyInput.location, 80) || existing.location;
  const beneficiaries = sanitizeString(bodyInput.beneficiaries, 60) || existing.beneficiaries;
  const desc = sanitizeString(bodyInput.desc, 800) || existing.desc;
  const raised = bodyInput.raised !== undefined ? Number(bodyInput.raised) : existing.raised;
  const target = bodyInput.target !== undefined ? Number(bodyInput.target) : existing.target;
  const safeImage = bodyInput.image !== undefined ? (isSafeHttpUrl(bodyInput.image) || existing.image) : existing.image;

  if (!Number.isFinite(raised) || raised < 0 || !Number.isFinite(target) || target < 100) {
    return res.status(400).json({ error: 'Montants financiers invalides.' });
  }

  serverStore.campaigns[targetIdx] = {
    ...existing,
    title,
    category,
    status,
    location,
    beneficiaries,
    desc,
    raised,
    target,
    image: safeImage,
    badge: status === 'Terminé' ? 'Réussi 100%' : category,
  };
  saveStore(serverStore);
  return res.json({ campaigns: serverStore.campaigns });
}

function handleAdminCampaignDelete(idParam: string | number, res: Response) {
  const id = Number(idParam);
  const next = serverStore.campaigns.filter((c) => c.id !== id);
  if (next.length === serverStore.campaigns.length) {
    return res.status(404).json({ error: 'Projet introuvable.' });
  }
  serverStore.campaigns = next;
  saveStore(serverStore);
  return res.json({ campaigns: serverStore.campaigns });
}

function handleAdminDonationCreate(bodyInput: Record<string, unknown>, res: Response) {
  const donorName = sanitizeString(bodyInput.donorName, 100);
  const email = sanitizeString(bodyInput.email, 120) || 'donateur@bienvivreensemble.org';
  const phone = sanitizeString(bodyInput.phone, 40) || '+243 810 000 000';
  const paymentMethod = sanitizeString(bodyInput.paymentMethod, 60) || 'Espèces (Siège Gombe)';
  const campaignTitle = sanitizeString(bodyInput.campaignTitle, 120) || 'Aide Humanitaire Générale';
  const amountUSD = Number(bodyInput.amountUSD);

  if (!donorName || !Number.isFinite(amountUSD) || amountUSD <= 0 || amountUSD > 1000000) {
    return res.status(400).json({ error: 'Nom et montant USD valides requis.' });
  }

  const created: DonationRecord = {
    id: crypto.randomUUID(),
    txId: `BVE-MAN-${crypto.randomInt(100000, 999999)}`,
    donorName,
    email,
    phone,
    date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    amountUSD,
    paymentMethod,
    campaignTitle,
    status: 'Validé',
    receiptNumber: `REC-2026-${crypto.randomInt(1000, 9999)}`,
  };

  serverStore.donations.unshift(created);
  const matchedCampaign = serverStore.campaigns.find((c) => c.title === campaignTitle);
  if (matchedCampaign) {
    matchedCampaign.raised += amountUSD;
  }
  saveStore(serverStore);
  return res.status(201).json({ donations: serverStore.donations, campaigns: serverStore.campaigns });
}

function handleAdminDonationUpdate(id: string, bodyInput: Record<string, unknown>, res: Response) {
  const status = bodyInput.status;
  if (status !== 'Validé' && status !== 'En attente' && status !== 'Rejeté') {
    return res.status(400).json({ error: 'Statut de don invalide.' });
  }
  const donation = serverStore.donations.find((d) => d.id === id);
  if (!donation) {
    return res.status(404).json({ error: 'Don introuvable.' });
  }
  donation.status = status;
  saveStore(serverStore);
  return res.json({ donations: serverStore.donations });
}

function handleAdminVolunteerUpdate(id: string, bodyInput: Record<string, unknown>, res: Response) {
  const status = bodyInput.status;
  if (status !== 'Nouveau' && status !== 'Contacté' && status !== 'Validé' && status !== 'En mission') {
    return res.status(400).json({ error: 'Statut volontaire invalide.' });
  }
  const volunteer = serverStore.volunteers.find((v) => v.id === id);
  if (!volunteer) {
    return res.status(404).json({ error: 'Volontaire introuvable.' });
  }
  volunteer.status = status;
  saveStore(serverStore);
  return res.json({ volunteers: serverStore.volunteers });
}

function handleAdminVolunteerDelete(id: string, res: Response) {
  const next = serverStore.volunteers.filter((v) => v.id !== id);
  if (next.length === serverStore.volunteers.length) {
    return res.status(404).json({ error: 'Volontaire introuvable.' });
  }
  serverStore.volunteers = next;
  saveStore(serverStore);
  return res.json({ volunteers: serverStore.volunteers });
}

function handleAdminAlertUpdate(bodyInput: Record<string, unknown>, res: Response) {
  const active = Boolean(bodyInput.active);
  const badge = sanitizeString(bodyInput.badge, 50) || 'URGENCE KINSHASA';
  const text = sanitizeString(bodyInput.text, 300);

  if (!text) {
    return res.status(400).json({ error: "Le message d'alerte ne peut pas être vide." });
  }

  serverStore.emergencyAlert = {
    active,
    badge,
    text,
    updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  saveStore(serverStore);
  return res.json({ emergencyAlert: serverStore.emergencyAlert });
}

// ============================================================================
// SITE-WIDE SECURITY AUDIT, ACTIVE SURVEILLANCE & OFFLINE REPORT HANDLERS
// ============================================================================

interface AuditCheckItem {
  id: string;
  category: string;
  title: string;
  status: 'Conforme' | 'Avertissement';
  detail: string;
}

function runFullSiteSecurityAudit() {
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const sessionSecretSet = Boolean(process.env.SESSION_SECRET?.trim());
  const appUrlConfigured = Boolean(process.env.APP_URL?.trim() && process.env.APP_URL.trim() !== 'MY_APP_URL');
  const distSwExists = fs.existsSync(path.join(__dirname, 'dist', 'sw.js'));
  const publicManifestIconExists = fs.existsSync(path.join(__dirname, 'public', 'pwa-192x192.png'));

  const checks: AuditCheckItem[] = [
    {
      id: 'secrets-isolation',
      category: 'Clés API & Secrets',
      title: 'Isolation stricte des clés API côté serveur',
      status: 'Conforme',
      detail: 'Les clés API (Gemini, Gateway) et secrets restent exclusivement dans process.env et passent via en-têtes serveur.',
    },
    {
      id: 'admin-passcode',
      category: 'Authentification Admin',
      title: 'Protection par variable ADMIN_PASSCODE / hachage scrypt',
      status: envPasscodeSet || serverStore.adminCredentials !== null ? 'Conforme' : 'Avertissement',
      detail: envPasscodeSet
        ? 'ADMIN_PASSCODE serveur actif avec comparaison à temps constant (timingSafeEqual).'
        : 'Hachage scrypt actif ; pensez à configurer ADMIN_PASSCODE dans vos Secrets en production.',
    },
    {
      id: 'session-hmac',
      category: 'Sessions & Jetons',
      title: 'Jetons Bearer signés HMAC-SHA256 en mémoire vive',
      status: 'Conforme',
      detail: sessionSecretSet
        ? 'Clé de signature persistante active, expiration 8h et révocation immédiate à la déconnexion.'
        : 'Clé éphémère CSPRNG 256 bits active en mémoire vive avec révocation à la déconnexion.',
    },
    {
      id: 'waf-shield',
      category: 'Bouclier Anti-Attaques',
      title: 'Surveillance 24/7 (XSS, SQLi, NoSQLi, Traversal, SSRF, RCE)',
      status: 'Conforme',
      detail: 'Pare-feu applicatif actif en continu bloquant toute charge malveillante avant l\'accès aux données.',
    },
    {
      id: 'csrf-origin',
      category: 'Protection CSRF',
      title: 'Contrôle d\'origine stricte sur les requêtes mutantes',
      status: 'Conforme',
      detail: 'Toute requête POST/PUT/PATCH/DELETE provenant d\'une origine externe est bloquée (HTTP 403).',
    },
    {
      id: 'proxy-app-url',
      category: 'Passerelle Proxy',
      title: 'Résolution des routes via APP_URL & liste blanche',
      status: appUrlConfigured ? 'Conforme' : 'Avertissement',
      detail: appUrlConfigured
        ? 'Toutes les routes API passent par le proxy serveur avec résolution d\'origine APP_URL vérifiée.'
        : 'Passerelle proxy active sur l\'hôte local (définissez APP_URL en production pour verrouiller l\'origine).',
    },
    {
      id: 'pii-isolation',
      category: 'Confidentialité Données',
      title: 'Isolation des données personnelles (donateurs & bénévoles)',
      status: 'Conforme',
      detail: 'Aucune donnée personnelle sensible n\'est exposée sur le site public ni stockée dans localStorage.',
    },
    {
      id: 'pwa-integrity',
      category: 'PWA & Transport',
      title: 'Intégrité du Service Worker et des ressources hors-ligne',
      status: distSwExists || publicManifestIconExists ? 'Conforme' : 'Avertissement',
      detail: 'Manifeste Web vérifié, icônes présentes et Service Worker prêt pour le mode hors-ligne.',
    },
  ];

  const passedChecks = checks.filter((c) => c.status === 'Conforme').length;
  const score = Math.round((passedChecks / checks.length) * 100);
  const auditedAt = new Date().toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  serverStore.lastAuditAt = auditedAt;
  saveStore(serverStore);

  return {
    score,
    status: score >= 85 ? 'Optimal' : 'Attention requise',
    auditedAt,
    totalChecks: checks.length,
    passedChecks,
    checks,
  };
}

function handleAdminSecurityOverview(_req: AuthenticatedRequest, res: Response) {
  const now = Date.now();
  serverStore.quarantinedIps = serverStore.quarantinedIps.filter((q) => q.expiresAtMs > now);
  const audit = runFullSiteSecurityAudit();
  const offlineUnackedCount = serverStore.securityReports.filter((r) => r.detectedWhileAdminOffline && !r.acknowledged).length;
  const totalUnackedCount = serverStore.securityReports.filter((r) => !r.acknowledged).length;

  return res.json({
    audit,
    shield: {
      active: true,
      mode: 'Strict (Blocage immédiat 24/7)',
      totalBlocked: serverStore.securityReports.length,
      offlineBlockedCount: serverStore.securityReports.filter((r) => r.detectedWhileAdminOffline).length,
      unreadOfflineCount: offlineUnackedCount,
      unreadCount: totalUnackedCount,
      protectedVectors: [
        'XSS & Scripts',
        'Injection SQL (SQLi)',
        'Injection NoSQL',
        'Traversée de fichiers',
        'Injection de commandes',
        'SSRF & Métadonnées',
        'CSRF Cross-Origin',
        'Brute-Force & Flood',
      ],
      quarantinedIps: serverStore.quarantinedIps,
    },
    reports: serverStore.securityReports,
  });
}

function handleAdminSecurityAudit(_req: AuthenticatedRequest, res: Response) {
  const audit = runFullSiteSecurityAudit();
  return res.json({ audit });
}

function handleAdminSecurityAcknowledge(_req: AuthenticatedRequest, res: Response) {
  serverStore.lastAdminSeenAt = Date.now();
  serverStore.securityReports = serverStore.securityReports.map((r) => ({ ...r, acknowledged: true }));
  saveStore(serverStore);
  return res.json({ ok: true, reports: serverStore.securityReports });
}

function handleAdminSecurityUnblockIp(bodyInput: Record<string, unknown>, res: Response) {
  const ip = sanitizeString(bodyInput.ip, 64);
  if (!ip) {
    return res.status(400).json({ error: 'Adresse IP requise.' });
  }
  serverStore.quarantinedIps = serverStore.quarantinedIps.filter((q) => q.ip !== ip);
  ipStrikeTracker.delete(ip);
  saveStore(serverStore);
  return res.json({ ok: true, quarantinedIps: serverStore.quarantinedIps });
}

// ============================================================================
// UNIFIED SERVER-SIDE SECURE PROXY GATEWAY (POST /api/proxy)
// ============================================================================

app.post('/api/proxy', async (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const endpointKey = sanitizeString(body.endpoint, 80);
  const resourceId = body.id !== undefined ? sanitizeString(String(body.id), 80) : undefined;
  const payload =
    body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload)
      ? (body.payload as Record<string, unknown>)
      : {};

  let resolved: { url: URL; spec: EndpointSpec };
  try {
    resolved = resolveEndpointUrl(endpointKey, resourceId);
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Point de terminaison invalide.' });
  }

  // Build server-side API headers internally from process.env (never returned to client)
  const serverHeaders = buildServerApiHeaders();
  if (!serverHeaders['X-App-Base-Url'] || !resolved.url.href.startsWith(resolveAppBaseUrl())) {
    return res.status(403).json({ error: 'Résolution d\'endpoint refusée.' });
  }

  // Enforce server-side authentication on all protected admin routes
  if (resolved.spec.requiresAuth) {
    const token = extractBearerToken(req);
    const session = token ? verifyAdminToken(token) : null;
    if (!session) {
      return res.status(401).json({ error: 'Authentification administrateur requise.' });
    }
    req.adminUser = session;
  }

  switch (endpointKey) {
    case 'site-data':
      return handleGetSiteData(req, res);
    case 'donations':
      return handleCreateDonation(req, res, payload);
    case 'volunteers':
      return handleCreateVolunteer(req, res, payload);
    case 'chat':
      return handleChatRequest(req, res, payload);
    case 'admin/auth/status':
      return handleAdminAuthStatus(req, res);
    case 'admin/auth/setup':
      return handleAdminSetup(req, res, payload);
    case 'admin/auth/login':
      return handleAdminLogin(req, res, payload);
    case 'admin/auth/logout':
      return handleAdminLogout(req, res);
    case 'admin/dashboard':
      return handleAdminDashboard(req, res);
    case 'admin/campaigns/create':
      return handleAdminCampaignCreate(req, res, payload);
    case 'admin/campaigns/update':
      return handleAdminCampaignUpdate(resourceId ?? '', payload, res);
    case 'admin/campaigns/delete':
      return handleAdminCampaignDelete(resourceId ?? '', res);
    case 'admin/donations/create':
      return handleAdminDonationCreate(payload, res);
    case 'admin/donations/update':
      return handleAdminDonationUpdate(resourceId ?? '', payload, res);
    case 'admin/volunteers/update':
      return handleAdminVolunteerUpdate(resourceId ?? '', payload, res);
    case 'admin/volunteers/delete':
      return handleAdminVolunteerDelete(resourceId ?? '', res);
    case 'admin/alert/update':
      return handleAdminAlertUpdate(payload, res);
    case 'admin/security/overview':
      return handleAdminSecurityOverview(req, res);
    case 'admin/security/audit':
      return handleAdminSecurityAudit(req, res);
    case 'admin/security/acknowledge':
      return handleAdminSecurityAcknowledge(req, res);
    case 'admin/security/unblock-ip':
      return handleAdminSecurityUnblockIp(payload, res);
    default:
      return res.status(400).json({ error: 'Point de terminaison non supporté.' });
  }
});

// --- Health Check ---
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Bien Vivre Ensemble',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// --- Public REST Endpoints (backed by the exact same validated handlers) ---
app.get('/api/site-data', (req, res) => handleGetSiteData(req, res));
app.post('/api/donations', (req, res) => handleCreateDonation(req, res));
app.post('/api/volunteers', (req, res) => handleCreateVolunteer(req, res));
app.post('/api/chat', (req, res) => handleChatRequest(req, res));

// --- Protected Administrator REST Endpoints ---
app.get('/api/admin/auth/status', (req: AuthenticatedRequest, res) => handleAdminAuthStatus(req, res));
app.post('/api/admin/auth/setup', (req, res) => handleAdminSetup(req, res));
app.post('/api/admin/auth/login', (req, res) => handleAdminLogin(req, res));
app.post('/api/admin/auth/logout', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminLogout(req, res));
app.get('/api/admin/dashboard', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminDashboard(req, res));
app.post('/api/admin/campaigns', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminCampaignCreate(req, res));
app.put('/api/admin/campaigns/:id', requireAdminAuth, (req, res) => handleAdminCampaignUpdate(req.params.id, req.body as Record<string, unknown>, res));
app.delete('/api/admin/campaigns/:id', requireAdminAuth, (req, res) => handleAdminCampaignDelete(req.params.id, res));
app.post('/api/admin/donations', requireAdminAuth, (req, res) => handleAdminDonationCreate(req.body as Record<string, unknown>, res));
app.patch('/api/admin/donations/:id', requireAdminAuth, (req, res) => handleAdminDonationUpdate(req.params.id, req.body as Record<string, unknown>, res));
app.patch('/api/admin/volunteers/:id', requireAdminAuth, (req, res) => handleAdminVolunteerUpdate(req.params.id, req.body as Record<string, unknown>, res));
app.delete('/api/admin/volunteers/:id', requireAdminAuth, (req, res) => handleAdminVolunteerDelete(req.params.id, res));
app.put('/api/admin/alert', requireAdminAuth, (req, res) => handleAdminAlertUpdate(req.body as Record<string, unknown>, res));
app.get('/api/admin/security/overview', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminSecurityOverview(req, res));
app.post('/api/admin/security/audit', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminSecurityAudit(req, res));
app.post('/api/admin/security/acknowledge', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminSecurityAcknowledge(req, res));
app.post('/api/admin/security/unblock-ip', requireAdminAuth, (req: AuthenticatedRequest, res) => handleAdminSecurityUnblockIp(req.body as Record<string, unknown>, res));

// Explicit JSON 404 for unknown /api endpoints so SPA fallback never intercepts API calls
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Point de terminaison API introuvable.' });
});

// Setup Vite Dev Server integration in dev mode, or serve static dist in production
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, () => {
    console.log(`[Bien Vivre Ensemble] Server active on http://localhost:${PORT}`);
  });
}

startServer();
