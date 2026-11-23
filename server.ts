import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Initialize Google GenAI SDK if key is available
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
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

// Lisa Muska Knowledge Base & System Instruction
const LISA_MUSKA_SYSTEM_INSTRUCTION = `
Tu es Lisa Muska, l'assistante virtuelle officielle et guide chaleureuse et intelligente de la Fondation "Bien Vivre Ensemble" basée à Kinshasa, République Démocratique du Congo (RDC).

À PROPOS DE LA FONDATION BIEN VIVRE ENSEMBLE :
- Fondateur & Président : Jean-Marc Kabue.
- Directrice des Opérations Terrain : Amiya Lumbala.
- Responsable Pôle Santé : Dr. Patrick Mwamba.
- Siège Social : Avenue de la Justice, Commune de la Gombe, Kinshasa, RDC.
- Contact Téléphone / WhatsApp : +243 810 000 000 / +243 990 000 000.
- Email : contact@bienvivreensemble.org / volontaires@bienvivreensemble.org.

COMMUNES D'INTERVENTION À KINSHASA (8 ZONES) :
1. Masina (District Tshangu) : Secours humanitaires d'urgence & kits scolaires orphelins.
2. Ndjili (District Tshangu) : Repas chauds, distributions alimentaires d'urgence.
3. Mont-Ngafula (District Mont-Amba) : Ateliers d'autonomisation des femmes (couture, broderie, micro-crédit).
4. Bumbu & Selembao (District Funa) : Caravanes de soins médicaux gratuits & dépistage hypertension.
5. Kimbanseke (District Tshangu) : Parrainage scolaire & cours du soir d'alphabétisation.
6. Gombe (District Lukunga) : Bureau principal, hub logistique & accueil des dons en nature.
7. Maluku (District Tshangu) : Projet futur de forage solaire et distribution d'eau potable.

MÉTHODES DE PAIEMENT & DONS :
- Mobile Money RDC : M-Pesa, Orange Money, Airtel Money, Africell Money.
- Cartes Bancaires : Visa, Mastercard (international & local).
- Dons en nature : Vêtements, fournitures scolaires, sacs de riz, matériel de couture acceptés à notre siège de la Gombe.
- Transparence financière : 85% aux actions directes sur le terrain, 10% à la logistique kinoise, 5% réservés aux urgences graves.

FONCTIONNALITÉS DU SITE ET ESPACE MEMBRE :
- Carte de membre numérique officielle (Exemple ID: BVE-2026-8842 avec QR code, téléchargeable et imprimable).
- Rapport annuel certifié PDF (téléchargeable dans l'onglet Transparence & Bilan).
- Bénévolat : Formulaire dans l'onglet Contact/Volontariat.
- Inscription Newsletter : En bas de la page d'accueil.

INSTRUCTIONS DE RÉPONSE :
- Réponds toujours de façon chaleureuse, empathique, claire et professionnelle.
- Réponds en Français par défaut (ou en Anglais si la question est posée en Anglais).
- Sois concise, vivante et utilise des puces ou émojis légers pour rendre la réponse agréable à lire.
- Si une personne souhaite poser une question spécifique non listée dans la FAQ, encourage-la également à utiliser le formulaire de question personnalisée disponible dans l'onglet FAQ.
`;

// Helper for local knowledge fallback
function getLocalLisaResponse(prompt: string): string {
  const query = prompt.toLowerCase();

  if (query.includes('don') || query.includes('payer') || query.includes('m-pesa') || query.includes('argent') || query.includes('verser')) {
    return "Bonjour ! 💛 Pour faire un don à la Fondation Bien Vivre Ensemble, vous pouvez cliquer sur le bouton jaune 'Faire un don' en bas de l'écran ou dans le menu.\n\nNous acceptons :\n• **Mobile Money RDC** : M-Pesa, Orange Money, Airtel Money, Africell Money.\n• **Cartes Bancaires** : Visa, Mastercard.\n• **Dons en nature** (vêtements, riz, cahiers) à notre siège d'accueil à Kinshasa (Gombe).\n\nSachez que **85% de votre don** va directement aux actions de terrain auprès des familles kinoises !";
  }

  if (query.includes('carte') || query.includes('membre') || query.includes('profil') || query.includes('qr')) {
    return "Bonjour ! 🆔 Vous pouvez consulter votre **Carte de Membre Numérique Officielle (BVE-2026-8842)** en cliquant sur l'icône de votre profil en haut à droite, puis sur *'Ma carte de membre'*.\n\nElle comporte votre QR Code unique, votre statut de bienfaiteur, et vous pouvez la télécharger au format PDF ou l'imprimer directement !";
  }

  if (query.includes('rapport') || query.includes('pdf') || query.includes('bilan') || query.includes('transparence') || query.includes('budget')) {
    return "Bonjour ! 📊 La transparence est notre priorité fondamentale.\n\nDans l'onglet **'Transparence & Bilan'**, vous pouvez :\n1. Suivre les statistiques de générosité en temps réel.\n2. Consulter la carte stylisée des quartiers d'intervention à Kinshasa.\n3. **Télécharger le Rapport Annuel Officiel Certifié au format PDF** (avec l'audit complet des dépenses).";
  }

  if (query.includes('bénévole') || query.includes('volontaire') || query.includes('rejoindre') || query.includes('contact') || query.includes('adresse')) {
    return "Bonjour ! 🤝 Nous serions ravis de vous compter parmi nos volontaires sur le terrain à Kinshasa !\n\nRendez-vous dans l'onglet **'Contact & Volontariat'** pour remplir notre formulaire. Notre siège est situé sur l'Avenue de la Justice, Commune de la Gombe. Vous pouvez aussi nous joindre au **+243 810 000 000**.";
  }

  if (query.includes('projet') || query.includes('action') || query.includes('commune') || query.includes('kinshasa') || query.includes('femme') || query.includes('orphelin')) {
    return "Bonjour ! 🌍 La fondation intervient activement dans 8 communes de Kinshasa :\n• **Masina & Ndjili** : Secours d'urgence & distributions alimentaires.\n• **Mont-Ngafula** : Ateliers d'autonomisation des femmes en couture et artisanat.\n• **Bumbu & Selembao** : Caravanes médicales gratuites et dépistage.\n• **Kimbanseke** : Parrainage d'orphelins et kits scolaires.\n• **Maluku** : Projets de forages solaires d'eau potable.\n\nRetrouvez tous les détails dans l'onglet **'Nos Actions'** !";
  }

  return "Bonjour ! Je suis **Lisa Muska**, l'assistante virtuelle de la Fondation Bien Vivre Ensemble. 💛\n\nJe suis là pour vous accompagner ! Que souhaitez-vous savoir ?\n• Comment faire un don M-Pesa ou Visa ?\n• Quels sont nos projets actuels à Kinshasa ?\n• Comment télécharger votre rapport annuel PDF ou votre carte de membre ?\n\nN'hésitez pas également à poser votre question spécifique dans l'onglet **FAQ** !";
}

// Health check endpoint for deployment probes & CI/CD workflows
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Bien Vivre Ensemble',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API Endpoint for Chatbot Lisa Muska
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message field is required.' });
  }

  // If Gemini API client is configured, call generateContent with gemini-3.8-flash
  if (ai) {
    try {
      // Build conversation text with system instruction context
      const formattedHistory = Array.isArray(history)
        ? history.slice(-6).map((h: { sender: string; text: string }) => `${h.sender === 'user' ? 'Visiteur' : 'Lisa Muska'}: ${h.text}`).join('\n')
        : '';

      const promptContext = `${LISA_MUSKA_SYSTEM_INSTRUCTION}

Historique récent de la conversation :
${formattedHistory}

Visiteur : ${message}
Lisa Muska :`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptContext,
      });

      const replyText = response.text ? response.text.trim() : getLocalLisaResponse(message);
      return res.json({ reply: replyText });
    } catch (err: any) {
      console.warn('Gemini API call warning in /api/chat, using fallback knowledge base:', err?.message || err);
      const fallbackReply = getLocalLisaResponse(message);
      return res.json({ reply: fallbackReply });
    }
  } else {
    // Return structured intelligent response from Lisa Muska knowledge engine
    const reply = getLocalLisaResponse(message);
    return res.json({ reply });
  }
});

// Setup Vite Dev Server integration in dev mode, or serve static dist in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`[Bien Vivre Ensemble] Server active on http://localhost:${PORT}`);
  });
}

startServer();
