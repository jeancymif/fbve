// src/translations.ts
// Système complet et multilingue pour la Fondation Bien Vivre Ensemble (Kinshasa RDC)
// Supporte : Français (FR), Lingála (LN), Swahili (SW), Kikongo (KG), English (EN), Español (ES), Português (PT), 中文 (ZH)

export type SupportedLanguage = 'FR' | 'LN' | 'SW' | 'KG' | 'EN' | 'ES' | 'PT' | 'ZH';

export interface LanguageOption {
  id: SupportedLanguage;
  label: string;
  native: string;
  flag: string;
  region: string;
}

export const LANGUAGES: LanguageOption[] = [
  { id: 'FR', label: 'Français', native: 'Français', flag: '🇫🇷', region: 'Langue officielle RDC' },
  { id: 'LN', label: 'Lingála', native: 'Lingála', flag: '🇨🇩', region: 'Kinshasa & Grand Ouest' },
  { id: 'SW', label: 'Swahili', native: 'Kiswahili', flag: '🇨🇩', region: 'Est & Sud RDC' },
  { id: 'KG', label: 'Kikongo', native: 'Kikongo', flag: '🇨🇩', region: 'Kongo Central & Bandundu' },
  { id: 'EN', label: 'English', native: 'English', flag: '🇬🇧', region: 'International' },
  { id: 'ES', label: 'Español', native: 'Español', flag: '🇪🇸', region: 'Internacional' },
  { id: 'PT', label: 'Português', native: 'Português', flag: '🇵🇹', region: 'Internacional / Angola' },
  { id: 'ZH', label: 'Chinois', native: '中文', flag: '🇨🇳', region: '国际语言 (International)' }
];

export interface UICopy {
  // Navigation
  navHome: string;
  navAbout: string;
  navActions: string;
  navTransparency: string;
  navFaq: string;
  navContact: string;
  donateButton: string;
  tagline: string;
  subTagline: string;
  
  // Hero Section
  heroBadge: string;
  heroTitle1: string;
  heroTitleHighlight: string;
  heroTitle2: string;
  heroSubtitle: string;
  heroCtaDonate: string;
  heroCtaDiscover: string;
  heroCardCollected: string;
  heroCardTarget: string;
  heroCardProgress: string;

  // Key Metrics
  metricDonations: string;
  metricDonationsLabel: string;
  metricBeneficiaries: string;
  metricBeneficiariesLabel: string;
  metricVolunteers: string;
  metricVolunteersLabel: string;
  metricCommunes: string;
  metricCommunesLabel: string;

  // News Section
  newsSectionBadge: string;
  newsSectionTitle: string;
  newsSectionSubtitle: string;
  newsReadMore: string;
  newsShare: string;
  newsViews: string;
  newsClose: string;
  newsSupportAction: string;

  // Campaigns / Actions Section
  campaignsTitle: string;
  campaignsSubtitle: string;
  searchPlaceholder: string;
  filterAllCategories: string;
  filterEmergency: string;
  filterTraining: string;
  filterEducation: string;
  filterHealth: string;
  filterAllStatus: string;
  filterOngoing: string;
  filterCompleted: string;
  filterFuture: string;
  filterFavorites: string;
  campaignGoal: string;
  campaignRaised: string;
  campaignBeneficiaries: string;
  campaignDonate: string;
  campaignShare: string;
  campaignViews: string;
  noCampaignsFound: string;

  // Gallery Section
  galleryTitle: string;
  gallerySubtitle: string;
  galleryZoom: string;
  galleryClose: string;
  galleryPrev: string;
  galleryNext: string;

  // Transparency & Impact
  transparencyTitle: string;
  transparencySubtitle: string;
  transparencyReportButton: string;
  transparencyReportModalTitle: string;
  transparencyDownloadPdf: string;
  transparencyClose: string;
  liveDonationsTitle: string;
  liveDonationsBadge: string;

  // FAQ
  faqTitle: string;
  faqSubtitle: string;
  faqAskQuestionTitle: string;
  faqAskQuestionSubtitle: string;
  faqInputName: string;
  faqInputContact: string;
  faqInputQuestion: string;
  faqSubmitQuestion: string;
  faqSubmittedSuccess: string;

  // Newsletter
  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterCheckbox: string;
  newsletterButton: string;
  newsletterSuccess: string;

  // Profile & User
  profileMyProfile: string;
  profileHistory: string;
  profileCard: string;
  profileStats: string;
  profileSettings: string;
  profileLogout: string;
  profileDownloadCard: string;
  profilePrintCard: string;
  profileTotalDonated: string;
  profileProjectsSupported: string;
  profileImpactLevel: string;

  // Chatbot
  chatbotName: string;
  chatbotRole: string;
  chatbotPlaceholder: string;
  chatbotTyping: string;

  // Donation Modal
  donationModalTitle: string;
  donationModalSubtitle: string;
  donationTypeOneTime: string;
  donationTypeMonthly: string;
  donationAmountLabel: string;
  donationCustomAmount: string;
  donationMethodLabel: string;
  donationOperatorLabel: string;
  donationNameLabel: string;
  donationPhoneLabel: string;
  donationConfirm: string;
  donationSuccessTitle: string;
  donationSuccessClose: string;

  // Social Share
  shareTitle: string;
  shareCopyLink: string;
  shareCopiedToast: string;
}

export const UI_TRANSLATIONS: Record<SupportedLanguage, UICopy> = {
  FR: {
    navHome: "Accueil",
    navAbout: "À Propos",
    navActions: "Nos Actions",
    navTransparency: "Transparence & Bilan",
    navFaq: "FAQ",
    navContact: "Contact",
    donateButton: "Faire un Don",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Fondation Caritative RDC",
    heroBadge: "Solidarité Directe • Kinshasa RDC",
    heroTitle1: "Chaque geste compte pour redonner",
    heroTitleHighlight: "l'espoir et la dignité",
    heroTitle2: "aux familles de Kinshasa.",
    heroSubtitle: "Fondation caritative congolaise dédiée aux orphelins, mères en situation précaire et ménages défavorisés à travers des vivres d'urgence, la formation et la santé.",
    heroCtaDonate: "Faire un Don Maintenant",
    heroCtaDiscover: "Découvrir nos Actions",
    heroCardCollected: "Collecté",
    heroCardTarget: "Objectif",
    heroCardProgress: "de l'objectif atteint",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Dons mobilisés sur le terrain",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Bénéficiaires directs secourus",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Bénévoles engagés à Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Communes touchées progressivement",
    newsSectionBadge: "Activités Terrain",
    newsSectionTitle: "Actualités de la Fondation",
    newsSectionSubtitle: "Suivez nos interventions directes, distributions de vivres et programmes de formation à Kinshasa.",
    newsReadMore: "Lire l'article complet",
    newsShare: "Partager",
    newsViews: "vues",
    newsClose: "Fermer l'article",
    newsSupportAction: "Soutenir ces interventions",
    campaignsTitle: "Nos Campagnes & Projets Terrain",
    campaignsSubtitle: "Explorez nos programmes de secours, d'éducation, de santé et d'autonomisation à Kinshasa.",
    searchPlaceholder: "Rechercher une action, commune (ex: Masina, Ndjili)...",
    filterAllCategories: "Toutes les catégories",
    filterEmergency: "Urgence",
    filterTraining: "Formation",
    filterEducation: "Éducation",
    filterHealth: "Santé",
    filterAllStatus: "Tous les statuts",
    filterOngoing: "En cours",
    filterCompleted: "Terminé",
    filterFuture: "Futur",
    filterFavorites: "Mes Favoris ❤️",
    campaignGoal: "Objectif",
    campaignRaised: "Collecté",
    campaignBeneficiaries: "Bénéficiaires",
    campaignDonate: "Soutenir ce projet",
    campaignShare: "Partager",
    campaignViews: "vues",
    noCampaignsFound: "Aucune action ne correspond à vos critères de recherche.",
    galleryTitle: "Galerie Photos des Activités",
    gallerySubtitle: "Moments forts de nos distributions, ateliers d'apprentissage et visites sur le terrain à Kinshasa.",
    galleryZoom: "Agrandir la photo",
    galleryClose: "Fermer",
    galleryPrev: "Photo précédente",
    galleryNext: "Photo suivante",
    transparencyTitle: "Transparence Financière & Rapport d'Impact",
    transparencySubtitle: "Chaque franc et chaque dollar reçus font l'objet d'un suivi comptable certifié et d'une affectation directe.",
    transparencyReportButton: "Consulter le Rapport Annuel Certifié",
    transparencyReportModalTitle: "Rapport d'Activité Synthétique & Bilan Comptable",
    transparencyDownloadPdf: "Télécharger le Rapport Complet (PDF)",
    transparencyClose: "Fermer",
    liveDonationsTitle: "Flux des Dons Récents en Direct",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Foire Aux Questions (FAQ)",
    faqSubtitle: "Toutes les réponses sur notre fonctionnement, nos moyens de paiement et notre engagement éthique.",
    faqAskQuestionTitle: "Vous avez une question spécifique ?",
    faqAskQuestionSubtitle: "Si votre interrogation ne figure pas dans la liste ci-dessus, posez-la directement à notre équipe.",
    faqInputName: "Votre Nom complet",
    faqInputContact: "Numéro Téléphone / WhatsApp ou Email",
    faqInputQuestion: "Votre question ou demande d'information...",
    faqSubmitQuestion: "Envoyer ma question à l'équipe",
    faqSubmittedSuccess: "Merci ! Votre question a été transmise à notre secrétariat général.",
    newsletterTitle: "Restez Informé de nos Actions de Terrain",
    newsletterSubtitle: "Inscrivez-vous à notre newsletter pour recevoir nos bilans mensuels et alertes d'urgence.",
    newsletterPlaceholder: "Entrez votre adresse email...",
    newsletterCheckbox: "Je souhaite aussi recevoir des alertes résumées sur WhatsApp",
    newsletterButton: "S'inscrire à la Newsletter",
    newsletterSuccess: "🎉 Merci pour votre inscription ! Vous recevrez nos actualités.",
    profileMyProfile: "Mon Profil",
    profileHistory: "Historique des Dons",
    profileCard: "Ma Carte de Membre",
    profileStats: "Statistiques",
    profileSettings: "Réglages",
    profileLogout: "Se déconnecter",
    profileDownloadCard: "Télécharger Carte PDF",
    profilePrintCard: "Imprimer la carte",
    profileTotalDonated: "Total Contribué",
    profileProjectsSupported: "Projets Soutenus",
    profileImpactLevel: "Niveau d'Impact",
    chatbotName: "Lisa Muska",
    chatbotRole: "Assistante Virtuelle IA",
    chatbotPlaceholder: "Posez votre question à Lisa Muska...",
    chatbotTyping: "Lisa Muska rédige sa réponse...",
    donationModalTitle: "Faire un Don Sécurisé",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Don Ponctuel",
    donationTypeMonthly: "Don Mensuel ❤️",
    donationAmountLabel: "Choisissez le Montant (USD)",
    donationCustomAmount: "Autre montant sur mesure (USD)",
    donationMethodLabel: "Mode de Règlement",
    donationOperatorLabel: "Opérateur Mobile Money RDC",
    donationNameLabel: "Votre Nom & Prénom",
    donationPhoneLabel: "Téléphone Mobile Money ou WhatsApp",
    donationConfirm: "Valider le don",
    donationSuccessTitle: "Merci infiniment pour votre générosité !",
    donationSuccessClose: "Fermer",
    shareTitle: "Partager sur vos réseaux",
    shareCopyLink: "Copier le lien",
    shareCopiedToast: "🔗 Lien copié dans le presse-papier !"
  },

  LN: {
    navHome: "Liboso",
    navAbout: "Na Tina na Biso",
    navActions: "Misala na Biso",
    navTransparency: "Bopeto & Lapolo",
    navFaq: "Mituna",
    navContact: "Kokutana",
    donateButton: "Pesa Lisungi",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Fondation ya Bolingo na RDC",
    heroBadge: "Lisungi ya Solo • Kinshasa RDC",
    heroTitle1: "Likabo moke ekoki kozongisa",
    heroTitleHighlight: "elikya mpe lokumu",
    heroTitle2: "epai ya mabota ya Kinshasa.",
    heroSubtitle: "Lisanga ya bolingo ya Congo oyo ezali kosalisa bana bitike, bamama na basi babola mpe mabota bazangi biloko na nzela ya bilei, mateya mpe kolongonu ya nzoto.",
    heroCtaDonate: "Pesa Kaba Sikoyo",
    heroCtaDiscover: "Tala Misala na Biso",
    heroCardCollected: "Esangisami",
    heroCardTarget: "Mokano",
    heroCardProgress: "ya mokano ekokisami",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Maboko ma lisungi masangisi",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Bato bazwi lisungi ya solo",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Basali ya bolingo na Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Bakartie banso bakomami",
    newsSectionBadge: "Misala ya Mabele",
    newsSectionTitle: "Sango ya Sika ya Fondation",
    newsSectionSubtitle: "Landa misala na biso ya solo na Masina, Ndjili, Mont-Ngafula mpe bisika binso na Kinshasa.",
    newsReadMore: "Tanga sango mobimba",
    newsShare: "Kabola",
    newsViews: "kotala",
    newsClose: "Kanga sango",
    newsSupportAction: "Salisa mosala oyo",
    campaignsTitle: "Misala & Mikano na Biso na Mabele",
    campaignsSubtitle: "Lukaluka misala mya bilei, biteyelo, bokoli mpe bokolongono ya nzoto na Kinshasa.",
    searchPlaceholder: "Luka mosala, komine (ndakisa: Masina, Ndjili)...",
    filterAllCategories: "Bituka binso",
    filterEmergency: "Mbalakaka",
    filterTraining: "Boyekoli",
    filterEducation: "Kelasi",
    filterHealth: "Kolongonu ya nzoto",
    filterAllStatus: "Lolenge nyonso",
    filterOngoing: "Ezali kosalama",
    filterCompleted: "Esili",
    filterFuture: "Miko mizali koya",
    filterFavorites: "Bolingo na ngai ❤️",
    campaignGoal: "Mokano",
    campaignRaised: "Esangisami",
    campaignBeneficiaries: "Bato bakosalisama",
    campaignDonate: "Pesa lisungi awa",
    campaignShare: "Kabola",
    campaignViews: "kotala",
    noCampaignsFound: "Mosala moko te eponami na boluki na yo.",
    galleryTitle: "Foto ya Misala na Biso",
    gallerySubtitle: "Bilembo ya bokabolli biloko, biteyelo mpe bokutani na bango na bisika bia Kinshasa.",
    galleryZoom: "Kómisa foto monene",
    galleryClose: "Kanga",
    galleryPrev: "Foto ya liboso",
    galleryNext: "Foto elandi",
    transparencyTitle: "Bopeto ya Mbongo & Lapolo ya Misala",
    transparencySubtitle: "Dollar nyonso to franc nyonso epesami ezali kotalelama mpe kokende mbala moko epai ya babola.",
    transparencyReportButton: "Tala Lapolo ya Mobu ya Bopeto",
    transparencyReportModalTitle: "Lapolo ya Misala mpe Bopeto ya Mbongo",
    transparencyDownloadPdf: "Kitisa Lapolo Mobimba (PDF)",
    transparencyClose: "Kanga",
    liveDonationsTitle: "Lisungi ya Sika oyo Ezali Koya",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Mituna oyo Bato Batunaka Mingi",
    faqSubtitle: "Biyano binso na ndenge tosalaka, lolenge ya kofuta na M-Pesa/Orange mpe bopeto na biso.",
    faqAskQuestionTitle: "Ozali na motuna mosusu ?",
    faqAskQuestionSubtitle: "Soki motuna na yo ezali na liste te, tuna ekipi na biso mbala moko.",
    faqInputName: "Kombo na yo mobimba",
    faqInputContact: "Nimero ya WhatsApp to Email",
    faqInputQuestion: "Motuna to liloba na yo...",
    faqSubmitQuestion: "Tinda motuna na ekipi",
    faqSubmittedSuccess: "Matondi mingi ! Motuna na yo ekomi epai ya bakambi.",
    newsletterTitle: "Yoka Sango ya Misala na Biso",
    newsletterSubtitle: "Koma nkombo na yo mpo na kozwa sango ya mbangu soki likambo ya mbalakaka ebimi.",
    newsletterPlaceholder: "Koma adresi email na yo...",
    newsletterCheckbox: "Nalingi mpe kozwa sango na WhatsApp",
    newsletterButton: "Komisa nkombo",
    newsletterSuccess: "🎉 Matondi mingi ! Okomi na liste ya sango.",
    profileMyProfile: "Profil na Ngai",
    profileHistory: "Bikaba na Ngai",
    profileCard: "Karte ya Membre na Ngai",
    profileStats: "Batalisi",
    profileSettings: "Bongisa",
    profileLogout: "Bima na Espace",
    profileDownloadCard: "Kitisa Karte PDF",
    profilePrintCard: "Bimisa Karte na Papye",
    profileTotalDonated: "Mbongo Yonso Opesi",
    profileProjectsSupported: "Misala Osalisi",
    profileImpactLevel: "Eteni ya Lisungi",
    chatbotName: "Lisa Muska",
    chatbotRole: "Mosungi ya Mayele (IA)",
    chatbotPlaceholder: "Tuna Lisa Muska motuna...",
    chatbotTyping: "Lisa Muska azali kokoma eyano...",
    donationModalTitle: "Pesa Lisungi na Bokengi",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Kaba Mbala Moko",
    donationTypeMonthly: "Kaba Sanza na Sanza ❤️",
    donationAmountLabel: "Pona Motuya ya Mbongo (USD)",
    donationCustomAmount: "Motuya mosusu (USD)",
    donationMethodLabel: "Lolenge ya Kofuta",
    donationOperatorLabel: "Reso ya Mobile Money RDC",
    donationNameLabel: "Kombo na yo mobimba",
    donationPhoneLabel: "Nimero ya Mobile Money to WhatsApp",
    donationConfirm: "Ndima kopesa lisungi",
    donationSuccessTitle: "Matondi mingi mpo na motema na yo ya kaba !",
    donationSuccessClose: "Kanga",
    shareTitle: "Kabola na baninga na yo",
    shareCopyLink: "Kopya lien",
    shareCopiedToast: "🔗 Lien ekopiami malamu !"
  },

  SW: {
    navHome: "Mwanzo",
    navAbout: "Kuhusu Sisi",
    navActions: "Miradi Yetu",
    navTransparency: "Uwazi & Ripoti",
    navFaq: "Maswali",
    navContact: "Mawasiliano",
    donateButton: "Toa Mchango",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Shirika la Msaada DRC",
    heroBadge: "Msaada wa Moja kwa Moja • Kinshasa DRC",
    heroTitle1: "Kila tendo dogo lina uwezo wa kurudisha",
    heroTitleHighlight: "tumaini na heshima",
    heroTitle2: "kwa familia za Kinshasa.",
    heroSubtitle: "Shirika la hisani la Kongo linalosaidia mayatima, akina mama wasiojiweza na familia maskini kupitia chakula cha dharura, mafunzo na huduma za afya.",
    heroCtaDonate: "Toa Mchango Sasa",
    heroCtaDiscover: "Gundua Miradi Yetu",
    heroCardCollected: "Zilizokusanywa",
    heroCardTarget: "Lengo",
    heroCardProgress: "ya lengo imefikiwa",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Michango iliyotumika uwanjani",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Walengwa waliookolewa moja kwa moja",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Wafanyakazi wa kujitolea Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Manispaa zilizofikiwa",
    newsSectionBadge: "Shughuli za Uwanjani",
    newsSectionTitle: "Habari za Hivi Punde",
    newsSectionSubtitle: "Fuata shughuli zetu za dharura, kugawa chakula na mafunzo kote Kinshasa.",
    newsReadMore: "Soma makala yote",
    newsShare: "Shiriki",
    newsViews: "watazamaji",
    newsClose: "Funga makala",
    newsSupportAction: "Saidia mradi huu",
    campaignsTitle: "Miradi na Kampeni Zetu",
    campaignsSubtitle: "Chunguza miradi yetu ya dharura, elimu, afya na uwezeshaji wanawake mjini Kinshasa.",
    searchPlaceholder: "Tafuta mradi au wilaya (mfano: Masina, Ndjili)...",
    filterAllCategories: "Aina Zote",
    filterEmergency: "Dharura",
    filterTraining: "Mafunzo",
    filterEducation: "Elimu",
    filterHealth: "Afya",
    filterAllStatus: "Hali Zote",
    filterOngoing: "Inaendelea",
    filterCompleted: "Imekamilika",
    filterFuture: "Yajayo",
    filterFavorites: "Vipendwa Vyangu ❤️",
    campaignGoal: "Lengo",
    campaignRaised: "Zilizopatikana",
    campaignBeneficiaries: "Walengwa",
    campaignDonate: "Saidia mradi huu",
    campaignShare: "Shiriki",
    campaignViews: "watazamaji",
    noCampaignsFound: "Hakuna mradi unaolingana na utafutaji wako.",
    galleryTitle: "Picha za Shughuli Zetu",
    gallerySubtitle: "Matukio ya kukumbukwa ya misaada, warsha na safari za uwanjani mjini Kinshasa.",
    galleryZoom: "Kuza picha",
    galleryClose: "Funga",
    galleryPrev: "Picha iliyopita",
    galleryNext: "Picha inayofuata",
    transparencyTitle: "Uwazi wa Kifedha na Ripoti ya Matokeo",
    transparencySubtitle: "Kila dola na faranga inayopokewa inathibitishwa na ukaguzi na kupelekwa moja kwa moja kwa walengwa.",
    transparencyReportButton: "Tazama Ripoti ya Mwaka Iliyothibitishwa",
    transparencyReportModalTitle: "Ripoti Rasmi ya Fedha na Shughuli",
    transparencyDownloadPdf: "Pakua Ripoti Yote (PDF)",
    transparencyClose: "Funga",
    liveDonationsTitle: "Michango ya Hivi Punde Moja kwa Moja",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Maswali Yanayoulizwa Mara kwa Mara",
    faqSubtitle: "Majibu yote kuhusu utendaji wetu, njia za malipo za M-Pesa na uwazi wetu.",
    faqAskQuestionTitle: "Una swali maalum ?",
    faqAskQuestionSubtitle: "Ikiwa swali lako halipo kwenye orodha hapo juu, uliza timu yetu moja kwa moja.",
    faqInputName: "Jina lako kamili",
    faqInputContact: "Nambari ya WhatsApp au Barua pepe",
    faqInputQuestion: "Swali lako au ujumbe...",
    faqSubmitQuestion: "Tuma swali kwa timu",
    faqSubmittedSuccess: "Asante sana! Swali lako limepokewa na uongozi wetu.",
    newsletterTitle: "Pata Habari za Shughuli Zetu",
    newsletterSubtitle: "Jiandikishe kupata taarifa za kila mwezi na matangazo ya dharura.",
    newsletterPlaceholder: "Weka barua pepe yako...",
    newsletterCheckbox: "Ningependa pia kupokea arifa kupitia WhatsApp",
    newsletterButton: "Jiandikishe kwa Habari",
    newsletterSuccess: "🎉 Asante kwa kujiandikisha! Utapokea habari zetu.",
    profileMyProfile: "Wasifu Wangu",
    profileHistory: "Historia ya Michango",
    profileCard: "Kadi Yangu ya Mwanachama",
    profileStats: "Takwimu",
    profileSettings: "Mipangilio",
    profileLogout: "Ondoka",
    profileDownloadCard: "Pakua Kadi PDF",
    profilePrintCard: "Chapa Kadi",
    profileTotalDonated: "Jumla Uliyochangia",
    profileProjectsSupported: "Miradi Uliyosaidia",
    profileImpactLevel: "Kiwango cha Ukarimu",
    chatbotName: "Lisa Muska",
    chatbotRole: "Msaidizi wa Kidijitali (AI)",
    chatbotPlaceholder: "Uliza Lisa Muska swali...",
    chatbotTyping: "Lisa Muska anaandika jibu...",
    donationModalTitle: "Toa Mchango Salama",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Mchango wa Mara Moja",
    donationTypeMonthly: "Mchango wa Kila Mwezi ❤️",
    donationAmountLabel: "Chagua Kiasi (USD)",
    donationCustomAmount: "Kiasi kingine unachopenda (USD)",
    donationMethodLabel: "Njia ya Malipo",
    donationOperatorLabel: "Mtandao wa Simu DRC",
    donationNameLabel: "Jina lako Kamili",
    donationPhoneLabel: "Nambari ya Simu au WhatsApp",
    donationConfirm: "Thibitisha Mchango",
    donationSuccessTitle: "Asante sana kwa ukarimu wako mkuu !",
    donationSuccessClose: "Funga",
    shareTitle: "Shiriki na marafiki",
    shareCopyLink: "Nakili kiungo",
    shareCopiedToast: "🔗 Kiungo kimenakiliwa !"
  },

  KG: {
    navHome: "Ku Lwalu",
    navAbout: "Samu na Beto",
    navActions: "Bisalu na Beto",
    navTransparency: "Kieleka & Rapore",
    navFaq: "Biuvu",
    navContact: "Kutana",
    donateButton: "Pesa Lusadisu",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Kimvuka ya Zola na DRC",
    heroBadge: "Lusadisu ya Kieleka • Kinshasa DRC",
    heroTitle1: "Kikaba ya fioti lenda vutula",
    heroTitleHighlight: "kivuvu ti lukumu",
    heroTitle2: "na mabuta ya Kinshasa.",
    heroSubtitle: "Kimvuka ya zola ya Kongo yina ke sadisaka bana nzenzi, bamama yina ke na mpasi mpe mabuta ya kinsukami na nzila ya madia ya nswalu, malongi mpe mavimpi.",
    heroCtaDonate: "Pesa Lusadisu Bubu Yayi",
    heroCtaDiscover: "Tala Bisalu na Beto",
    heroCardCollected: "Me bakama",
    heroCardTarget: "Lukanu",
    heroCardProgress: "ya lukanu me lungana",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Maboko ya lusadisu na kisalu",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Bantu yina me baka lusadisu",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Bansadi ya luzolo na Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Banzanza yonso ya mbanza",
    newsSectionBadge: "Bisalu ya Ntoto",
    newsSectionTitle: "Nsangu ya Sika ya Kimvuka",
    newsSectionSubtitle: "Landa bisalu na beto na Masina, Ndjili, Mont-Ngafula mpe bisika yonso na Kinshasa.",
    newsReadMore: "Tanga nsangu ya mvimba",
    newsShare: "Kabila",
    newsViews: "kutala",
    newsClose: "Kanga nsangu",
    newsSupportAction: "Sadisa kisalu yayi",
    campaignsTitle: "Bisalu ti Balukanu na Beto",
    campaignsSubtitle: "Tala bisalu ya madia, banzo-nkanda mpe mavimpi na mbanza Kinshasa.",
    searchPlaceholder: "Sosa kisalu, komine (kifuani: Masina, Ndjili)...",
    filterAllCategories: "Bantindu yonso",
    filterEmergency: "Kisalu ya Nswalu",
    filterTraining: "Longuka",
    filterEducation: "Nzo-Nkanda",
    filterHealth: "Mavimpi",
    filterAllStatus: "Mambu yonso",
    filterOngoing: "Ke na kusalama",
    filterCompleted: "Me mana",
    filterFuture: "Bilumbu ke kwisa",
    filterFavorites: "Zola na mono ❤️",
    campaignGoal: "Lukanu",
    campaignRaised: "Me bakama",
    campaignBeneficiaries: "Bantu ke baka",
    campaignDonate: "Sadisa kisalu yayi",
    campaignShare: "Kabila",
    campaignViews: "kutala",
    noCampaignsFound: "Ata kisalu mosi ve me monana na nsosa na nge.",
    galleryTitle: "Bafoto ya Bisalu na Beto",
    gallerySubtitle: "Bantangu ya mbote ya kukaba madia, bisalu mpe kutala bantu na Kinshasa.",
    galleryZoom: "Kumisa foto nene",
    galleryClose: "Kanga",
    galleryPrev: "Foto ya ntete",
    galleryNext: "Foto yina ke landa",
    transparencyTitle: "Kieleka ya Mbongo ti Rapore ya Kisalu",
    transparencySubtitle: "Dollar to franc yonso ya beto ke baka ke na kieleka mpe ke kwendaka mbala mosi na babola.",
    transparencyReportButton: "Tala Rapore ya Mvula",
    transparencyReportModalTitle: "Rapore ya Kieleka ya Mbongo ti Bisalu",
    transparencyDownloadPdf: "Benda Rapore Yonso (PDF)",
    transparencyClose: "Kanga",
    liveDonationsTitle: "Makaba ya Sika yina Me Kota",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Biuvu yina Bantu Ke Yulaka Mingi",
    faqSubtitle: "Bimvutu yonso na mutindu beto ke salaka, banzila ya M-Pesa ti kieleka na beto.",
    faqAskQuestionTitle: "Nge ke na kyuwu ya nkaka ?",
    faqAskQuestionSubtitle: "Kana kyuwu na nge kele ve awa, yula kibeni bansadi na beto.",
    faqInputName: "Nkumbu na nge ya mvimba",
    faqInputContact: "Nimero ya WhatsApp to Email",
    faqInputQuestion: "Kyuwu to nsangu na nge...",
    faqSubmitQuestion: "Tinda kyuwu na ekipi",
    faqSubmittedSuccess: "Mersi mingi ! Kyuwu na nge me kuma na bampangi.",
    newsletterTitle: "Baka Nsangu ya Bisalu na Beto",
    newsletterSubtitle: "Sonika nkumbu na nge samu na kubaka nsangu ya nswalu kana mpasi me bwa.",
    newsletterPlaceholder: "Kota adresi email na nge...",
    newsletterCheckbox: "Mono ke zola mpe kubaka nsangu na WhatsApp",
    newsletterButton: "Sonika Nkumbu",
    newsletterSuccess: "🎉 Mersi mingi ! Nge me kota na liste ya nsangu.",
    profileMyProfile: "Profil na Mono",
    profileHistory: "Makaba na Mono",
    profileCard: "Karte ya Membre na Mono",
    profileStats: "Batalisi",
    profileSettings: "Bongisa",
    profileLogout: "Bima",
    profileDownloadCard: "Benda Karte PDF",
    profilePrintCard: "Bimisa Karte na Papye",
    profileTotalDonated: "Mbongo Yonso Opesaka",
    profileProjectsSupported: "Bisalu O me Sadisa",
    profileImpactLevel: "Kiteso ya Zola",
    chatbotName: "Lisa Muska",
    chatbotRole: "Nsadisi ya Mayele (IA)",
    chatbotPlaceholder: "Yula Lisa Muska kyuwu...",
    chatbotTyping: "Lisa Muska ke sonika mvutu...",
    donationModalTitle: "Pesa Lusadisu na Lutaninu",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Kaba Mbala Mosi",
    donationTypeMonthly: "Kaba Ngonda na Ngonda ❤️",
    donationAmountLabel: "Sola Nsangu ya Mbongo (USD)",
    donationCustomAmount: "Ntalu ya nkaka (USD)",
    donationMethodLabel: "Nzila ya Kufuta",
    donationOperatorLabel: "Reso ya Mobile Money DRC",
    donationNameLabel: "Nkumbu na nge ya mvimba",
    donationPhoneLabel: "Nimero ya Mobile Money to WhatsApp",
    donationConfirm: "Ndimisa Kaba",
    donationSuccessTitle: "Mersi mingi samu na zola mpe ntima na nge ya mbote !",
    donationSuccessClose: "Kanga",
    shareTitle: "Kabila ti banduku",
    shareCopyLink: "Kopya lien",
    shareCopiedToast: "🔗 Lien me kopyama !"
  },

  EN: {
    navHome: "Home",
    navAbout: "About Us",
    navActions: "Our Actions",
    navTransparency: "Transparency & Impact",
    navFaq: "FAQ",
    navContact: "Contact",
    donateButton: "Donate Now",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Charitable Foundation DRC",
    heroBadge: "Direct Solidarity • Kinshasa DRC",
    heroTitle1: "Every small act has the power to bring back",
    heroTitleHighlight: "hope and dignity",
    heroTitle2: "to vulnerable families in Kinshasa.",
    heroSubtitle: "A Congolese charitable organization dedicated to orphans, single mothers and impoverished families through emergency food relief, vocational training and community healthcare.",
    heroCtaDonate: "Donate Right Now",
    heroCtaDiscover: "Discover our Actions",
    heroCardCollected: "Raised",
    heroCardTarget: "Target",
    heroCardProgress: "of goal reached",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Funds deployed on the ground",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Direct beneficiaries assisted",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Passionate volunteers in Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Districts progressively reached",
    newsSectionBadge: "Field Operations",
    newsSectionTitle: "Foundation News & Stories",
    newsSectionSubtitle: "Follow our direct interventions, food distributions and empowerment initiatives across Kinshasa.",
    newsReadMore: "Read full article",
    newsShare: "Share",
    newsViews: "views",
    newsClose: "Close article",
    newsSupportAction: "Support these operations",
    campaignsTitle: "Our Campaigns & Field Projects",
    campaignsSubtitle: "Explore our active relief, schooling, healthcare, and women empowerment programs in Kinshasa.",
    searchPlaceholder: "Search campaign, district (e.g. Masina, Ndjili)...",
    filterAllCategories: "All Categories",
    filterEmergency: "Emergency",
    filterTraining: "Training",
    filterEducation: "Education",
    filterHealth: "Health",
    filterAllStatus: "All Statuses",
    filterOngoing: "Ongoing",
    filterCompleted: "Completed",
    filterFuture: "Future",
    filterFavorites: "My Favorites ❤️",
    campaignGoal: "Target",
    campaignRaised: "Raised",
    campaignBeneficiaries: "Beneficiaries",
    campaignDonate: "Support this project",
    campaignShare: "Share",
    campaignViews: "views",
    noCampaignsFound: "No campaigns match your search criteria.",
    galleryTitle: "Field Photo Gallery",
    gallerySubtitle: "Inspiring moments from our emergency relief drives, workshops and community visits across Kinshasa.",
    galleryZoom: "Zoom photo",
    galleryClose: "Close",
    galleryPrev: "Previous photo",
    galleryNext: "Next photo",
    transparencyTitle: "Financial Transparency & Impact Report",
    transparencySubtitle: "Every single dollar and Congolese Franc received undergoes strict certified audits and goes directly to the field.",
    transparencyReportButton: "View Certified Annual Report",
    transparencyReportModalTitle: "Annual Executive Activity & Audited Financial Statement",
    transparencyDownloadPdf: "Download Complete PDF Report",
    transparencyClose: "Close",
    liveDonationsTitle: "Recent Live Generosity Feed",
    liveDonationsBadge: "LIVE DRC",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Clear answers regarding our operations, local Mobile Money payments and our ethical stewardship.",
    faqAskQuestionTitle: "Do you have a specific question?",
    faqAskQuestionSubtitle: "If your question is not listed above, ask our team directly.",
    faqInputName: "Your Full Name",
    faqInputContact: "Phone / WhatsApp or Email",
    faqInputQuestion: "Your question or request...",
    faqSubmitQuestion: "Send question to team",
    faqSubmittedSuccess: "Thank you! Your question has been forwarded to our leadership team.",
    newsletterTitle: "Stay Informed of our Field Work",
    newsletterSubtitle: "Subscribe to our newsletter to receive monthly impact reports and emergency alerts.",
    newsletterPlaceholder: "Enter your email address...",
    newsletterCheckbox: "I also wish to receive summary alerts on WhatsApp",
    newsletterButton: "Subscribe to Newsletter",
    newsletterSuccess: "🎉 Thank you for subscribing! You will receive our updates.",
    profileMyProfile: "My Profile",
    profileHistory: "Donation History",
    profileCard: "Member Card",
    profileStats: "Statistics",
    profileSettings: "Settings",
    profileLogout: "Log out",
    profileDownloadCard: "Download Member Card PDF",
    profilePrintCard: "Print Card",
    profileTotalDonated: "Total Contributed",
    profileProjectsSupported: "Projects Supported",
    profileImpactLevel: "Impact Level",
    chatbotName: "Lisa Muska",
    chatbotRole: "Virtual AI Assistant",
    chatbotPlaceholder: "Ask Lisa Muska any question...",
    chatbotTyping: "Lisa Muska is typing her response...",
    donationModalTitle: "Make a Secure Donation",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "One-Time Donation",
    donationTypeMonthly: "Monthly Donation ❤️",
    donationAmountLabel: "Select Amount (USD)",
    donationCustomAmount: "Custom Amount (USD)",
    donationMethodLabel: "Payment Method",
    donationOperatorLabel: "DRC Mobile Money Carrier",
    donationNameLabel: "Full Name",
    donationPhoneLabel: "Phone Number or WhatsApp",
    donationConfirm: "Confirm Donation",
    donationSuccessTitle: "Thank you so much for your generosity!",
    donationSuccessClose: "Close",
    shareTitle: "Share on Social Media",
    shareCopyLink: "Copy Link",
    shareCopiedToast: "🔗 Link copied to clipboard!"
  },

  ES: {
    navHome: "Inicio",
    navAbout: "Sobre Nosotros",
    navActions: "Nuestras Acciones",
    navTransparency: "Transparencia & Impacto",
    navFaq: "Preguntas Frecuentes",
    navContact: "Contacto",
    donateButton: "Donar Ahora",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Fundación Benéfica RDC",
    heroBadge: "Solidaridad Directa • Kinshasa RDC",
    heroTitle1: "Cada pequeño gesto tiene el poder de devolver",
    heroTitleHighlight: "la esperanza y la dignidad",
    heroTitle2: "a las familias más vulnerables de Kinshasa.",
    heroSubtitle: "Fundación congoleña dedicada a huérfanos, madres solteras y familias desfavorecidas mediante ayuda alimentaria urgente, formación laboral y salud comunitaria.",
    heroCtaDonate: "Hacer una Donación Ahora",
    heroCtaDiscover: "Descubrir Nuestras Acciones",
    heroCardCollected: "Recaudado",
    heroCardTarget: "Objetivo",
    heroCardProgress: "del objetivo alcanzado",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Fondos movilizados en el terreno",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Beneficiarios directos rescatados",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Voluntarios dedicados en Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Distritos atendidos progresivamente",
    newsSectionBadge: "Actividades de Terreno",
    newsSectionTitle: "Noticias de la Fundación",
    newsSectionSubtitle: "Siga nuestras intervenciones directas, distribución de alimentos y talleres de formación en Kinshasa.",
    newsReadMore: "Leer el artículo completo",
    newsShare: "Compartir",
    newsViews: "vistas",
    newsClose: "Cerrar artículo",
    newsSupportAction: "Apoyar estas intervenciones",
    campaignsTitle: "Nuestras Campañas y Proyectos",
    campaignsSubtitle: "Explore nuestros programas de socorro, educación, salud y empoderamiento en Kinshasa.",
    searchPlaceholder: "Buscar una acción, distrito (ej: Masina, Ndjili)...",
    filterAllCategories: "Todas las Categorías",
    filterEmergency: "Urgencia",
    filterTraining: "Formación",
    filterEducation: "Educación",
    filterHealth: "Salud",
    filterAllStatus: "Todos los Estados",
    filterOngoing: "En curso",
    filterCompleted: "Terminado",
    filterFuture: "Futuro",
    filterFavorites: "Mis Favoritos ❤️",
    campaignGoal: "Objetivo",
    campaignRaised: "Recaudado",
    campaignBeneficiaries: "Beneficiarios",
    campaignDonate: "Apoyar este proyecto",
    campaignShare: "Compartir",
    campaignViews: "vistas",
    noCampaignsFound: "No se encontraron campañas con sus criterios de búsqueda.",
    galleryTitle: "Galería de Fotos de Actividades",
    gallerySubtitle: "Momentos destacados de nuestras distribuciones de ayuda y visitas comunitarias en Kinshasa.",
    galleryZoom: "Ampliar foto",
    galleryClose: "Cerrar",
    galleryPrev: "Foto anterior",
    galleryNext: "Foto siguiente",
    transparencyTitle: "Transparencia Financiera e Impacto",
    transparencySubtitle: "Cada dólar y franco recibido cuenta con auditorías certificadas y se destina directamente al terreno.",
    transparencyReportButton: "Ver Informe Anual Certificado",
    transparencyReportModalTitle: "Informe Anual de Actividades y Balance Contable",
    transparencyDownloadPdf: "Descargar Informe Completo (PDF)",
    transparencyClose: "Cerrar",
    liveDonationsTitle: "Flujo de Donaciones en Vivo",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Preguntas Frecuentes (FAQ)",
    faqSubtitle: "Respuestas claras sobre nuestro funcionamiento, pagos locales por Mobile Money y nuestro compromiso ético.",
    faqAskQuestionTitle: "¿Tiene una pregunta específica?",
    faqAskQuestionSubtitle: "Si su duda no está en la lista anterior, pregunte directamente a nuestro equipo.",
    faqInputName: "Su Nombre completo",
    faqInputContact: "Teléfono / WhatsApp o Correo",
    faqInputQuestion: "Su pregunta o mensaje...",
    faqSubmitQuestion: "Enviar pregunta al equipo",
    faqSubmittedSuccess: "¡Gracias! Su pregunta ha sido enviada a nuestro equipo de coordinación.",
    newsletterTitle: "Manténgase Informado de Nuestro Trabajo",
    newsletterSubtitle: "Suscríbase a nuestro boletín para recibir informes mensuales y alertas de emergencia.",
    newsletterPlaceholder: "Ingrese su correo electrónico...",
    newsletterCheckbox: "Deseo también recibir alertas breves por WhatsApp",
    newsletterButton: "Suscribirse al Boletín",
    newsletterSuccess: "🎉 ¡Gracias por suscribirse! Recibirá nuestras noticias.",
    profileMyProfile: "Mi Perfil",
    profileHistory: "Historial de Donaciones",
    profileCard: "Mi Tarjeta de Miembro",
    profileStats: "Estadísticas",
    profileSettings: "Ajustes",
    profileLogout: "Cerrar sesión",
    profileDownloadCard: "Descargar Tarjeta PDF",
    profilePrintCard: "Imprimir Tarjeta",
    profileTotalDonated: "Total Contribuido",
    profileProjectsSupported: "Proyectos Apoyados",
    profileImpactLevel: "Nivel de Impacto",
    chatbotName: "Lisa Muska",
    chatbotRole: "Asistente Virtual IA",
    chatbotPlaceholder: "Haga una pregunta a Lisa Muska...",
    chatbotTyping: "Lisa Muska está escribiendo...",
    donationModalTitle: "Hacer una Donación Segura",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Donación Puntual",
    donationTypeMonthly: "Donación Mensual ❤️",
    donationAmountLabel: "Seleccione el Monto (USD)",
    donationCustomAmount: "Monto personalizado (USD)",
    donationMethodLabel: "Método de Pago",
    donationOperatorLabel: "Operador Mobile Money RDC",
    donationNameLabel: "Su Nombre y Apellido",
    donationPhoneLabel: "Teléfono Mobile Money o WhatsApp",
    donationConfirm: "Confirmar Donación",
    donationSuccessTitle: "¡Muchísimas gracias por su gran generosidad!",
    donationSuccessClose: "Cerrar",
    shareTitle: "Compartir en Redes Sociales",
    shareCopyLink: "Copiar enlace",
    shareCopiedToast: "🔗 ¡Enlace copiado al portapapeles!"
  },

  PT: {
    navHome: "Início",
    navAbout: "Sobre Nós",
    navActions: "Nossas Ações",
    navTransparency: "Transparência & Impacto",
    navFaq: "Perguntas Frequentes",
    navContact: "Contacto",
    donateButton: "Fazer uma Doação",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "Fundação Beneficente RDC",
    heroBadge: "Solidariedade Direta • Kinshasa RDC",
    heroTitle1: "Cada pequeno gesto tem o poder de devolver",
    heroTitleHighlight: "a esperança e a dignidade",
    heroTitle2: "às famílias vulneráveis de Kinshasa.",
    heroSubtitle: "Fundação caritativa congolesa dedicada a apoiar órfãos, mães em situação precária e famílias carenciadas através de ajuda alimentar de emergência, formação profissional e saúde.",
    heroCtaDonate: "Fazer Doação Agora",
    heroCtaDiscover: "Descobrir Nossas Ações",
    heroCardCollected: "Arrecadado",
    heroCardTarget: "Meta",
    heroCardProgress: "da meta alcançada",
    metricDonations: "$142,500+",
    metricDonationsLabel: "Fundos mobilizados no terreno",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "Beneficiários diretos socorridos",
    metricVolunteers: "120+",
    metricVolunteersLabel: "Voluntários dedicados em Kinshasa",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "Distritos atendidos progressivamente",
    newsSectionBadge: "Atividades no Terreno",
    newsSectionTitle: "Notícias da Fundação",
    newsSectionSubtitle: "Acompanhe as nossas intervenções diretas, distribuição de alimentos e capacitação em Kinshasa.",
    newsReadMore: "Ler artigo completo",
    newsShare: "Partilhar",
    newsViews: "visualizações",
    newsClose: "Fechar artigo",
    newsSupportAction: "Apoiar estas ações",
    campaignsTitle: "Nossas Campanhas e Projetos",
    campaignsSubtitle: "Explore os nossos programas de emergência, educação, saúde e autonomia feminina em Kinshasa.",
    searchPlaceholder: "Pesquisar campanha, distrito (ex: Masina, Ndjili)...",
    filterAllCategories: "Todas as Categorias",
    filterEmergency: "Emergência",
    filterTraining: "Formação",
    filterEducation: "Educação",
    filterHealth: "Saúde",
    filterAllStatus: "Todos os Estados",
    filterOngoing: "Em curso",
    filterCompleted: "Concluído",
    filterFuture: "Futuro",
    filterFavorites: "Meus Favoritos ❤️",
    campaignGoal: "Meta",
    campaignRaised: "Arrecadado",
    campaignBeneficiaries: "Beneficiários",
    campaignDonate: "Apoiar este projeto",
    campaignShare: "Partilhar",
    campaignViews: "visualizações",
    noCampaignsFound: "Nenhuma campanha corresponde à sua pesquisa.",
    galleryTitle: "Galeria de Fotos das Atividades",
    gallerySubtitle: "Momentos inspiradores das nossas distribuições de ajuda e visitas comunitárias em Kinshasa.",
    galleryZoom: "Ampliar foto",
    galleryClose: "Fechar",
    galleryPrev: "Foto anterior",
    galleryNext: "Foto seguinte",
    transparencyTitle: "Transparência Financeira e Impacto",
    transparencySubtitle: "Cada dólar e franco recebido passa por auditorias certificadas e é canalizado diretamente para o terreno.",
    transparencyReportButton: "Ver Relatório Anual Certificado",
    transparencyReportModalTitle: "Relatório de Atividades e Demonstração Contabilística",
    transparencyDownloadPdf: "Baixar Relatório Completo (PDF)",
    transparencyClose: "Fechar",
    liveDonationsTitle: "Fluxo de Doações em Tempo Real",
    liveDonationsBadge: "LIVE RDC",
    faqTitle: "Perguntas Frequentes (FAQ)",
    faqSubtitle: "Respostas claras sobre o nosso funcionamento, pagamentos por Mobile Money e compromisso ético.",
    faqAskQuestionTitle: "Tem alguma pergunta específica?",
    faqAskQuestionSubtitle: "Caso a sua dúvida não esteja na lista acima, envie-a diretamente à nossa equipa.",
    faqInputName: "Seu Nome completo",
    faqInputContact: "Telefone / WhatsApp ou Email",
    faqInputQuestion: "Sua pergunta ou mensagem...",
    faqSubmitQuestion: "Enviar pergunta à equipa",
    faqSubmittedSuccess: "Obrigado! A sua pergunta foi enviada à nossa equipa.",
    newsletterTitle: "Mantenha-se Informado sobre as Nossas Ações",
    newsletterSubtitle: "Subscreva a nossa newsletter para receber relatórios mensais e alertas de emergência.",
    newsletterPlaceholder: "Introduza o seu email...",
    newsletterCheckbox: "Desejo também receber alertas pelo WhatsApp",
    newsletterButton: "Subscrever Newsletter",
    newsletterSuccess: "🎉 Obrigado por subscrever! Receberá as nossas novidades.",
    profileMyProfile: "Meu Perfil",
    profileHistory: "Histórico de Doações",
    profileCard: "Meu Cartão de Membro",
    profileStats: "Estatísticas",
    profileSettings: "Definições",
    profileLogout: "Terminar Sessão",
    profileDownloadCard: "Baixar Cartão PDF",
    profilePrintCard: "Imprimir Cartão",
    profileTotalDonated: "Total Contribuído",
    profileProjectsSupported: "Projetos Apoiados",
    profileImpactLevel: "Nível de Impacto",
    chatbotName: "Lisa Muska",
    chatbotRole: "Assistente Virtual IA",
    chatbotPlaceholder: "Pergunte algo à Lisa Muska...",
    chatbotTyping: "Lisa Muska está a escrever...",
    donationModalTitle: "Fazer uma Doação Segura",
    donationModalSubtitle: "Fondation Bien Vivre Ensemble - Kinshasa",
    donationTypeOneTime: "Doação Pontual",
    donationTypeMonthly: "Doação Mensal ❤️",
    donationAmountLabel: "Escolha o Valor (USD)",
    donationCustomAmount: "Outro valor à medida (USD)",
    donationMethodLabel: "Forma de Pagamento",
    donationOperatorLabel: "Operadora Mobile Money RDC",
    donationNameLabel: "Seu Nome e Apelido",
    donationPhoneLabel: "Telefone Mobile Money ou WhatsApp",
    donationConfirm: "Confirmar Doação",
    donationSuccessTitle: "Muito obrigado pela sua enorme generosidade!",
    donationSuccessClose: "Fechar",
    shareTitle: "Partilhar nas Redes Sociais",
    shareCopyLink: "Copiar hiperligação",
    shareCopiedToast: "🔗 Hiperligação copiada com sucesso!"
  },

  ZH: {
    navHome: "首页",
    navAbout: "关于我们",
    navActions: "我们的行动",
    navTransparency: "透明与成效",
    navFaq: "常见问题",
    navContact: "联系我们",
    donateButton: "立即捐款",
    tagline: "BIEN VIVRE ENSEMBLE",
    subTagline: "刚果民主共和国慈善基金会",
    heroBadge: "一线直接援助 • 金沙萨 (DRC)",
    heroTitle1: "每一个微小的善举，都能为金沙萨家庭",
    heroTitleHighlight: "重燃希望与尊严",
    heroTitle2: "带来真正的改变。",
    heroSubtitle: "刚果爱心慈善基金会，致力于通过紧急食品援助、技能培训和社区医疗服务，帮助孤儿、贫困母亲和弱势家庭摆脱困境。",
    heroCtaDonate: "立即献爱心捐款",
    heroCtaDiscover: "了解更多行动",
    heroCardCollected: "已筹集",
    heroCardTarget: "目标金额",
    heroCardProgress: "达成目标进度",
    metricDonations: "$142,500+",
    metricDonationsLabel: "已在一线落地执行的资金",
    metricBeneficiaries: "3,850+",
    metricBeneficiariesLabel: "直接受助金沙萨居民",
    metricVolunteers: "120+",
    metricVolunteersLabel: "金沙萨一线热心志愿者",
    metricCommunes: "24 / 24",
    metricCommunesLabel: "逐步覆盖金沙萨所有区县",
    newsSectionBadge: "一线实况活动",
    newsSectionTitle: "基金会最新动态",
    newsSectionSubtitle: "了解我们在金沙萨马西纳、恩吉利等地的救灾、物资分发和技能培训最新进展。",
    newsReadMore: "阅读全文",
    newsShare: "分享",
    newsViews: "次浏览",
    newsClose: "关闭文章",
    newsSupportAction: "支持该行动",
    campaignsTitle: "我们的公益行动与一线项目",
    campaignsSubtitle: "探索我们为金沙萨贫困群体开展的食品救灾、孤儿助学、医疗巡诊及妇女赋权项目。",
    searchPlaceholder: "搜索项目名称、区县（如：Masina, Ndjili）...",
    filterAllCategories: "所有分类",
    filterEmergency: "紧急救灾",
    filterTraining: "技能培训",
    filterEducation: "教育助学",
    filterHealth: "医疗健康",
    filterAllStatus: "所有状态",
    filterOngoing: "进行中",
    filterCompleted: "已完成",
    filterFuture: "筹备中",
    filterFavorites: "我的收藏 ❤️",
    campaignGoal: "筹集目标",
    campaignRaised: "已筹集",
    campaignBeneficiaries: "受益群体",
    campaignDonate: "支持该项目",
    campaignShare: "分享项目",
    campaignViews: "次浏览",
    noCampaignsFound: "未找到符合您搜索条件的项目。",
    galleryTitle: "一线活动相册",
    gallerySubtitle: "记录物资分发、缝纫手工艺培训及社区探访中的温馨与感动瞬间。",
    galleryZoom: "放大查看照片",
    galleryClose: "关闭",
    galleryPrev: "上一张",
    galleryNext: "下一张",
    transparencyTitle: "财务透明与年度成效报告",
    transparencySubtitle: "每一笔收到的美元和刚果法郎都经过严格合规审计，并直接用于一线弱势群体。",
    transparencyReportButton: "查阅经审计的完整年度报告",
    transparencyReportModalTitle: "年度工作成效与财务审计摘要",
    transparencyDownloadPdf: "下载完整PDF报告",
    transparencyClose: "关闭",
    liveDonationsTitle: "实时善款动态流",
    liveDonationsBadge: "LIVE 刚果金",
    faqTitle: "常见问题解答 (FAQ)",
    faqSubtitle: "为您解答善款用途、刚果移动支付（M-Pesa / Orange）及合规监督机制。",
    faqAskQuestionTitle: "您有特别疑问想要咨询吗？",
    faqAskQuestionSubtitle: "如果以上问题未能解答您的疑问，欢迎直接向我们的团队留言。",
    faqInputName: "您的姓名",
    faqInputContact: "电话 / WhatsApp 或 电子邮箱",
    faqInputQuestion: "请填写您的问题或建议...",
    faqSubmitQuestion: "提交问题给基金会",
    faqSubmittedSuccess: "非常感谢！您的问题已成功提交给基金会团队。",
    newsletterTitle: "订阅基金会动态与紧急行动通知",
    newsletterSubtitle: "订阅邮件简报，第一时间接收紧急救灾动员与每月成果公报。",
    newsletterPlaceholder: "请输入您的电子邮箱...",
    newsletterCheckbox: "我同时也希望通过 WhatsApp 接收重要提醒",
    newsletterButton: "立即订阅动态",
    newsletterSuccess: "🎉 感谢订阅！您将收到我们的最新动态与报告。",
    profileMyProfile: "个人资料",
    profileHistory: "捐赠历史记录",
    profileCard: "我的会员卡",
    profileStats: "个人贡献统计",
    profileSettings: "偏好设置",
    profileLogout: "安全退出",
    profileDownloadCard: "下载会员卡 (PDF)",
    profilePrintCard: "打印会员卡",
    profileTotalDonated: "累计捐赠总额",
    profileProjectsSupported: "支持公益项目数",
    profileImpactLevel: "爱心荣誉级别",
    chatbotName: "Lisa Muska",
    chatbotRole: "基金会智能AI助手",
    chatbotPlaceholder: "向智能助手 Lisa Muska 提问...",
    chatbotTyping: "Lisa Muska 正在组织回复...",
    donationModalTitle: "安全爱心捐款",
    donationModalSubtitle: "Bien Vivre Ensemble 慈善基金会 - 金沙萨",
    donationTypeOneTime: "单次捐款",
    donationTypeMonthly: "按月爱心捐赠 ❤️",
    donationAmountLabel: "选择捐款金额 (USD)",
    donationCustomAmount: "自定义金额 (USD)",
    donationMethodLabel: "付款方式",
    donationOperatorLabel: "刚果移动货币运营商",
    donationNameLabel: "您的姓名",
    donationPhoneLabel: "手机号或 WhatsApp",
    donationConfirm: "确认并完成捐款",
    donationSuccessTitle: "衷心感谢您的慷慨解囊与爱心支持！",
    donationSuccessClose: "关闭",
    shareTitle: "分享到社交平台",
    shareCopyLink: "复制分享链接",
    shareCopiedToast: "🔗 链接已复制到剪贴板！"
  }
};

// ==========================================
// TRANSLATED DATA FOR ALL CARDS IN ALL PAGES
// ==========================================

export interface TranslatedCampaign {
  id: number;
  title: string;
  category: string;
  status: string;
  beneficiaries: string;
  location: string;
  desc: string;
  badge: string;
}

export const TRANSLATED_CAMPAIGNS: Record<SupportedLanguage, TranslatedCampaign[]> = {
  FR: [
    {
      id: 1,
      title: "Opération Sourire & Dignité",
      category: "Urgence",
      status: "En cours",
      beneficiaries: "350+ familles",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Distribution de kits d'urgence alimentaires (farine, huile, haricots) et kits d'hygiène pour les ménages vulnérables subissant la précarité extrême.",
      badge: "Urgence"
    },
    {
      id: 2,
      title: "Autonomisation des Femmes & Jeunes",
      category: "Formation",
      status: "En cours",
      beneficiaries: "120 jeunes femmes",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Ateliers d'apprentissage des métiers d'artisanat, couture, gestion micro-business et alphabétisation pour favoriser l'indépendance financière.",
      badge: "En cours"
    },
    {
      id: 3,
      title: "Kits Scolaires pour Orphelins",
      category: "Éducation",
      status: "Terminé",
      beneficiaries: "500 orphelins",
      location: "Kinshasa - Kimbanseke",
      desc: "Fourniture de cahiers, sacs à dos, manuels scolaires et prise en charge des frais de scolarité pour l'année académique.",
      badge: "Réussi 100%"
    },
    {
      id: 4,
      title: "Caravane Santé & Soins Gratuits",
      category: "Santé",
      status: "En cours",
      beneficiaries: "800+ patients",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Consultations médicales mobiles, dépistages gratuits et distribution de médicaments essentiels pour les familles démunies.",
      badge: "Action Santé"
    },
    {
      id: 5,
      title: "Construction de Puits d'Eau Potable",
      category: "Urgence",
      status: "Futur",
      beneficiaries: "1,200 habitants",
      location: "Kinshasa - Maluku",
      desc: "Construction d'un forage solaire et réseau de distribution d'eau potable salubre pour éradiquer les maladies hydriques.",
      badge: "Projet Lancement"
    },
    {
      id: 6,
      title: "Coopérative Maraîchère Solidaire",
      category: "Formation",
      status: "Futur",
      beneficiaries: "80 agriculteurs",
      location: "Kinshasa - Nsele",
      desc: "Accompagnement des maraîchers locaux avec semences améliorées, systèmes d'irrigation et formation en agro-écologie.",
      badge: "Souveraineté Alimentaire"
    }
  ],

  LN: [
    {
      id: 1,
      title: "Mosala ya Mungwa & Lokumu",
      category: "Mbalakaka",
      status: "Ezali kosalama",
      beneficiaries: "Mabota 350+",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Kokabola bilei ya mbalakaka (fufu, mafuta, madesu) mpe biloko ya bopeto epai ya mabota oyo bazali na mpasi makasi.",
      badge: "Mbalakaka"
    },
    {
      id: 2,
      title: "Bokonzi ya Basi & Bilenge na Mosala",
      category: "Boyekoli",
      status: "Ezali kosalama",
      beneficiaries: "Basi bilenge 120",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Biteyelo ya kotonga bilamba, kobongisa mbongo ya moke mpe kotanga mpo basi bakoma na makoki ya kofuta bango moko.",
      badge: "Ezali kosalama"
    },
    {
      id: 3,
      title: "Bisaleli ya Kelasi mpo na Bana Bitike",
      category: "Kelasi",
      status: "Esili",
      beneficiaries: "Bana bitike 500",
      location: "Kinshasa - Kimbanseke",
      desc: "Kopesa ba kaye, basaki, babuku mpe kofuta minerval mpo bana bakoba kelasi na esengo.",
      badge: "Elongi 100%"
    },
    {
      id: 4,
      title: "Bonganga ya Ofele mpe Lisungi ya Nzoto",
      category: "Kolongonu ya nzoto",
      status: "Ezali kosalama",
      beneficiaries: "Babeli 800+",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Monganga oyo azali kokende epai ya bato, kotala maladi ya kilo mpe kopesa kisi ya ofele na mabota mawa.",
      badge: "Kolongonu"
    },
    {
      id: 5,
      title: "Kotima Masini ya Mayi ya Peto",
      category: "Mbalakaka",
      status: "Miko mizali koya",
      beneficiaries: "Bafandi 1,200",
      location: "Kinshasa - Maluku",
      desc: "Kotonga liziba ya mayi na nguya ya moyi mpo na kobundisa maladi ya mayi ya mbindo na Maluku.",
      badge: "Projet ya Sika"
    },
    {
      id: 6,
      title: "Lisanga ya Bilanga ya Nsima Ndako",
      category: "Boyekoli",
      status: "Miko mizali koya",
      beneficiaries: "Basali bilanga 80",
      location: "Kinshasa - Nsele",
      desc: "Kopesa nkona ya malamu, mayi mpe mateya ya bilanga mpo bato bazwa bilei mingi na Nsele.",
      badge: "Bilei ya Mboka"
    }
  ],

  SW: [
    {
      id: 1,
      title: "Operesheni Tabasamu & Heshima",
      category: "Dharura",
      status: "Inaendelea",
      beneficiaries: "Familia 350+",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Kugawa vifurushi vya dharura vya chakula (unga, mafuta, maharagwe) na vifaa vya usafi kwa familia zilizo katika mazingira magumu.",
      badge: "Dharura"
    },
    {
      id: 2,
      title: "Uwezeshaji wa Wanawake na Vijana",
      category: "Mafunzo",
      status: "Inaendelea",
      beneficiaries: "Wasichana 120",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Warsha za ufundi cherehani, ushonaji, usimamizi wa biashara ndogondogo na kusoma ili kupata uhuru wa kifedha.",
      badge: "Inaendelea"
    },
    {
      id: 3,
      title: "Vifaa vya Shule kwa Mayatima",
      category: "Elimu",
      status: "Imekamilika",
      beneficiaries: "Mayatima 500",
      location: "Kinshasa - Kimbanseke",
      desc: "Kutoa madaftari, mikoba, vitabu vya kiada na kulipa ada za shule kwa watoto wasiojiweza.",
      badge: "Imefaulu 100%"
    },
    {
      id: 4,
      title: "Msafara wa Matibabu ya Bure",
      category: "Afya",
      status: "Inaendelea",
      beneficiaries: "Wagonjwa 800+",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Ushauri wa madaktari unaotembea, uchunguzi wa shinikizo la damu na kugawa dawa za bure kwa familia maskini.",
      badge: "Hatua ya Afya"
    },
    {
      id: 5,
      title: "Ujenzi wa Visima vya Maji Safi",
      category: "Dharura",
      status: "Yajayo",
      beneficiaries: "Wakazi 1,200",
      location: "Kinshasa - Maluku",
      desc: "Kujenga kisima cha nishati ya jua na mtandao wa maji safi ya kunywa ili kumaliza magonjwa yanayosababishwa na maji.",
      badge: "Mradi Mpya"
    },
    {
      id: 6,
      title: "Ushirika wa Kilimo cha Mbogamboga",
      category: "Mafunzo",
      status: "Yajayo",
      beneficiaries: "Wakulima 80",
      location: "Kinshasa - Nsele",
      desc: "Kusaidia wakulima wa mbogamboga kwa mbegu bora, mifumo ya umwagiliaji na mafunzo ya kisasa ya kilimo.",
      badge: "Uhuru wa Chakula"
    }
  ],

  KG: {
    1: {
      id: 1,
      title: "Kisalu ya Mungwa ti Lukumu",
      category: "Kisalu ya Nswalu",
      status: "Ke na kusalama",
      beneficiaries: "Mabuta 350+",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Kukaba madia ya nswalu (fufu, mafuta, madesu) ti bima ya bunkete samu na mabuta yina kele na mpasi ya ngolo.",
      badge: "Nswalu"
    },
    2: {
      id: 2,
      title: "Ngolo ya Bamama ti Baleke na Kisalu",
      category: "Longuka",
      status: "Ke na kusalama",
      beneficiaries: "Bambanja ya kento 120",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Kulonguka kutunga bilele, kutungisa mbongo ti kutanga samu bamama baka ngolo ya kudisadisa.",
      badge: "Ke na kusalama"
    },
    3: {
      id: 3,
      title: "Bima ya Nzo-Nkanda samu na Bana Nzenzi",
      category: "Nzo-Nkanda",
      status: "Me mana",
      beneficiaries: "Bana nzenzi 500",
      location: "Kinshasa - Kimbanseke",
      desc: "Kupesa mikanda, basaki mpe kufuta minerval samu bana vutuka na nzo-nkanda na kyese.",
      badge: "Me nunga 100%"
    },
    4: {
      id: 4,
      title: "Kusansa ya Ofandi ti Mavimpi ya Mbote",
      category: "Mavimpi",
      status: "Ke na kusalama",
      beneficiaries: "Bambefo 800+",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Monganga yina ke kwenda kutala bantu na babwala, kutala maladi ya moyo mpe kupesa nkisi ya ofandi.",
      badge: "Mavimpi"
    },
    5: {
      id: 5,
      title: "Kutima Masa ya Kieleka ti Bunkete",
      category: "Kisalu ya Nswalu",
      status: "Bilumbu ke kwisa",
      beneficiaries: "Bantu 1,200",
      location: "Kinshasa - Maluku",
      desc: "Kutunga liziba ya masa na ngolo ya mwini samu na kubebisa maladi ya masa ya mbi na Maluku.",
      badge: "Kisalu ya Sika"
    },
    6: {
      id: 6,
      title: "Kimvuka ya Bilanga ya Ndunda",
      category: "Longuka",
      status: "Bilumbu ke kwisa",
      beneficiaries: "Bansadi bilanga 80",
      location: "Kinshasa - Nsele",
      desc: "Kupesa nkununu ya mbote, masa mpe malongi samu bantu baka madia ya kufwana na Nsele.",
      badge: "Madia ya Ntoto"
    }
  } as any,

  EN: [
    {
      id: 1,
      title: "Operation Smile & Dignity",
      category: "Emergency",
      status: "Ongoing",
      beneficiaries: "350+ families",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Distribution of urgent food packs (flour, oil, beans) and sanitation kits to vulnerable households facing extreme deprivation.",
      badge: "Emergency"
    },
    {
      id: 2,
      title: "Women & Youth Empowerment",
      category: "Training",
      status: "Ongoing",
      beneficiaries: "120 young women",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Hands-on sewing ateliers, craft skills, micro-business bookkeeping and functional literacy for sustainable financial independence.",
      badge: "Ongoing"
    },
    {
      id: 3,
      title: "School Kits for Orphans",
      category: "Education",
      status: "Completed",
      beneficiaries: "500 orphans",
      location: "Kinshasa - Kimbanseke",
      desc: "Supplying backpacks, notebooks, school supplies and fully covering academic tuition fees for disadvantaged children.",
      badge: "100% Achieved"
    },
    {
      id: 4,
      title: "Free Healthcare Caravan & Checkups",
      category: "Health",
      status: "Ongoing",
      beneficiaries: "800+ patients",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Mobile clinical teams delivering free medical consultations, hypertension screening and essential medicines.",
      badge: "Health Action"
    },
    {
      id: 5,
      title: "Clean Drinking Water Well",
      category: "Emergency",
      status: "Future",
      beneficiaries: "1,200 residents",
      location: "Kinshasa - Maluku",
      desc: "Drilling a solar-powered borehole and safe water distribution kiosk to eradicate waterborne diseases in remote Maluku.",
      badge: "Upcoming Launch"
    },
    {
      id: 6,
      title: "Solidarity Market Garden Cooperative",
      category: "Training",
      status: "Future",
      beneficiaries: "80 farmers",
      location: "Kinshasa - Nsele",
      desc: "Supporting local peri-urban farmers with certified seeds, drip irrigation kits and organic agricultural coaching.",
      badge: "Food Security"
    }
  ],

  ES: [
    {
      id: 1,
      title: "Operación Sonrisa & Dignidad",
      category: "Urgencia",
      status: "En curso",
      beneficiaries: "350+ familias",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Distribución de raciones alimentarias de emergencia (harina, aceite, legumbres) y kits de higiene para hogares en extrema precariedad.",
      badge: "Urgencia"
    },
    {
      id: 2,
      title: "Empoderamiento de Mujeres y Jóvenes",
      category: "Formación",
      status: "En curso",
      beneficiaries: "120 mujeres jóvenes",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Talleres de costura, confección artesanal, gestión de microempresas y alfabetización para la independencia económica.",
      badge: "En curso"
    },
    {
      id: 3,
      title: "Kits Escolares para Huérfanos",
      category: "Educación",
      status: "Terminado",
      beneficiaries: "500 huérfanos",
      location: "Kinshasa - Kimbanseke",
      desc: "Entrega de mochilas, cuadernos, útiles escolares y pago completo de matrículas para el curso académico.",
      badge: "Logrado 100%"
    },
    {
      id: 4,
      title: "Caravana Médica y Consultas Gratuitas",
      category: "Salud",
      status: "En curso",
      beneficiaries: "800+ pacientes",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Consultas médicas móviles, detección gratuita de enfermedades y suministro de medicinas esenciales a familias desfavorecidas.",
      badge: "Acción Salud"
    },
    {
      id: 5,
      title: "Construcción de Pozo de Agua Potable",
      category: "Urgencia",
      status: "Futuro",
      beneficiaries: "1,200 habitantes",
      location: "Kinshasa - Maluku",
      desc: "Perforación solar y red de distribución de agua potable segura para erradicar las enfermedades de transmisión hídrica.",
      badge: "Próximo Lanzamiento"
    },
    {
      id: 6,
      title: "Cooperativa Agrícola Solidaria",
      category: "Formación",
      status: "Futuro",
      beneficiaries: "80 agricultores",
      location: "Kinshasa - Nsele",
      desc: "Acompañamiento a horticultores locales con semillas mejoradas, riego por goteo y formación en agroecología.",
      badge: "Soberanía Alimentaria"
    }
  ],

  PT: [
    {
      id: 1,
      title: "Operação Sorriso & Dignidade",
      category: "Emergência",
      status: "Em curso",
      beneficiaries: "350+ famílias",
      location: "Kinshasa - Ndjili & Masina",
      desc: "Distribuição de cestas básicas de emergência (farinha, óleo, feijão) e kits de higiene para famílias em situação de extrema vulnerabilidade.",
      badge: "Emergência"
    },
    {
      id: 2,
      title: "Capacitação de Mulheres e Jovens",
      category: "Formação",
      status: "Em curso",
      beneficiaries: "120 jovens mulheres",
      location: "Kinshasa - Mont-Ngafula",
      desc: "Oficinas de costura, artesanato, gestão de micro-negócios e alfabetização funcional para promover a autonomia financeira.",
      badge: "Em curso"
    },
    {
      id: 3,
      title: "Kits Escolares para Órfãos",
      category: "Educação",
      status: "Concluído",
      beneficiaries: "500 órfãos",
      location: "Kinshasa - Kimbanseke",
      desc: "Fornecimento de mochilas, cadernos, material didático e cobertura integral das propinas escolares para crianças carenciadas.",
      badge: "Concluído 100%"
    },
    {
      id: 4,
      title: "Caravana de Saúde e Atendimento Gratuito",
      category: "Saúde",
      status: "Em curso",
      beneficiaries: "800+ pacientes",
      location: "Kinshasa - Bumbu & Selembao",
      desc: "Consultas médicas móveis, rastreio de hipertensão e distribuição gratuita de medicamentos essenciais a famílias necessitadas.",
      badge: "Ação de Saúde"
    },
    {
      id: 5,
      title: "Construção de Poço de Água Potável",
      category: "Emergência",
      status: "Futuro",
      beneficiaries: "1,200 habitantes",
      location: "Kinshasa - Maluku",
      desc: "Instalação de furo artesiano com bomba solar e quiosques de água potável para erradicar doenças de veiculação hídrica.",
      badge: "Novo Projeto"
    },
    {
      id: 6,
      title: "Cooperativa Hortícola Solidária",
      category: "Formação",
      status: "Futuro",
      beneficiaries: "80 agricultores",
      location: "Kinshasa - Nsele",
      desc: "Apoio a horticultores locais com sementes melhoradas, sistemas de irrigação e formação em práticas agroecológicas sustentáveis.",
      badge: "Segurança Alimentar"
    }
  ],

  ZH: [
    {
      id: 1,
      title: "“微笑与尊严”紧急救援行动",
      category: "紧急救灾",
      status: "进行中",
      beneficiaries: "350+ 个特困家庭",
      location: "金沙萨 - 恩吉利与马西纳 (Ndjili & Masina)",
      desc: "向遭受特大暴雨与极端贫困的家庭直接分发紧急食品包（玉米面、食用油、豆类）和基础卫生防护用品。",
      badge: "紧急行动"
    },
    {
      id: 2,
      title: "妇女与青年手工艺赋权培训",
      category: "技能培训",
      status: "进行中",
      beneficiaries: "120 名青年女性",
      location: "金沙萨 - 恩加夫拉山 (Mont-Ngafula)",
      desc: "开设专业剪裁缝纫、校服制作、微型企业财务核算及扫盲班，帮助单亲母亲获得稳定谋生技能与经济独立。",
      badge: "火热进行"
    },
    {
      id: 3,
      title: "金沙萨孤儿开学助学大礼包",
      category: "教育助学",
      status: "已完成",
      beneficiaries: "500 名孤儿学生",
      location: "金沙萨 - 金班塞克 (Kimbanseke)",
      desc: "全额资助整学年学费，并配发新书包、笔记本、文具盒与教材，让贫困孤儿重拾课堂阳光与学习希望。",
      badge: "100% 达成"
    },
    {
      id: 4,
      title: "社区巡回免费医疗与义诊巡诊",
      category: "医疗健康",
      status: "进行中",
      beneficiaries: "800+ 名就诊居民",
      location: "金沙萨 - 本布与塞伦巴奥 (Bumbu & Selembao)",
      desc: "流动义诊车深入贫民窟，提供全免费全科体检、高血压筛查以及抗生素、儿童驱虫药分发。",
      badge: "爱心义诊"
    },
    {
      id: 5,
      title: "清洁安全饮用水太阳能深水井",
      category: "紧急救灾",
      status: "筹备中",
      beneficiaries: "1,200 名偏远村民",
      location: "金沙萨 - 马卢库 (Maluku)",
      desc: "钻探太阳能深水井并铺设清洁饮用水取水站，彻底解决当地村民长期饮用污染河水引发的腹泻与传染病。",
      badge: "即将动工"
    },
    {
      id: 6,
      title: "近郊生态蔬菜种植互助合作社",
      category: "技能培训",
      status: "筹备中",
      beneficiaries: "80 名本地菜农",
      location: "金沙萨 - 恩塞莱 (Nsele)",
      desc: "为当地农户配发高产抗病种子、节水灌溉管道，并传授有机生态种植技术，提升家庭口粮与蔬菜供应能力。",
      badge: "粮食安全"
    }
  ]
};

// Normalize KG array if needed
if (!Array.isArray(TRANSLATED_CAMPAIGNS.KG)) {
  TRANSLATED_CAMPAIGNS.KG = Object.values(TRANSLATED_CAMPAIGNS.KG);
}

// ==========================================
// TRANSLATED NEWS ARTICLES
// ==========================================

export interface TranslatedNews {
  id: number;
  title: string;
  category: string;
  date: string;
  author: string;
  readTime: string;
  excerpt: string;
  content: string;
  location: string;
}

export const TRANSLATED_NEWS: Record<SupportedLanguage, TranslatedNews[]> = {
  FR: [
    {
      id: 1,
      title: "Distribution d'urgence de 350 kits vivres après les pluies à Masina",
      category: "Urgence Humanitaire",
      date: "28 Octobre 2026",
      author: "Équipe Terrain Kinshasa",
      readTime: "3 min de lecture",
      excerpt: "L'équipe de la fondation s'est déployée dans la commune de Masina pour apporter de la farine, de l'huile et des kits sanitaires aux familles sinistrées.",
      content: "Suite aux intempéries violentes qui ont touché les quartiers bas de Masina, les volontaires de Bien Vivre Ensemble se sont mobilisés en urgence. En moins de 48 heures, 350 ménages vulnérables ont reçu des sacs de farine de maïs de 25kg, de l'huile végétale, des boîtes de conserve et des sachets de purifiants d'eau potable. Cette action conjointe a permis de prévenir les épidémies et de soulager immédiatement les familles sinistrées.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Lancement de la nouvelle promotion en coupe-couture à Mont-Ngafula",
      category: "Autonomisation Femmes",
      date: "15 Octobre 2026",
      author: "Amiya Lumbala",
      readTime: "4 min de lecture",
      excerpt: "45 femmes chefs de ménage débutent leur formation de 6 mois en artisanat et gestion d'entreprise autonome.",
      content: "Le centre de formation professionnelle de la fondation à Mont-Ngafula a ouvert ses portes à 45 femmes. Pendant 6 mois, elles apprendront la coupe-couture, la confection d'uniformes scolaires et la gestion comptable simplifiée. À l'issue de leur cursus, chaque diplômée recevra une machine à coudre et un fonds d'amorçage pour démarrer son propre atelier.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Bilan positif de la caravane médicale gratuite à Bumbu",
      category: "Santé Communautaire",
      date: "02 Octobre 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "5 min de lecture",
      excerpt: "Plus de 800 patients ont bénéficié de consultations, dépistages de l'hypertension et médicaments offerts à 100%.",
      content: "Durant deux jours d'intense activité, la clinique mobile de la fondation a consulté 820 personnes à Bumbu. Nos médecins volontaires ont assuré le dépistage du diabète, de l'hypertension et la distribution gratuite de traitements antibiotiques et vermifuges pour les enfants de moins de 12 ans.",
      location: "Kinshasa - Bumbu"
    }
  ],

  LN: [
    {
      id: 1,
      title: "Bokaboli ya bilei 350 na Masina nsima na mvula makasi",
      category: "Mbalakaka ya Bato",
      date: "28 Sanza ya Zomi 2026",
      author: "Basali ya Kinshasa",
      readTime: "Minuti 3 ya kotanga",
      excerpt: "Ekipi ya fondation ekendeki na komine ya Masina kopesa fufu, mafuta mpe biloko ya bopeto na mabota oyo mvula ebebisaki.",
      content: "Nsima na mvula makasi oyo ebebisaki bandako na Masina, basali ya bolingo ya Bien Vivre Ensemble bakendeki mbala moko. Na mikolo mibale, mabota 350 bazwaki saki ya fufu ya kilo 25, mafuta, kopo ya madesu mpe biloko ya kopetola mayi. Lisungi oyo esalisaki mpenza mpo maladi epalangana te.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Bofungoli ya kelasi ya kotonga bilamba na Mont-Ngafula",
      category: "Bokonzi ya Basi",
      date: "15 Sanza ya Zomi 2026",
      author: "Amiya Lumbala",
      readTime: "Minuti 4 ya kotanga",
      excerpt: "Bamama 45 babandaki koyekola kotonga bilamba na boumeli ya basanza motoba mpo bakoma kokaba bango moko.",
      content: "Esika ya boyekoli ya fondation na Mont-Ngafula efungoli maboko na bamama 45. Na basanza motoba, bakoyekola kotonga kazaka, bilamba ya kelasi mpe kobongisa mbongo. Na suka ya kelasi, mama moko na moko akozwa masini ya kotonga mpe mwa mbongo mpo na kofungola atelier na ye.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Esengo monene ya monganga ya ofele na Bumbu",
      category: "Kolongonu ya Mboka",
      date: "02 Sanza ya Zomi 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "Minuti 5 ya kotanga",
      excerpt: "Bato koleka 800 bazwaki monganga ya ofele, kotala tansio mpe kisi ya ofele 100%.",
      content: "Na boumeli ya mikolo mibale, monganga oyo atambolaka ya fondation asalaki bato 820 na Bumbu. Ba monganga na biso batalaki tansio, sukali na makila mpe bapesaki bana ya se ya mibu 12 kisi ya ofele.",
      location: "Kinshasa - Bumbu"
    }
  ],

  SW: [
    {
      id: 1,
      title: "Msaada wa dharura wa vifurushi 350 vya chakula Masina",
      category: "Msaada wa Dharura",
      date: "28 Oktoba 2026",
      author: "Timu ya Uwanjani Kinshasa",
      readTime: "Dakika 3 za kusoma",
      excerpt: "Timu ya shirika ilienda Masina kutoa unga, mafuta na vifaa vya usafi kwa familia zilizokumbwa na mafuriko.",
      content: "Kufuatia mvua kubwa iliyoharibu makazi Masina, wafanyakazi wa Bien Vivre Ensemble walifika haraka kutoa msaada. Chini ya saa 48, familia 350 zilipokea magunia ya unga ya kilo 25, mafuta ya kupikia na dawa za kutakasa maji ya kunywa.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Uzinduzi wa mafunzo ya ushonaji nguo Mont-Ngafula",
      category: "Uwezeshaji Wanawake",
      date: "15 Oktoba 2026",
      author: "Amiya Lumbala",
      readTime: "Dakika 4 za kusoma",
      excerpt: "Wanawake 45 wanaanza mafunzo ya miezi 6 ya ushonaji na ujasiriamali ili kujitegemea kiuchumi.",
      content: "Kituo cha mafunzo cha shirika Mont-Ngafula kimewapokea wanawake 45. Kwa miezi 6, watajifunza kushona sare za shule na usimamizi wa fedha. Kila mhitimu atapewa cherehani ya kuanzia biashara yake mwenyewe.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Matokeo mazuri ya msafara wa afya ya bure Bumbu",
      category: "Afya ya Jamii",
      date: "02 Oktoba 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "Dakika 5 za kusoma",
      excerpt: "Wagonjwa zaidi ya 800 walipata matibabu ya bure, uchunguzi na dawa bila malipo yoyote.",
      content: "Kwa siku mbili mfululizo, kliniki yetu inayotembea iliwahudumia watu 820 huko Bumbu. Madaktari wetu walipima kisukari, shinikizo la damu na kutoa dawa za minyoo na antibiotiki bure kwa watoto.",
      location: "Kinshasa - Bumbu"
    }
  ],

  KG: [
    {
      id: 1,
      title: "Kukaba madia ya nswalu 350 na Masina nsima na mvula",
      category: "Kisalu ya Nswalu",
      date: "28 Ngonda ya Kumi 2026",
      author: "Bansadi ya Kinshasa",
      readTime: "Minuti 3 ya kutanga",
      excerpt: "Kimvuka kwendaka na Masina kupesa fufu, mafuta ti bima ya bunkete na mabuta yina mvula bebisilaka nzo.",
      content: "Nsima na mvula ya ngolo na Masina, bansadi ya Bien Vivre Ensemble kwendaka nswalu. Na bilumbu zole, mabuta 350 bakaka fufu ya kilo 25, mafuta ti bima ya kupetula masa ya kunwa.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Kuyantika ya longuka ya kutunga bilele na Mont-Ngafula",
      category: "Bokonzi ya Bamama",
      date: "15 Ngonda ya Kumi 2026",
      author: "Amiya Lumbala",
      readTime: "Minuti 4 ya kutanga",
      excerpt: "Bamama 45 me yantika kulonguka kutunga bilele na ngonda sambanu samu na kudisadisa.",
      content: "Nzo ya malongi na Mont-Ngafula me baka bamama 45. Na ngonda sambanu, ba ta longuka kutunga bilele ya nzo-nkanda ti mbongo. Na nsuka, konso mama ta baka masini ya kutunga samu na nzo na yandi.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Kyese mingi ya monganga ya ofandi na Bumbu",
      category: "Mavimpi ya Bwato",
      date: "02 Ngonda ya Kumi 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "Minuti 5 ya kutanga",
      excerpt: "Bantu koleka 800 bakaka nsadisi ya monganga ya ofandi ti nkisi ya ofandi.",
      content: "Na bilumbu zole, monganga ya fondation sadisaka bantu 820 na Bumbu. Ba monganga talaka tansio, sukali ti bapesaka bana nkisi ya ofandi.",
      location: "Kinshasa - Bumbu"
    }
  ],

  EN: [
    {
      id: 1,
      title: "Emergency distribution of 350 food packs after floods in Masina",
      category: "Humanitarian Relief",
      date: "October 28, 2026",
      author: "Kinshasa Field Crew",
      readTime: "3 min read",
      excerpt: "Our relief teams mobilized across Masina municipality to deliver emergency cornmeal, cooking oil and clean water supplies.",
      content: "Following torrential downpours that submerged low-lying quarters of Masina, Bien Vivre Ensemble emergency volunteers deployed rapidly. Within 48 hours, 350 vulnerable families received 25kg sacks of corn flour, cooking oil, canned proteins and water purification tablets, halting the immediate threat of waterborne disease.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "New vocational sewing & tailoring cohort launched in Mont-Ngafula",
      category: "Women Empowerment",
      date: "October 15, 2026",
      author: "Amiya Lumbala",
      readTime: "4 min read",
      excerpt: "45 female heads of households embark on an intensive 6-month apprenticeship in garment creation and micro-enterprise management.",
      content: "The foundation's training center in Mont-Ngafula welcomed 45 underprivileged women. Over the next six months, they will master professional dressmaking, uniform tailoring and basic accounting. Upon graduation, each apprentice receives a sewing machine and seed capital.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Overwhelming success for free community medical caravan in Bumbu",
      category: "Community Health",
      date: "October 02, 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "5 min read",
      excerpt: "More than 800 patients benefited from complimentary medical exams, blood pressure tests and 100% free prescription drugs.",
      content: "Over two intensive days, the foundation's mobile health team tended to 820 residents in Bumbu. Volunteer doctors provided screening for diabetes, hypertension and provided vital deworming and antibiotic treatments to children under 12.",
      location: "Kinshasa - Bumbu"
    }
  ],

  ES: [
    {
      id: 1,
      title: "Distribución de emergencia de 350 raciones de víveres en Masina",
      category: "Urgencia Humanitaria",
      date: "28 de Octubre 2026",
      author: "Equipo de Terreno Kinshasa",
      readTime: "3 min de lectura",
      excerpt: "El equipo de la fundación se desplegó en Masina para entregar harina, aceite y kits sanitarios a familias afectadas.",
      content: "Tras las intensas lluvias en Masina, los voluntarios se movilizaron de urgencia. En menos de 48 horas, 350 hogares recibieron harina de maíz, aceite y tabletas purificadoras de agua para prevenir brotes epidémicos.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Inicio de nueva promoción de corte y confección en Mont-Ngafula",
      category: "Empoderamiento Mujeres",
      date: "15 de Octubre 2026",
      author: "Amiya Lumbala",
      readTime: "4 min de lectura",
      excerpt: "45 mujeres jefas de familia comienzan su formación de 6 meses en confección textil y gestión de microempresas.",
      content: "El centro de formación en Mont-Ngafula abrió sus puertas a 45 mujeres. Aprenderán costura profesional y administración básica. Al graduarse, cada participante recibirá su propia máquina de coser y capital semilla.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Éxito total de la caravana médica gratuita en el distrito de Bumbu",
      category: "Salud Comunitaria",
      date: "02 de Octubre 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "5 min de lectura",
      excerpt: "Más de 800 pacientes recibieron consultas médicas, control de hipertensión y medicación completamente gratuita.",
      content: "Durante dos jornadas, la clínica móvil atendió a 820 pacientes en Bumbu. Los médicos voluntarios realizaron despistajes de diabetes, hipertensión y entregaron antibióticos y antiparasitarios a los niños.",
      location: "Kinshasa - Bumbu"
    }
  ],

  PT: [
    {
      id: 1,
      title: "Distribuição de emergência de 350 cestas básicas em Masina",
      category: "Emergência Humanitária",
      date: "28 de Outubro 2026",
      author: "Equipa de Terreno Kinshasa",
      readTime: "3 min de leitura",
      excerpt: "A equipa da fundação atuou no município de Masina para levar farinha, óleo vegetal e kits sanitários a famílias desalojadas.",
      content: "Na sequência de chuvas torrenciais em Masina, os voluntários prestaram socorro imediato. Em menos de 48 horas, 350 famílias receberam sacos de farinha de milho de 25kg, óleo e desinfetantes de água potável.",
      location: "Kinshasa - Masina"
    },
    {
      id: 2,
      title: "Lançamento da nova turma de corte e costura em Mont-Ngafula",
      category: "Empoderamento Feminino",
      date: "15 de Outubro 2026",
      author: "Amiya Lumbala",
      readTime: "4 min de leitura",
      excerpt: "45 mulheres chefes de família iniciam curso profissional de 6 meses em confeção e gestão de negócios autónomos.",
      content: "O centro de formação acolheu 45 mulheres em Mont-Ngafula. Durante 6 meses, aprenderão modelagem, confeção de fardas escolares e contabilidade prática, recebendo uma máquina de costura no final.",
      location: "Kinshasa - Mont-Ngafula"
    },
    {
      id: 3,
      title: "Balanço positivo da caravana médica com atendimento gratuito em Bumbu",
      category: "Saúde Comunitária",
      date: "02 de Outubro 2026",
      author: "Dr. Patrick Mwamba",
      readTime: "5 min de leitura",
      excerpt: "Mais de 800 pacientes beneficiaram de consultas, despiste de hipertensão e medicamentos 100% gratuitos.",
      content: "Durante dois dias, a clínica móvel atendeu 820 pessoas em Bumbu. Os médicos voluntários realizaram triagem clínica e distribuíram antibióticos e desparasitantes essenciais a crianças menores de 12 anos.",
      location: "Kinshasa - Bumbu"
    }
  ],

  ZH: [
    {
      id: 1,
      title: "暴雨过后，马西纳 350 份紧急生活救援包火速送达灾民手中",
      category: "紧急人道救灾",
      date: "2026年10月28日",
      author: "金沙萨一线工作组",
      readTime: "阅读需3分钟",
      excerpt: "基金会一线工作组紧急开赴金沙萨马西纳区，为受洪灾影响的贫困家庭分发玉米粉、食用油与水质净化片。",
      content: "暴雨导致马西纳低洼社区遭遇严重内涝，许多家庭财产损失惨重。基金会志愿者团队在48小时内调运物资，向350户最困难的居民发放了每袋25公斤的优质玉米粉、大桶植物油以及净水防护药品，有效遏制了饮水污染与传染病爆发风险。",
      location: "金沙萨 - 马西纳 (Masina)"
    },
    {
      id: 2,
      title: "恩加夫拉山单亲母亲缝纫剪裁新一期技能培训班正式开学",
      category: "妇女自立赋权",
      date: "2026年10月15日",
      author: "Amiya Lumbala",
      readTime: "阅读需4分钟",
      excerpt: "45名贫困家庭妇女正式开始为期6个月的服装裁剪与微型商铺经营培训，迈出经济自立第一步。",
      content: "位于恩加夫拉山的职业技能培训中心迎来45位单亲母亲。未来半年里，她们将系统学习女装剪裁、校服批量制作和简易会计记账。结业时，每位考核合格的学员都将获得一台由基金会资助的缝纫机及启动金，帮助她们独立开设缝纫铺。",
      location: "金沙萨 - 恩加夫拉山 (Mont-Ngafula)"
    },
    {
      id: 3,
      title: "金沙萨本布区全免费爱心巡回义诊圆满收官，惠及逾800名群众",
      category: "社区医疗健康",
      date: "2026年10月02日",
      author: "Dr. Patrick Mwamba",
      readTime: "阅读需5分钟",
      excerpt: "820余名生活拮据的当地居民接受了专家问诊、高血压与糖尿病筛查，现场药品全额免费发放。",
      content: "在为期两天的义诊活动中，基金会流动诊疗车进驻本布区。多名志愿医生顶着酷暑为社区老人和儿童提供免费身体检查，重点筛查高血压、心血管疾病，并免费为12岁以下儿童发放了驱虫药和急需抗生素。",
      location: "金沙萨 - 本布 (Bumbu)"
    }
  ]
};

// ==========================================
// TRANSLATED GALLERY PHOTOS
// ==========================================

export interface TranslatedGallery {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
}

export const TRANSLATED_GALLERY: Record<SupportedLanguage, TranslatedGallery[]> = {
  FR: [
    {
      id: 1,
      title: "Remise des kits scolaires complets aux orphelins",
      category: "Éducation",
      location: "Kinshasa - Masina",
      description: "Sourires des enfants lors de la distribution de sacs à dos, cahiers et tenues scolaires à Masina."
    },
    {
      id: 2,
      title: "Atelier pratique de couture et confection artisanale",
      category: "Autonomisation",
      location: "Kinshasa - Mont-Ngafula",
      description: "Apprentissage technique sur machines à coudre professionnelles offertes aux mères de famille."
    },
    {
      id: 3,
      title: "Distribution de vivres d'urgence alimentaires",
      category: "Secours",
      location: "Kinshasa - Ndjili",
      description: "Mobilisation des équipes terrain pour acheminer les vivres auprès des ménages démunis."
    },
    {
      id: 4,
      title: "Consultations médicales mobiles et dépistage",
      category: "Santé",
      location: "Kinshasa - Bumbu",
      description: "Examens sanitaires et remise de médicaments essentiels lors de la caravane médicale gratuite."
    },
    {
      id: 5,
      title: "Équipe de volontaires mobilisés sur le terrain",
      category: "Bénévolat",
      location: "Kinshasa - Gombe",
      description: "Briefing et cohésion de l'équipe de bénévole avant les opérations de terrain."
    },
    {
      id: 6,
      title: "Célébration des diplômées du programme d'artisanat",
      category: "Autonomisation",
      location: "Kinshasa - Kimbanseke",
      description: "Cérémonie de remise des brevets de compétence aux lauréates autonomes."
    }
  ],

  LN: [
    {
      id: 1,
      title: "Kopesa basaki mpe bakaye na bana bitike",
      category: "Kelasi",
      location: "Kinshasa - Masina",
      description: "Esengo ya bana ntango bazwaki basaki, bakaye mpe bilamba ya kelasi na Masina."
    },
    {
      id: 2,
      title: "Boyekoli ya kotonga bilamba na masini",
      category: "Bokonzi ya Basi",
      location: "Kinshasa - Mont-Ngafula",
      description: "Bamama bazali koyekola kotonga bilamba na bamasini oyo bapesaki bango ofele."
    },
    {
      id: 3,
      title: "Bokaboli ya bilei ya mbalakaka",
      category: "Lisungi",
      location: "Kinshasa - Ndjili",
      description: "Basali ya bolingo bazali kopesa fufu mpe mafuta na mabota bazangi biloko."
    },
    {
      id: 4,
      title: "Monganga ya ofele mpe kotala tansio",
      category: "Kolongonu",
      location: "Kinshasa - Bumbu",
      description: "Kotala maladi mpe kopesa kisi ya ofele epai ya bato na Bumbu."
    },
    {
      id: 5,
      title: "Ekipi ya basali ya bolingo ya sika",
      category: "Bolingo",
      location: "Kinshasa - Gombe",
      description: "Bokutani ya basali ya bolingo liboso ya kokende na misala ya mabele."
    },
    {
      id: 6,
      title: "Feti ya bamama basili kelasi ya kotonga",
      category: "Bokonzi ya Basi",
      location: "Kinshasa - Kimbanseke",
      description: "Kopesa mikanda ya bokonzi epai ya bamama oyo bayekolaki mosala."
    }
  ],

  SW: [
    {
      id: 1,
      title: "Kutoa vifaa kamili vya shule kwa mayatima",
      category: "Elimu",
      location: "Kinshasa - Masina",
      description: "Tabasamu za watoto wakipokea mikoba, vitabu na sare za shule Masina."
    },
    {
      id: 2,
      title: "Warsha ya ufundi wa kushona nguo",
      category: "Uwezeshaji",
      location: "Kinshasa - Mont-Ngafula",
      description: "Mafunzo ya kiufundi kwenye mashine za kushona walizopewa akina mama."
    },
    {
      id: 3,
      title: "Kugawa chakula cha dharura",
      category: "Msaada",
      location: "Kinshasa - Ndjili",
      description: "Kusafirisha chakula na kuwapa familia zisizojiweza Ndjili."
    },
    {
      id: 4,
      title: "Matibabu ya bure ya kliniki inayotembea",
      category: "Afya",
      location: "Kinshasa - Bumbu",
      description: "Uchunguzi wa afya na dawa za bure wakati wa msafara wa madaktari Bumbu."
    },
    {
      id: 5,
      title: "Wafanyakazi wa kujitolea uwanjani",
      category: "Kujitolea",
      location: "Kinshasa - Gombe",
      description: "Maandalizi ya timu ya kujitolea kabla ya kuelekea maeneo ya misaada."
    },
    {
      id: 6,
      title: "Kusherehekea wahitimu wa ufundi cherehani",
      category: "Uwezeshaji",
      location: "Kinshasa - Kimbanseke",
      description: "Sherehe ya kutoa vyeti kwa wanawake waliohitimu mafunzo."
    }
  ],

  KG: [
    {
      id: 1,
      title: "Kupesa bima ya nzo-nkanda na bana nzenzi",
      category: "Nzo-Nkanda",
      location: "Kinshasa - Masina",
      description: "Kyese ya bana ntangu ba bakaka basaki ti mikanda ya nzo-nkanda na Masina."
    },
    {
      id: 2,
      title: "Longuka ya kutunga bilele na bamasini",
      category: "Bokonzi ya Bamama",
      location: "Kinshasa - Mont-Ngafula",
      description: "Bamama ke na kulonguka kutunga na bamasini yina ba pesaka bau."
    },
    {
      id: 3,
      title: "Kukaba madia ya nswalu",
      category: "Lusadisu",
      location: "Kinshasa - Ndjili",
      description: "Bansadi ke kabila fufu ti mafuta na mabuta ya kinsukami na Ndjili."
    },
    {
      id: 4,
      title: "Monganga ya ofandi ti nkisi ya ofandi",
      category: "Mavimpi",
      location: "Kinshasa - Bumbu",
      description: "Kutala maladi ti kupesa nkisi ya ofandi na bantu ya Bumbu."
    },
    {
      id: 5,
      title: "Bansadi ya luzolo ya kieleka",
      category: "Zola",
      location: "Kinshasa - Gombe",
      description: "Kukutana ya bansadi ya luzolo liboso ya kwenda na kisalu."
    },
    {
      id: 6,
      title: "Nkinzi ya bamama yina me manisa longuka",
      category: "Bokonzi ya Bamama",
      location: "Kinshasa - Kimbanseke",
      description: "Kupesa mikanda ya kieleka na bamama yina me zaba kutunga."
    }
  ],

  EN: [
    {
      id: 1,
      title: "Distribution of school kits to orphaned students",
      category: "Education",
      location: "Kinshasa - Masina",
      description: "Joyful smiles as children receive backpacks, exercise books and uniforms in Masina."
    },
    {
      id: 2,
      title: "Practical tailoring and fashion craft atelier",
      category: "Empowerment",
      location: "Kinshasa - Mont-Ngafula",
      description: "Hands-on training using commercial sewing machines provided to vulnerable mothers."
    },
    {
      id: 3,
      title: "Emergency nutritional relief distribution",
      category: "Relief",
      location: "Kinshasa - Ndjili",
      description: "Field teams hauling staple provisions and clean oil to food-insecure households."
    },
    {
      id: 4,
      title: "Mobile clinic consultations and health screenings",
      category: "Health",
      location: "Kinshasa - Bumbu",
      description: "Free medical checkups, blood pressure measurements and medicine dispensing."
    },
    {
      id: 5,
      title: "Kinshasa volunteer crew pre-mission briefing",
      category: "Volunteering",
      location: "Kinshasa - Gombe",
      description: "Volunteer cohesion and logistical briefing prior to field deployments."
    },
    {
      id: 6,
      title: "Graduation celebration for women tailoring graduates",
      category: "Empowerment",
      location: "Kinshasa - Kimbanseke",
      description: "Certificate ceremony honoring newly independent female tailors and artisans."
    }
  ],

  ES: [
    {
      id: 1,
      title: "Entrega de kits escolares completos a niños huérfanos",
      category: "Educación",
      location: "Kinshasa - Masina",
      description: "Sonrisas de los niños al recibir mochilas, cuadernos y uniformes en Masina."
    },
    {
      id: 2,
      title: "Taller práctico de costura y confección artesanal",
      category: "Empoderamiento",
      location: "Kinshasa - Mont-Ngafula",
      description: "Capacitación práctica en máquinas de coser entregadas a madres de familia."
    },
    {
      id: 3,
      title: "Distribución de víveres alimentarios de emergencia",
      category: "Socorro",
      location: "Kinshasa - Ndjili",
      description: "Movilización de voluntarios para entregar alimentos esenciales a familias necesitadas."
    },
    {
      id: 4,
      title: "Consultas médicas móviles y chequeos gratuitos",
      category: "Salud",
      location: "Kinshasa - Bumbu",
      description: "Exámenes médicos y entrega de medicamentos esenciales en la caravana de salud."
    },
    {
      id: 5,
      title: "Equipo de voluntarios preparados en el terreno",
      category: "Voluntariado",
      location: "Kinshasa - Gombe",
      description: "Coordinación y preparación del equipo antes de salir a las brigadas de ayuda."
    },
    {
      id: 6,
      title: "Celebración de graduadas del programa de artesanía",
      category: "Empoderamiento",
      location: "Kinshasa - Kimbanseke",
      description: "Ceremonia de entrega de diplomas a las nuevas modistas independientes."
    }
  ],

  PT: [
    {
      id: 1,
      title: "Entrega de kits escolares completos a crianças órfãs",
      category: "Educação",
      location: "Kinshasa - Masina",
      description: "Sorrisos das crianças ao receberem mochilas, cadernos e fardas escolares em Masina."
    },
    {
      id: 2,
      title: "Oficina prática de corte e costura artesanal",
      category: "Capacitação",
      location: "Kinshasa - Mont-Ngafula",
      description: "Formação técnica em máquinas de costura oferecidas a mães de família carenciadas."
    },
    {
      id: 3,
      title: "Distribuição de bens alimentares de emergência",
      category: "Socorro",
      location: "Kinshasa - Ndjili",
      description: "Mobilização das equipas de terreno para entrega de farinha e óleo a lares vulneráveis."
    },
    {
      id: 4,
      title: "Consultas médicas móveis e rastreio comunitário",
      category: "Saúde",
      location: "Kinshasa - Bumbu",
      description: "Exames de saúde e entrega de medicamentos essenciais durante a caravana médica."
    },
    {
      id: 5,
      title: "Equipa de voluntários dedicados no terreno",
      category: "Voluntariado",
      location: "Kinshasa - Gombe",
      description: "Briefing e alinhamento operacional da equipa antes das ações comunitárias."
    },
    {
      id: 6,
      title: "Celebração das formandas do programa de costura",
      category: "Capacitação",
      location: "Kinshasa - Kimbanseke",
      description: "Cerimónia de entrega de diplomas e máquinas às novas costureiras autónomas."
    }
  ],

  ZH: [
    {
      id: 1,
      title: "为贫困孤儿发放全新开学助学书包与文具礼包",
      category: "教育助学",
      location: "金沙萨 - 马西纳 (Masina)",
      description: "马西纳区孤儿们在领到崭新书包、作业本和校服时露出灿烂笑容。"
    },
    {
      id: 2,
      title: "恩加夫拉山单亲母亲缝纫与裁缝手工艺实操课",
      category: "技能赋权",
      location: "金沙萨 - 恩加夫拉山 (Mont-Ngafula)",
      description: "受助单亲母亲在基金会配发的高性能缝纫机上认真练习缝纫技能。"
    },
    {
      id: 3,
      title: "特大暴雨后向受灾贫困家庭紧急配送口粮与食用油",
      category: "紧急救灾",
      location: "金沙萨 - 恩吉利 (Ndjili)",
      description: "一线志愿者涉水搬运大袋玉米面与食用油，第一时间送抵灾民家门口。"
    },
    {
      id: 4,
      title: "深入社区的流动医疗诊所为贫民窟老人提供免费义诊",
      category: "医疗健康",
      location: "金沙萨 - 本布 (Bumbu)",
      description: "流动医疗车停靠社区中心，为贫困患者进行血压血糖检查并赠送抗感染药物。"
    },
    {
      id: 5,
      title: "一线爱心志愿者团队整装待发前往各区执行任务",
      category: "志愿服务",
      location: "金沙萨 - 贡贝总部 (Gombe)",
      description: "志愿者在行动前举行出征例会，细化物资分发流程与安全保障要点。"
    },
    {
      id: 6,
      title: "妇女手工艺服装制作培训班结业典礼与缝纫机授赠",
      category: "技能赋权",
      location: "金沙萨 - 金班塞克 (Kimbanseke)",
      description: "为圆满完成学业的独立女裁缝颁发合格证书并正式赠予启动缝纫设备。"
    }
  ]
};

// ==========================================
// TRANSLATED TEAM MEMBERS
// ==========================================

export interface TranslatedTeam {
  name: string;
  role: string;
  bio: string;
}

export const TRANSLATED_TEAM: Record<SupportedLanguage, TranslatedTeam[]> = {
  FR: [
    {
      name: "Jean-Marc Kabue",
      role: "Fondateur & Président",
      bio: "Engagé depuis 12 ans dans le soutien communautaire, l'entrepreneuriat social et le développement local."
    },
    {
      name: "Amiya Lumbala",
      role: "Directrice des Opérations Terrain",
      bio: "Spécialiste de la gestion humanitaire et de l'aide d'urgence auprès des femmes et enfants vulnérables."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Responsable Pôle Santé",
      bio: "Médecin volontaire pilotant les consultations mobiles et la prévention sanitaire dans les quartiers populaires."
    }
  ],
  LN: [
    {
      name: "Jean-Marc Kabue",
      role: "Mobandisi & Mokambi Monene",
      bio: "Azali kosala misala ya bolingo mpe ya lisungi ya bato na Kinshasa uta mibu 12."
    },
    {
      name: "Amiya Lumbala",
      role: "Mokambi ya Misala ya Mabele",
      bio: "Moyebi monene na kopesa lisungi ya mbangu epai ya basi mpe bana bitike na mabele."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Mokambi ya Kolongonu ya Nzoto",
      bio: "Monganga ya bolingo oyo atambwisaka biteyelo ya monganga ya ofele na bakartie ya Kinshasa."
    }
  ],
  SW: [
    {
      name: "Jean-Marc Kabue",
      role: "Mwanzilishi & Rais",
      bio: "Amejitolea kwa miaka 12 katika kusaidia jamii, ujasiriamali wa kijamii na maendeleo ya Kinshasa."
    },
    {
      name: "Amiya Lumbala",
      role: "Mkurugenzi wa Shughuli za Uwanjani",
      bio: "Mtaalamu wa misaada ya kibinadamu na huduma za dharura kwa wanawake na watoto mayatima."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Mkuu wa Idara ya Afya",
      bio: "Daktari wa kujitolea anayeongoza matibabu ya bure ya kliniki inayotembea katika vitongoji duni."
    }
  ],
  KG: [
    {
      name: "Jean-Marc Kabue",
      role: "Mubandisi ti Ntwadisi",
      bio: "Yandi ke salaka bisalu ya zola ti lusadisu ya bantu na Kinshasa banda bamvula 12."
    },
    {
      name: "Amiya Lumbala",
      role: "Ntwadisi ya Bisalu ya Ntoto",
      bio: "Muntu ya ngangu na kupesa lusadisu ya nswalu na bamama ti bana nzenzi."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Ntwadisi ya Mavimpi",
      bio: "Monganga ya luzolo yina ke tambusaka monganga ya ofandi na babwala ya Kinshasa."
    }
  ],
  EN: [
    {
      name: "Jean-Marc Kabue",
      role: "Founder & President",
      bio: "Committed for 12 years to grassroots community advocacy, social entrepreneurship and local development in DRC."
    },
    {
      name: "Amiya Lumbala",
      role: "Field Operations Director",
      bio: "Specialist in emergency humanitarian aid delivery and empowerment programs for vulnerable women and children."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Head of Health Division",
      bio: "Volunteer physician directing our mobile community clinical teams and preventative medicine in underserved neighborhoods."
    }
  ],
  ES: [
    {
      name: "Jean-Marc Kabue",
      role: "Fundador & Presidente",
      bio: "Comprometido desde hace 12 años con el apoyo comunitario, el emprendimiento social y el desarrollo en Kinshasa."
    },
    {
      name: "Amiya Lumbala",
      role: "Directora de Operaciones de Terreno",
      bio: "Especialista en gestión humanitaria y auxilio urgente para mujeres y niños en situación de desamparo."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Responsable del Área de Salud",
      bio: "Médico voluntario al frente de las clínicas móviles y la atención primaria en los distritos periféricos."
    }
  ],
  PT: [
    {
      name: "Jean-Marc Kabue",
      role: "Fundador & Presidente",
      bio: "Dedicado há 12 anos ao apoio comunitário, empreendedorismo social e desenvolvimento sustentável em Kinshasa."
    },
    {
      name: "Amiya Lumbala",
      role: "Diretora de Operações no Terreno",
      bio: "Especialista em ajuda humanitária de emergência e programas de proteção para mulheres e crianças órfãs."
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "Responsável do Polo de Saúde",
      bio: "Médico voluntário coordenador das clínicas móveis de atendimento gratuito nos bairros periféricos."
    }
  ],
  ZH: [
    {
      name: "Jean-Marc Kabue",
      role: "创始人兼理事长",
      bio: "12年来深耕刚果本土社区公益、青年社会企业孵化及基层民生改善工作。"
    },
    {
      name: "Amiya Lumbala",
      role: "一线执行总监",
      bio: "人道主义应急救援及单亲妇女儿童生存权益保障专家，拥有丰富现场指挥经验。"
    },
    {
      name: "Dr. Patrick Mwamba",
      role: "医疗健康项目总监",
      bio: "资深志愿全科医生，长期领衔流动诊疗车为金沙萨贫民窟开展义诊与防病宣教。"
    }
  ]
};

// ==========================================
// TRANSLATED TESTIMONIALS
// ==========================================

export interface TranslatedTestimonial {
  id: number;
  role: string;
  project: string;
  quote: string;
  impactBadge: string;
}

export const TRANSLATED_TESTIMONIALS: Record<SupportedLanguage, TranslatedTestimonial[]> = {
  FR: [
    {
      id: 1,
      role: "Mère de 3 enfants & Couturière",
      project: "Autonomisation des Femmes",
      quote: "Grâce à la formation en couture et au kit de démarrage offert par la fondation, j'ai ouvert mon propre atelier à Mont-Ngafula. Aujourd'hui, je réponds seule aux besoins de mes enfants et paie leurs frais scolaires sans dépendre de personne.",
      impactBadge: "Souveraineté financière"
    },
    {
      id: 2,
      role: "Élève en 6e Année Primaire",
      project: "Kits Scolaires pour Orphelins",
      quote: "Avant l'intervention de Bien Vivre Ensemble, je n'avais pas de sac ni de cahiers pour aller en classe. Le kit scolaire m'a redonné la joie d'étudier et je suis maintenant parmi les premiers de ma classe !",
      impactBadge: "Réussite Scolaire"
    },
    {
      id: 3,
      role: "Vendeuse de légumes",
      project: "Opération Sourire & Dignité",
      quote: "Pendant les inondations de notre quartier, nous avions tout perdu. Les colis alimentaires d'urgence et kits d'hygiène distribués par l'équipe de la fondation ont sauvé ma famille du désarroi total.",
      impactBadge: "Secours Alimentaire"
    },
    {
      id: 4,
      role: "Bénéficiaire Pôle Santé",
      project: "Caravane Santé & Soins Gratuits",
      quote: "Je souffrais d'hypertension sans pouvoir payer la consultation ni les médicaments. La caravane médicale de la fondation m'a prise en charge gratuitement et m'a fourni un traitement complet pour 3 mois.",
      impactBadge: "Accès aux Soins"
    }
  ],
  LN: [
    {
      id: 1,
      role: "Mama ya bana 3 & Motongi bilamba",
      project: "Bokonzi ya Basi",
      quote: "Na lisungi ya kelasi ya kotonga mpe masini bapesaki ngai, nafungoli atelier na ngai na Mont-Ngafula. Lelo oyo nazali kofuta minerval ya bana na ngai moko na esengo.",
      impactBadge: "Bokonzi ya Mbongo"
    },
    {
      id: 2,
      role: "Mwana kelasi ya 6e primaire",
      project: "Bisaleli ya Kelasi",
      quote: "Liboso ya lisungi ya fondation, nazalaki na saki te mpo na kokende kelasi. Lelo oyo nazali moto ya liboso na kelasi mpo na bakaye bapesaki ngai !",
      impactBadge: "Bipale ya Kelasi"
    },
    {
      id: 3,
      role: "Motekisi ya ndunda",
      project: "Mungwa & Lokumu",
      quote: "Ntango mayi etondaki na ndako na biso, tobungisaki biloko nyonso. Fufu mpe mafuta fondation epesaki biso ebikisaki libota na ngai na nzala.",
      impactBadge: "Bilei ya Mbangu"
    },
    {
      id: 4,
      role: "Bénéficiaire ya Monganga",
      project: "Bonganga ya Ofeli",
      quote: "Nazalaki na maladi ya kilo kasi mbongo ya monganga ezalaki te. Fondation esalisaki ngai ofele mpe epesaki ngai kisi ya basanza misato.",
      impactBadge: "Monganga ya Ofele"
    }
  ],
  SW: [
    {
      id: 1,
      role: "Mama wa watoto 3 & Mshonaji",
      project: "Uwezeshaji Wanawake",
      quote: "Kupitia mafunzo ya ushonaji na cherehani niliyopewa na shirika, nilifungua karakana yangu Mont-Ngafula. Sasa naweza kuwalipia watoto wangu ada ya shule bila kumtegemea mtu.",
      impactBadge: "Uhuru wa Kifedha"
    },
    {
      id: 2,
      role: "Mwanafunzi wa Darasa la 6",
      project: "Vifaa vya Shule",
      quote: "Kabla ya msaada wa shirika, sikuwa na mkoba wala madaftari. Vifaa hivi vilinipa ari ya kusoma na sasa ninaongoza darasani kwangu !",
      impactBadge: "Kufanikiwa Shuleni"
    },
    {
      id: 3,
      role: "Muuzaji wa mbogamboga",
      project: "Tabasamu & Heshima",
      quote: "Wakati mafuriko yalipoharibu nyumba zetu, tulipoteza kila kitu. Vifurushi vya chakula vya shirika viliokoa familia yangu kutoka kwenye janga kuu.",
      impactBadge: "Chakula cha Dharura"
    },
    {
      id: 4,
      role: "Mgonjwa aliyepona",
      project: "Matibabu ya Bure",
      quote: "Nilikuwa na shinikizo kubwa la damu bila uwezo wa kununua dawa. Madaktari wa shirika walinitibu bure na kunipa dawa za miezi mitatu.",
      impactBadge: "Huduma za Bure"
    }
  ],
  KG: [
    {
      id: 1,
      role: "Mama ya bana 3 & Mutungi bilele",
      project: "Ngolo ya Bamama",
      quote: "Na lusadisu ya malongi ya kutunga bilele ti masini yina ba pesaka mono, mono kangulaka atelier na Mont-Ngafula. Bubu yayi mono ke futaka nzo-nkanda ya bana na mono.",
      impactBadge: "Mbongo ya Kudisadisa"
    },
    {
      id: 2,
      role: "Mwana-nkanda ya 6e primaire",
      project: "Bima ya Nzo-Nkanda",
      quote: "Liboso ya lusadisu ya fondation, mono vandaka ve na saki ti mikanda. Bima yayi pesaka mono kyese mpe bubu mono kele ya ntete na nzo-nkanda !",
      impactBadge: "Kununga na Kelasi"
    },
    {
      id: 3,
      role: "Mutekisi ndunda",
      project: "Mungwa ti Lukumu",
      quote: "Ntangu masa ya mvula bebisaka bima na beto yonso, fufu ti mafuta yina fondation pesaka beto sadisaka dibuta na mono kibeni.",
      impactBadge: "Madia ya Nswalu"
    },
    {
      id: 4,
      role: "Mubefo ya Mavimpi",
      project: "Monganga ya Ofandi",
      quote: "Mono vandaka ti mpasi ya tansio kasi mbongo ya nkisi vandaka ve. Fondation sadisaka mono ya ofandi ti pesaka mono nkisi ya ngonda tatu.",
      impactBadge: "Mavimpi ya Ofandi"
    }
  ],
  EN: [
    {
      id: 1,
      role: "Mother of 3 & Tailor",
      project: "Women Empowerment",
      quote: "Thanks to the tailoring apprenticeship and starter sewing kit provided by the foundation, I launched my own shop in Mont-Ngafula. Today, I comfortably cover my children's tuition fees without depending on anyone.",
      impactBadge: "Financial Autonomy"
    },
    {
      id: 2,
      role: "6th Grade Primary Student",
      project: "School Kits for Orphans",
      quote: "Before Bien Vivre Ensemble stepped in, I had neither bag nor notebooks. The kit rekindled my joy for learning, and I am now among the top students in my class!",
      impactBadge: "Academic Excellence"
    },
    {
      id: 3,
      role: "Market Produce Vendor",
      project: "Operation Smile & Dignity",
      quote: "During the severe flash floods in our neighborhood, we lost everything. The emergency food boxes and sanitation packs supplied by the team saved our household from utter despair.",
      impactBadge: "Emergency Relief"
    },
    {
      id: 4,
      role: "Free Health Clinic Patient",
      project: "Free Healthcare Caravan",
      quote: "I was suffering from severe hypertension with no funds for consultations or pharmaceuticals. The medical caravan cared for me free of charge and supplied a complete 3-month treatment.",
      impactBadge: "Healthcare Access"
    }
  ],
  ES: [
    {
      id: 1,
      role: "Madre de 3 hijos y Modista",
      project: "Empoderamiento Mujeres",
      quote: "Gracias a la formación en costura y la máquina entregada por la fundación, abrí mi propio taller en Mont-Ngafula. Hoy cubro sola los gastos escolares de mis hijos con total independencia.",
      impactBadge: "Independencia Económica"
    },
    {
      id: 2,
      role: "Alumno de 6º Primaria",
      project: "Kits Escolares para Huérfanos",
      quote: "Antes de la ayuda de la fundación, no tenía mochila ni cuadernos. El kit me devolvió las ganas de estudiar y ¡ahora estoy entre los mejores de mi clase!",
      impactBadge: "Éxito Escolar"
    },
    {
      id: 3,
      role: "Vendedora de verduras",
      project: "Operación Sonrisa & Dignidad",
      quote: "Durante las inundaciones perdimos todo. Los víveres de emergencia y los artículos de higiene entregados por la fundación salvaron a mi familia de una situación desesperada.",
      impactBadge: "Auxilio Alimentario"
    },
    {
      id: 4,
      role: "Paciente de la Caravana Médica",
      project: "Caravana Médica Gratuita",
      quote: "Padecía hipertensión sin medios para pagar la consulta ni los fármacos. La clínica móvil me atendió gratuitamente y me facilitó medicación completa para 3 meses.",
      impactBadge: "Acceso a la Salud"
    }
  ],
  PT: [
    {
      id: 1,
      role: "Mãe de 3 filhos e Costureira",
      project: "Empoderamento Feminino",
      quote: "Graças à formação em costura e à máquina oferecida pela fundação, abri a minha própria oficina em Mont-Ngafula. Hoje sustento os meus filhos e pago as suas propinas escolares com orgulho.",
      impactBadge: "Autonomia Financeira"
    },
    {
      id: 2,
      role: "Aluno do 6º Ano Primário",
      project: "Kits Escolares para Órfãos",
      quote: "Antes da ajuda da fundação, não tinha mochila nem cadernos. Este kit devolveu-me o gosto pelo estudo e hoje sou dos melhores alunos da minha turma!",
      impactBadge: "Sucesso Escolar"
    },
    {
      id: 3,
      role: "Vendedora no mercado",
      project: "Operação Sorriso & Dignidade",
      quote: "Durante as cheias que assolaram o nosso bairro, perdemos praticamente tudo. As cestas de alimentos de emergência salvaram a minha família da fome e do desalento.",
      impactBadge: "Socorro Alimentar"
    },
    {
      id: 4,
      role: "Paciente Atendida no Polo de Saúde",
      project: "Caravana de Saúde Gratuita",
      quote: "Sofria de hipertensão grave sem dinheiro para consultas nem remédios. A equipa médica atendeu-me com carinho e garantiu medicação gratuita para 3 meses.",
      impactBadge: "Acesso à Saúde"
    }
  ],
  ZH: [
    {
      id: 1,
      role: "3个孩子的单亲母亲、裁缝铺店主",
      project: "妇女赋权与生计工程",
      quote: "多亏了基金会资助的缝纫技能培训和开业缝纫机，我在恩加夫拉山开办了自己的小店。现在我能靠双手支付孩子们的学费和口粮，拥有了从未有过的自豪！",
      impactBadge: "经济自立自强"
    },
    {
      id: 2,
      role: "小学六年级学生",
      project: "孤儿开学文具爱心包",
      quote: "在得到基金会援助前，我连一个书包和新本子都没有。崭新的文具让我重新爱上了学习，在上学期期末考试中，我考进了班级前五名！",
      impactBadge: "学业优异成就"
    },
    {
      id: 3,
      role: "集市蔬菜摊贩",
      project: "“微笑与尊严”救灾工程",
      quote: "社区内涝淹没了我们的棚屋，家里颗粒无存。基金会志愿者送来的大袋玉米面和食用油，在我们最绝望的时候拯救了全家人的生计。",
      impactBadge: "紧急粮食守护"
    },
    {
      id: 4,
      role: "义诊受助居民",
      project: "社区巡回免费医疗",
      quote: "我长期受高血压折磨，却根本看不起私立诊所。基金会的流动义诊不仅免费给我做了全身体检，还免费赠送了我整整3个月的降压药。",
      impactBadge: "生命健康护航"
    }
  ]
};

// ==========================================
// TRANSLATED PARTNERS
// ==========================================

export interface TranslatedPartner {
  id: number;
  category: string;
  contribution: string;
  badge: string;
}

export const TRANSLATED_PARTNERS: Record<SupportedLanguage, TranslatedPartner[]> = {
  FR: [
    { id: 1, category: "Secteur Bancaire", contribution: "Co-financement des micro-crédits et ateliers d'autonomisation des femmes.", badge: "Partenaire RSE Majeur" },
    { id: 2, category: "Télécom & Mobile Money", contribution: "Dotation en connectivité, smartphones terrain et frais de transaction M-Pesa offerts.", badge: "Partenaire Connectivité" },
    { id: 3, category: "Santé & Pharmaceutique", contribution: "Fourniture mensuelle de médicaments essentiels pour les caravanes santé gratuites.", badge: "Soutien Médical" },
    { id: 4, category: "Entreprise Locale", contribution: "Soutien logistique, camionnage et fourniture d'eau potable lors des distributions.", badge: "Logistique & Eau" },
    { id: 5, category: "Secteur Financier", contribution: "Parrainage de 150 kits scolaires complets pour orphelins à Kimbanseke.", badge: "Action Éducation" },
    { id: 6, category: "ONG & Institutionnel", contribution: "Accompagnement technique pour la protection de l'enfance et l'alphabétisation.", badge: "Appui Institutionnel" }
  ],
  LN: [
    { id: 1, category: "Mabongi ya Mbongo", contribution: "Kopesa mbongo ya mike mpe kofuta biteyelo ya basi.", badge: "Mopanzi Lisungi Monene" },
    { id: 2, category: "Telefoni & Mobile Money", contribution: "Kopesa ba telefone mpe ofele ya kofuta na M-Pesa.", badge: "Lisungi ya Reso" },
    { id: 3, category: "Monganga & Kisi", contribution: "Kopesa kisi ya ofele sanza na sanza mpo na bokono na Kinshasa.", badge: "Lisungi ya Monganga" },
    { id: 4, category: "Kompanyi ya Mboka", contribution: "Kopesa mituka mpe mayi ya peto ntango ya kokabola biloko.", badge: "Mituka & Mayi" },
    { id: 5, category: "Ebongiseli ya Mbongo", contribution: "Kofuta bisaleli ya kelasi 150 mpo na bana bitike na Kimbanseke.", badge: "Lisungi ya Kelasi" },
    { id: 6, category: "ONG ya Mokili Mobimba", contribution: "Kopesa toli mpe mayele mpo na kobatela bana mpe koteya kotanga.", badge: "Lisungi ya Leta" }
  ],
  SW: [
    { id: 1, category: "Sekta ya Benki", contribution: "Kufadhili mikopo midogo na warsha za uwezeshaji wanawake.", badge: "Mshirika Mkuu wa CSR" },
    { id: 2, category: "Mawasiliano ya Simu", contribution: "Kutoa simu za mkononi, mtandao na kutoza bure miamala ya M-Pesa.", badge: "Mshirika wa Mtandao" },
    { id: 3, category: "Afya & Dawa", contribution: "Ugavi wa kila mwezi wa dawa muhimu za matibabu ya bure.", badge: "Msaada wa Kimatibabu" },
    { id: 4, category: "Kampuni ya Ndani", contribution: "Msaada wa usafirishaji kwa malori na maji safi wakati wa kugawa misaada.", badge: "Usafirishaji na Maji" },
    { id: 5, category: "Sekta ya Fedha", contribution: "Ufadhili wa vifaa vya shule 150 kwa mayatima Kimbanseke.", badge: "Msaada wa Elimu" },
    { id: 6, category: "Mashirika ya Kimataifa", contribution: "Mwongozo wa kiufundi kuhusu ulinzi wa watoto na elimu.", badge: "Msaada wa Kitaasisi" }
  ],
  KG: [
    { id: 1, category: "Sektere ya Banque", contribution: "Kupesa mbongo ya kufungula bisalu ya bamama.", badge: "Mupangi Lisungi Monene" },
    { id: 2, category: "Telefoni & Mobile Money", contribution: "Kupesa batelefoni ti M-Pesa ya ofandi.", badge: "Lisungi ya Reso" },
    { id: 3, category: "Mavimpi ti Nkisi", contribution: "Kupesa nkisi ya ofandi ngonda na ngonda samu na babefo.", badge: "Lisungi ya Mavimpi" },
    { id: 4, category: "Kompani ya Bwala", contribution: "Kupesa mituka ti masa ya bunkete ntangu ya kukaba bima.", badge: "Mituka ti Masa" },
    { id: 5, category: "Sektere ya Mbongo", contribution: "Kufutila bana nzenzi 150 bima ya nzo-nkanda na Kimbanseke.", badge: "Lisungi ya Nzo-Nkanda" },
    { id: 6, category: "ONG ya Nene", contribution: "Kupesa mayele samu na kutanina bana ti kulonga bau.", badge: "Maboko ya Leta" }
  ],
  EN: [
    { id: 1, category: "Banking Sector", contribution: "Co-financing micro-credit seed funds and vocational workshops for women.", badge: "Major CSR Partner" },
    { id: 2, category: "Telecom & Mobile Money", contribution: "Field connectivity smartphones and waived transaction fees on M-Pesa.", badge: "Connectivity Partner" },
    { id: 3, category: "Health & Pharma", contribution: "Monthly supply of certified essential pharmaceuticals for mobile caravans.", badge: "Medical Partner" },
    { id: 4, category: "Local Enterprise", contribution: "Heavy trucking logistics, hauling and clean water pallets during distributions.", badge: "Logistics & Water" },
    { id: 5, category: "Financial Sector", contribution: "Full sponsorship of 150 academic supply kits for Kimbanseke orphans.", badge: "Education Champion" },
    { id: 6, category: "NGO & Institutional", contribution: "Technical advisory on child protection, trauma recovery and literacy.", badge: "Institutional Partner" }
  ],
  ES: [
    { id: 1, category: "Sector Bancario", contribution: "Cofinanciación de microcréditos y talleres de capacitación para mujeres.", badge: "Socio RSC Principal" },
    { id: 2, category: "Telecomunicaciones", contribution: "Equipamiento móvil para brigadas y tarifas gratuitas en transferencias.", badge: "Socio de Conectividad" },
    { id: 3, category: "Salud y Farmacia", contribution: "Suministro mensual de medicamentos esenciales para las brigadas de salud.", badge: "Apoyo Médico" },
    { id: 4, category: "Empresa Local", contribution: "Transporte pesado en camiones y suministro de agua embotellada segura.", badge: "Logística y Agua" },
    { id: 5, category: "Sector Financiero", contribution: "Patrocinio directo de 150 kits escolares completos para huérfanos.", badge: "Acción Educativa" },
    { id: 6, category: "ONG Institucional", contribution: "Asesoramiento técnico en protección infantil y programas educativos.", badge: "Apoyo Institucional" }
  ],
  PT: [
    { id: 1, category: "Setor Bancário", contribution: "Cofinanciamento de microcréditos e ateliês de capacitação feminina.", badge: "Parceiro RSE Principal" },
    { id: 2, category: "Telecomunicações", contribution: "Conectividade de dados móveis e isenção de taxas nas doações por telemóvel.", badge: "Parceiro Conectividade" },
    { id: 3, category: "Saúde e Farmacêutica", contribution: "Abastecimento mensal de medicamentos essenciais para as caravanas gratuitas.", badge: "Apoio Médico" },
    { id: 4, category: "Empresa Local", contribution: "Camiões de grande porte para transporte de cargas e fardos de água mineral.", badge: "Logística & Água" },
    { id: 5, category: "Setor Financeiro", contribution: "Patrocínio integral de 150 kits de material escolar para órfãos em Kimbanseke.", badge: "Ação de Educação" },
    { id: 6, category: "ONG Institucional", contribution: "Acompanhamento técnico e metodológico em direitos da criança e alfabetização.", badge: "Apoio Institucional" }
  ],
  ZH: [
    { id: 1, category: "银行金融机构", contribution: "联合出资支持妇女自立微型小额扶持基金与创业手工坊。", badge: "核心企业社会责任伙伴" },
    { id: 2, category: "电信与移动货币", contribution: "为一线救援人员配备智能手机与流量卡，减免移动善款转账手续费。", badge: "数字化通信伙伴" },
    { id: 3, category: "医药医疗企业", contribution: "按月足额捐赠流动爱心诊疗车急需的抗生素及慢病基础处方药。", badge: "关键医疗物资赞助" },
    { id: 4, category: "本土龙头企业", contribution: "提供重型运输卡车车队保障与灾区现场成批清洁瓶装饮用水支持。", badge: "物流运力与水源支持" },
    { id: 5, category: "金融投资机构", contribution: "全额资助金班塞克地区150名贫困孤儿新学年整套教材文具大礼包。", badge: "金牌教育助学使者" },
    { id: 6, category: "国际发展合作机构", contribution: "提供受虐儿童心理疏导、权益保护及基础识字教学专业技术指导。", badge: "机构级战略协作方" }
  ]
};

// ==========================================
// TRANSLATED FAQS
// ==========================================

export interface TranslatedFaq {
  q: string;
  a: string;
}

export const TRANSLATED_FAQS: Record<SupportedLanguage, TranslatedFaq[]> = {
  FR: [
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
  ],
  LN: [
    {
      q: "Ndenge nini mbongo ya kaba esalelamaka na fondation ?",
      a: "85% ya mbongo ya kaba ekendaka mbala moko na biloko ya bilei, biteyelo ya bana mpe mateya ya basi na mabele. 10% ezali mpo na mituka mpe 5% mpo na maladi ya mbalakaka."
    },
    {
      q: "Nakoki kopesa bilamba to bilei lokola kaba ?",
      a: "Iyo mpenza ! Okoki komeme bilamba, saki ya loso, babuku to masini ya kotonga na biro na biso na Gombe, Kinshasa."
    },
    {
      q: "Lolenge nini ya kofuta ezali ?",
      a: "Tondimaka Mobile Money nyonso ya RDC (Vodacom M-Pesa, Orange Money, Airtel Money, Africell) mpe ba carte Visa to Mastercard ya mikili nyonso."
    },
    {
      q: "Ndenge nini nakoki kokoma mosali ya bolingo (volontaire) ?",
      a: "Tondisa formulaire na eteni ya Contact. Ekipi na biso ekobenga yo na boumeli ya mikolo mibale mpo na kopesa yo boyei malamu."
    }
  ],
  SW: [
    {
      q: "Je, michango inayopokewa inatumiwaje ?",
      a: "Asilimia 85 ya michango inaenda moja kwa moja kwenye chakula, vifaa vya shule na mafunzo uwanjani. Asilimia 10 ni ya usafiri Kinshasa na 5% kwa dharura za afya."
    },
    {
      q: "Je, naweza kutoa msaada wa vitu (nguo, chakula, vitabu) ?",
      a: "Ndiyo hakika ! Unaweza kuleta magunia ya mchele, vitabu, nguo au cherehani moja kwa moja ofisini kwetu Gombe, Kinshasa."
    },
    {
      q: "Njia gani za malipo zinakubalika ?",
      a: "Tunapokea mitandao yote ya simu DRC (M-Pesa, Orange Money, Airtel, Africell) pamoja na kadi za benki (Visa, Mastercard)."
    },
    {
      q: "Jinsi ya kuwa mfanyakazi wa kujitolea uwanjani ?",
      a: "Jaza fomu katika sehemu ya Mawasiliano. Timu yetu itawasiliana nawe ndani ya saa 48 kwa maelezo zaidi."
    }
  ],
  KG: [
    {
      q: "Inki mutindu mbongo ya makaba ke salilamaka ?",
      a: "85% ya mbongo ke kwendaka mbala mosi na madia, bima ya nzo-nkanda ti malongi ya bamama. 10% samu na mituka ti 5% samu na mpasi ya mavimpi."
    },
    {
      q: "Mono lenda pesa bilele to madia lokola kaba ?",
      a: "Ee kibeni ! Nge lenda nata loso, mikanda, bilele to masini ya kutunga na biro na beto na Gombe, Kinshasa."
    },
    {
      q: "Banzila ya kufuta kele yina wapi ?",
      a: "Beto ke ndimaka Mobile Money yonso ya DRC (M-Pesa, Orange Money, Airtel, Africell) ti ba carte Visa ya mikili yonso."
    },
    {
      q: "Inki mutindu mono lenda kuma nsadi ya luzolo ?",
      a: "Sonika nkumbu na nge na kisika ya Kutana. Ekipi na beto ta binga nge na bilumbu zole."
    }
  ],
  EN: [
    {
      q: "How are foundation donations allocated and audited?",
      a: "85% of all donations go straight to field relief, emergency food parcels, orphan kits and sewing workshops. 10% covers Kinshasa transit logistics and 5% is preserved for life-threatening medical emergencies."
    },
    {
      q: "Can I donate physical items (clothing, rice bags, books)?",
      a: "Yes, absolutely! You can schedule a drop-off of school books, rice bags, gently used garments or sewing machines directly at our central bureau in Gombe, Kinshasa."
    },
    {
      q: "Which payment channels are supported?",
      a: "We accept all DRC Mobile Money carriers (Vodacom M-Pesa, Orange Money, Airtel Money, Africell), major international credit cards (Visa, Mastercard), as well as direct wire transfers."
    },
    {
      q: "How can I join as an on-the-ground volunteer?",
      a: "Simply complete the application on our Contact/Volunteer page. Our coordination staff will get back to you within 48 hours for an onboarding conversation."
    }
  ],
  ES: [
    {
      q: "¿Cómo se utilizan y auditan las donaciones recibidas?",
      a: "El 85% de las donaciones se destina directamente al auxilio de urgencia, alimentación, kits escolares y talleres. El 10% cubre la logística en Kinshasa y el 5% se reserva para emergencias sanitarias graves."
    },
    {
      q: "¿Puedo realizar donaciones en especie (ropa, comida, libros)?",
      a: "¡Sí, por supuesto! Puede coordinar una entrega de material escolar, sacos de arroz, ropa o máquinas de coser en nuestra sede de Gombe, Kinshasa."
    },
    {
      q: "¿Qué medios de pago se encuentran disponibles?",
      a: "Aceptamos pagos móviles locales de RDC (M-Pesa, Orange Money, Airtel, Africell), tarjetas bancarias internacionales (Visa, Mastercard) y transferencias bancarias."
    },
    {
      q: "¿Cómo puedo unirme como voluntario en el terreno?",
      a: "Complete el formulario en la pestaña de Contacto. Nuestro equipo se comunicará con usted en menos de 48 horas para darle la bienvenida."
    }
  ],
  PT: [
    {
      q: "Como são geridas e aplicadas as doações recebidas?",
      a: "85% de todas as doações financiam diretamente o socorro alimentar, kits escolares e ateliês de formação. 10% destinam-se à logística em Kinshasa e 5% a urgências médicas críticas."
    },
    {
      q: "Posso fazer doações em géneros (roupa, alimentos, livros)?",
      a: "Sim, sem dúvida! Pode agendar a entrega de bens escolares, sacos de arroz, vestuário ou máquinas de costura no nosso escritório central na Gombe, Kinshasa."
    },
    {
      q: "Quais são os meios de pagamento disponíveis?",
      a: "Aceitamos todos os operadores de Mobile Money da RDC (M-Pesa, Orange Money, Airtel, Africell), cartões internacionais (Visa, Mastercard) e transferências bancárias."
    },
    {
      q: "Como posso tornar-me voluntário no terreno?",
      a: "Basta preencher o formulário na página de Contacto. A nossa equipa de coordenação entrará em contacto em 48 horas para a sessão de boas-vindas."
    }
  ],
  ZH: [
    {
      q: "基金会筹集到的每一笔爱心善款如何使用与审计？",
      a: "85%的款项直接用于一线粮食急救包、孤儿开学礼包、妇女缝纫实训；10%用于金沙萨各区间的物资货运与物流；5%专项留存作为危重突发医疗急救应急金。"
    },
    {
      q: "我可以捐赠实物（如衣服、大米、课本、缝纫设备）吗？",
      a: "完全可以！您可以随时联系我们，将成袋大米、儿童课外读物、干净衣物或二手缝纫设备直接送至我们位于金沙萨贡贝区（Gombe）的爱心物资接收中心。"
    },
    {
      q: "平台支持哪些付款结算方式？",
      a: "全面支持刚果金主流移动支付（Vodacom M-Pesa、Orange Money、Airtel Money、Africell），支持国际主流信用卡（Visa、Mastercard）及银行直接电汇。"
    },
    {
      q: "如何申请加入基金会成为一线志愿者？",
      a: "请在“联系我们”页面填写志愿者意向表，我们的项目协调员将在48小时内与您取得联系，安排线上沟通与一线岗位培训。"
    }
  ]
};

export interface ExtraCopy {
  mapBadge: string;
  mapTitle: string;
  mapHint: string;
  financialTitle: string;
  financialDirect: string;
  financialLogistics: string;
  financialEmergency: string;
  contactBadge: string;
  contactTitle: string;
  contactHeadquarters: string;
  contactAddress: string;
  contactWhatsappBtn: string;
  contactFormTitle: string;
  contactNameLabel: string;
  contactContactLabel: string;
  contactSubjectLabel: string;
  contactSubjectVolunteer: string;
  contactSubjectCorporate: string;
  contactSubjectInKind: string;
  contactSubjectGeneral: string;
  contactMessagePlaceholder: string;
  contactSendBtn: string;
  contactToastSuccess: string;
  donationModalTitle: string;
  donationTargetLabel: string;
  donationGeneralFund: string;
  donationOneTime: string;
  donationMonthly: string;
  donationSelectAmount: string;
  donationCustomAmountPlaceholder: string;
  donationMethodLabel: string;
  donationNamePlaceholder: string;
  donationConfirmInKind: string;
  donationValidateAmount: string;
  donationThankYou: string;
  donationSuccessRecorded: string;
  donationSuccessProcessed: string;
  donationSendWhatsApp: string;
  donationClose: string;
  receiptSentWhatsApp: string;
  quickDonateTooltip: string;
}

export const EXTRA_TRANSLATIONS: Record<SupportedLanguage, ExtraCopy> = {
  FR: {
    mapBadge: "Cartographie du Terrain",
    mapTitle: "Nos Points d'Intervention à Kinshasa",
    mapHint: "Survolez ou cliquez sur les repères de la carte pour découvrir nos actions locales",
    financialTitle: "Répartition Financière des Fonds",
    financialDirect: "Actions Directes sur le Terrain (Nourriture, Kits, Soins)",
    financialLogistics: "Logistique & Transport local à Kinshasa",
    financialEmergency: "Réserve d'Urgence Humanitaire",
    contactBadge: "Rejoignez-nous",
    contactTitle: "Contact & Volontariat",
    contactHeadquarters: "Siège de la Fondation",
    contactAddress: "Avenue de la Justice, Commune de la Gombe, Kinshasa, République Démocratique du Congo",
    contactWhatsappBtn: "Discuter sur WhatsApp Direct",
    contactFormTitle: "Formulaire de Contact / Volontariat",
    contactNameLabel: "Nom complet",
    contactContactLabel: "Email ou Téléphone WhatsApp",
    contactSubjectLabel: "Votre Objet",
    contactSubjectVolunteer: "Devenir bénévole sur le terrain à Kinshasa",
    contactSubjectCorporate: "Partenariat Entreprise / RSE",
    contactSubjectInKind: "Faire un don en nature (Vêtements, Matériel)",
    contactSubjectGeneral: "Autre question",
    contactMessagePlaceholder: "Présentez-vous ou décrivez votre projet...",
    contactSendBtn: "Envoyer mon Message",
    contactToastSuccess: "✉️ Message envoyé ! Nous vous recontacterons sous 24h.",
    donationModalTitle: "Faire un Don Sécurisé",
    donationTargetLabel: "Affectation du don",
    donationGeneralFund: "Fonds Général D'urgence (Tous les besoins)",
    donationOneTime: "Don Ponctuel",
    donationMonthly: "Don Mensuel ❤️",
    donationSelectAmount: "Choisissez le Montant (USD)",
    donationCustomAmountPlaceholder: "Autre montant sur mesure (USD)",
    donationMethodLabel: "Mode de Règlement",
    donationNamePlaceholder: "Votre Nom & Prénom",
    donationConfirmInKind: "Confirmer le Don en Nature",
    donationValidateAmount: "Valider le don de",
    donationThankYou: "Merci infiniment",
    donationSuccessRecorded: "Votre proposition de don en nature a été enregistrée avec succès.",
    donationSuccessProcessed: "Votre don a été initié avec succès.",
    donationSendWhatsApp: "Recevoir par WhatsApp",
    donationClose: "Fermer",
    receiptSentWhatsApp: "📱 Reçu envoyé sur votre WhatsApp !",
    quickDonateTooltip: "Faire un don rapide"
  },
  LN: {
    mapBadge: "Karte ya Mabele",
    mapTitle: "Bisika Biso Totiyaka Maboko na Kinshasa",
    mapHint: "Simbisa alama ya karte mpo omona misala ya esika yango",
    financialTitle: "Kabolama ya Mbongo ya Mabele",
    financialDirect: "Misala ya Mabele mbala moko (Bilei, Bilamba, Nkisi)",
    financialLogistics: "Kotambola ya Biloko mpe Mituka na Kinshasa",
    financialEmergency: "Mbongo ya kobomba mpo na Likama ya Pwasa",
    contactBadge: "Yaka elongo na biso",
    contactTitle: "Kosolola & Kopesa Makoki",
    contactHeadquarters: "Ndako Monene ya Fondation",
    contactAddress: "Balabala de la Justice, Gombe, Kinshasa, RDC",
    contactWhatsappBtn: "Solola mbala moko na WhatsApp",
    contactFormTitle: "Lopango ya Bokomi / Mosala ya Bolingo",
    contactNameLabel: "Kombo mobimba",
    contactContactLabel: "Email to Nimero ya WhatsApp",
    contactSubjectLabel: "Ntina ya kokoma",
    contactSubjectVolunteer: "Kozala mosungi ya bolingo na Kinshasa",
    contactSubjectCorporate: "Boyokani ya kompanyi / RSE",
    contactSubjectInKind: "Kopesa biloko (Bilamba, Mabuku, Bilei)",
    contactSubjectGeneral: "Motuna mosusu",
    contactMessagePlaceholder: "Yebisa biso nani yo to ndenge nini olingi kosunga...",
    contactSendBtn: "Tinda Nsango na Ngai",
    contactToastSuccess: "✉️ Nsango etindami ! Tokozongela yo sima ya mikolo mibale te.",
    donationModalTitle: "Pesá Likabo na Bokengi",
    donationTargetLabel: "Esika mbongo ekosala",
    donationGeneralFund: "Mbongo ya Pwasa ya Kinshasa (Mposa Nionso)",
    donationOneTime: "Likabo ya Mbala Moko",
    donationMonthly: "Likabo ya Sanza na Sanza ❤️",
    donationSelectAmount: "Pona Talo ya Mbongo (USD)",
    donationCustomAmountPlaceholder: "Talo mosusu olingi kopesa (USD)",
    donationMethodLabel: "Ndenge ya Kofuta",
    donationNamePlaceholder: "Kombo mpe Libota na yo",
    donationConfirmInKind: "Ndima Likabo ya Biloko",
    donationValidateAmount: "Ndima likabo ya",
    donationThankYou: "Melesi mingi na motema",
    donationSuccessRecorded: "Bopesi bwa yo bwa biloko boyambami malamu.",
    donationSuccessProcessed: "Likabo na yo litindami na bokengi mobimba.",
    donationSendWhatsApp: "Kozwa mokanda na WhatsApp",
    donationClose: "Kanga",
    receiptSentWhatsApp: "📱 Mokanda ya likabo etindami na WhatsApp na yo !",
    quickDonateTooltip: "Pesá likabo noki"
  },
  SW: {
    mapBadge: "Ramani ya Uwanjani",
    mapTitle: "Vituo Vyetu vya Kazi Mjini Kinshasa",
    mapHint: "Bofya au gusa alama za ramani kuona misaada yetu ya eneo hilo",
    financialTitle: "Mgawanyo wa Fedha na Michango",
    financialDirect: "Misaada ya Moja kwa Moja Uwanjani (Chakula, Dawa, Shule)",
    financialLogistics: "Gharama za Usafirishaji na Vifaa Kinshasa",
    financialEmergency: "Akiba Maalum ya Dharura za Kibinadamu",
    contactBadge: "Ungana Nasi",
    contactTitle: "Mawasiliano na Kujitolea",
    contactHeadquarters: "Ofisi Kuu ya Shirika",
    contactAddress: "Avenue de la Justice, Commune de la Gombe, Kinshasa, RDC",
    contactWhatsappBtn: "Zungumza Nasi Papo Hapo WhatsApp",
    contactFormTitle: "Fomu ya Mawasiliano na Kujitolea",
    contactNameLabel: "Jina Kamili",
    contactContactLabel: "Barua Pepe au Nambari ya WhatsApp",
    contactSubjectLabel: "Kusudi la Ujumbe",
    contactSubjectVolunteer: "Kujitolea kusaidia uwanjani Kinshasa",
    contactSubjectCorporate: "Ushirikiano wa Kampuni / RSE",
    contactSubjectInKind: "Kutoa msaada wa vitu (Nguo, Vyakula, Vifaa)",
    contactSubjectGeneral: "Swali lingine",
    contactMessagePlaceholder: "Jieleze au eleza jinsi ungependa kushirikiana nasi...",
    contactSendBtn: "Tuma Ujumbe Wangu",
    contactToastSuccess: "✉️ Ujumbe umetumwa! Tutakujibu ndani ya saa 24.",
    donationModalTitle: "Toa Mchango Salama",
    donationTargetLabel: "Lengo la Mchango",
    donationGeneralFund: "Mfuko Mkuu wa Dharura (Mahitaji Yote)",
    donationOneTime: "Mchango wa Mara Moja",
    donationMonthly: "Mchango wa Kila Mwezi ❤️",
    donationSelectAmount: "Chagua Kiasi cha Mchango (USD)",
    donationCustomAmountPlaceholder: "Kiasi kingine (USD)",
    donationMethodLabel: "Njia ya Malipo",
    donationNamePlaceholder: "Jina Lako Kamili",
    donationConfirmInKind: "Thibitisha Mchango wa Vitu",
    donationValidateAmount: "Thibitisha mchango wa",
    donationThankYou: "Asante Sana Kutoka Moyoni",
    donationSuccessRecorded: "Ahadi yako ya kutoa msaada wa vitu imerekodiwa kwa mafanikio.",
    donationSuccessProcessed: "Mchango wako umekamilika salama kabisa.",
    donationSendWhatsApp: "Pokea Risiti kwenye WhatsApp",
    donationClose: "Funga",
    receiptSentWhatsApp: "📱 Risiti imetumwa kwenye WhatsApp yako!",
    quickDonateTooltip: "Toa mchango wa haraka"
  },
  KG: {
    mapBadge: "Karte ya Bisalu",
    mapTitle: "Bisika Beto Kesadisaka na Kinshasa",
    mapHint: "Tula kikesa na bidimbu ya karte samu na kumona bisalu ya beto",
    financialTitle: "Kabula ya Mbongo ya Lusadisu",
    financialDirect: "Bisalu ya kieleka na nsi (Madia, Bilamba, Lunzitu)",
    financialLogistics: "Kunata bima mpe ba motuka na Kinshasa",
    financialEmergency: "Mbongo ya kubumba samu na bampasi ya kintulumukina",
    contactBadge: "Kutana na Beto",
    contactTitle: "Solula na Beto & Kudipesa",
    contactHeadquarters: "Yinsi ya Fondation",
    contactAddress: "Avenue de la Justice, Commune de la Gombe, Kinshasa, RDC",
    contactWhatsappBtn: "Tubila beto mbala mosi na WhatsApp",
    contactFormTitle: "Mukanda ya sonika samu na kusolula to kusadisa",
    contactNameLabel: "Nkumbu ya mvimba",
    contactContactLabel: "Email to nimero ya WhatsApp",
    contactSubjectLabel: "Kikuma ya mukanda",
    contactSubjectVolunteer: "Kukuma musadisi ya luzolo na Kinshasa",
    contactSubjectCorporate: "Kuvukana ya ba kompani / RSE",
    contactSubjectInKind: "Kupesa biloko (Madia, Bilamba, Bima ya nzo-nkanda)",
    contactSubjectGeneral: "Kiuvu yankaka",
    contactMessagePlaceholder: "Zabisa beto nkumbu na nge to mutindu nge zola kusadisa...",
    contactSendBtn: "Tinda Nsangu na Mono",
    contactToastSuccess: "✉️ Nsangu metindama ! Beto tavutukila nge nswalu.",
    donationModalTitle: "Pesa Lusadisu na Lutaninu",
    donationTargetLabel: "Kikuma ya mbongo",
    donationGeneralFund: "Kikwama ya Nsi ya Pasi (Bansinga Yonso)",
    donationOneTime: "Lusadisu ya Mbala Mosi",
    donationMonthly: "Lusadisu ya Ngonda na Ngonda ❤️",
    donationSelectAmount: "Pona Talu ya Mbongo (USD)",
    donationCustomAmountPlaceholder: "Talu yankaka (USD)",
    donationMethodLabel: "Mutindu ya Kufuta",
    donationNamePlaceholder: "Nkumbu na Nge ya Mvimba",
    donationConfirmInKind: "Ndimisa Lusadisu ya Bima",
    donationValidateAmount: "Ndimisa lusadisu ya",
    donationThankYou: "Mersi mingi na ntima",
    donationSuccessRecorded: "Lusadisu na nge ya bima mezabana mbote.",
    donationSuccessProcessed: "Lusadisu na nge mesalama na lutaninu ya mvimba.",
    donationSendWhatsApp: "Baka mukanda na WhatsApp",
    donationClose: "Kanga",
    receiptSentWhatsApp: "📱 Mukanda ya mbongo metindama na WhatsApp na nge !",
    quickDonateTooltip: "Pesa lusadisu nswalu"
  },
  EN: {
    mapBadge: "Field Operations Map",
    mapTitle: "Our Action & Relief Points in Kinshasa",
    mapHint: "Hover or click map pins to explore localized foundation projects",
    financialTitle: "Financial Fund Allocation Breakdown",
    financialDirect: "Direct Field Projects (Food Aid, School Kits, Medical Relief)",
    financialLogistics: "Local Kinshasa Fleet Transport & Warehousing",
    financialEmergency: "Humanitarian Crisis & Emergency Medical Reserve",
    contactBadge: "Join Our Cause",
    contactTitle: "Contact & Field Volunteering",
    contactHeadquarters: "Foundation Headquarters",
    contactAddress: "Avenue de la Justice, Gombe District, Kinshasa, DR Congo",
    contactWhatsappBtn: "Chat on Direct WhatsApp",
    contactFormTitle: "Contact & Volunteer Application Form",
    contactNameLabel: "Full Name",
    contactContactLabel: "Email or WhatsApp Phone Number",
    contactSubjectLabel: "Inquiry Purpose",
    contactSubjectVolunteer: "Become a field volunteer in Kinshasa",
    contactSubjectCorporate: "Corporate & CSR Partnership",
    contactSubjectInKind: "Donate physical goods (Food, Clothes, Books)",
    contactSubjectGeneral: "General question",
    contactMessagePlaceholder: "Introduce yourself or describe how you would like to help...",
    contactSendBtn: "Send My Message",
    contactToastSuccess: "✉️ Message sent successfully! We will get back to you within 24 hours.",
    donationModalTitle: "Make a Secure Online Donation",
    donationTargetLabel: "Select Initiative Target",
    donationGeneralFund: "General Emergency Fund (All Needs)",
    donationOneTime: "One-Time Gift",
    donationMonthly: "Monthly Giving ❤️",
    donationSelectAmount: "Choose Amount (USD)",
    donationCustomAmountPlaceholder: "Custom amount in USD",
    donationMethodLabel: "Payment Option",
    donationNamePlaceholder: "Your Full Name",
    donationConfirmInKind: "Confirm In-Kind Pledge",
    donationValidateAmount: "Confirm donation of",
    donationThankYou: "Thank you heartfeltly",
    donationSuccessRecorded: "Your in-kind donation pledge has been successfully registered.",
    donationSuccessProcessed: "Your donation has been safely initialized.",
    donationSendWhatsApp: "Receive WhatsApp Receipt",
    donationClose: "Close",
    receiptSentWhatsApp: "📱 Donation receipt sent to your WhatsApp!",
    quickDonateTooltip: "Quick donation"
  },
  ES: {
    mapBadge: "Mapa de Campo",
    mapTitle: "Nuestros Puntos de Acción en Kinshasa",
    mapHint: "Pase el cursor o haga clic en los marcadores para ver los proyectos locales",
    financialTitle: "Distribución Financiera de los Fondos",
    financialDirect: "Acción Directa en el Terreno (Comida, Kits Escolares, Salud)",
    financialLogistics: "Logística y Transporte Local en Kinshasa",
    financialEmergency: "Reserva Humanitaria para Emergencias Médicas",
    contactBadge: "Únete a Nosotros",
    contactTitle: "Contacto y Voluntariado",
    contactHeadquarters: "Sede de la Fundación",
    contactAddress: "Avenue de la Justice, Gombe, Kinshasa, República Democrática del Congo",
    contactWhatsappBtn: "Chatear por WhatsApp Directo",
    contactFormTitle: "Formulario de Contacto / Voluntariado",
    contactNameLabel: "Nombre completo",
    contactContactLabel: "Correo o Teléfono WhatsApp",
    contactSubjectLabel: "Asunto del Mensaje",
    contactSubjectVolunteer: "Ser voluntario de campo en Kinshasa",
    contactSubjectCorporate: "Alianza Empresarial / RSE",
    contactSubjectInKind: "Donar bienes físicos (Ropa, Alimentos, Libros)",
    contactSubjectGeneral: "Otra consulta",
    contactMessagePlaceholder: "Preséntate o describe en qué te gustaría colaborar...",
    contactSendBtn: "Enviar mi Mensaje",
    contactToastSuccess: "✉️ ¡Mensaje enviado! Nos pondremos en contacto en menos de 24h.",
    donationModalTitle: "Hacer una Donación Segura",
    donationTargetLabel: "Destino de los Fondos",
    donationGeneralFund: "Fondo General de Emergencia (Todas las causas)",
    donationOneTime: "Donación Puntual",
    donationMonthly: "Donación Mensual ❤️",
    donationSelectAmount: "Selecciona el Monto (USD)",
    donationCustomAmountPlaceholder: "Otro monto personalizado (USD)",
    donationMethodLabel: "Método de Pago",
    donationNamePlaceholder: "Tu Nombre y Apellidos",
    donationConfirmInKind: "Confirmar Donación en Especie",
    donationValidateAmount: "Confirmar donación de",
    donationThankYou: "Muchas gracias de corazón",
    donationSuccessRecorded: "Su compromiso de donación en especie ha sido registrado con éxito.",
    donationSuccessProcessed: "Su donación ha sido procesada de manera segura.",
    donationSendWhatsApp: "Recibir Recibo por WhatsApp",
    donationClose: "Cerrar",
    receiptSentWhatsApp: "📱 ¡Recibo oficial enviado a su WhatsApp!",
    quickDonateTooltip: "Hacer donación rápida"
  },
  PT: {
    mapBadge: "Mapeamento no Terreno",
    mapTitle: "Nossos Pontos de Intervenção em Kinshasa",
    mapHint: "Passe o cursor ou clique nos marcadores para explorar as ações locais",
    financialTitle: "Distribuição Financeira dos Fundos",
    financialDirect: "Ações Diretas no Terreno (Alimentação, Kits, Saúde)",
    financialLogistics: "Logística e Transporte Local em Kinshasa",
    financialEmergency: "Reserva de Emergência Humanitária",
    contactBadge: "Junte-se a Nós",
    contactTitle: "Contacto e Voluntariado",
    contactHeadquarters: "Sede da Fundação",
    contactAddress: "Avenue de la Justice, Commune de la Gombe, Kinshasa, RDC",
    contactWhatsappBtn: "Conversar no WhatsApp Direto",
    contactFormTitle: "Formulário de Contacto / Voluntariado",
    contactNameLabel: "Nome completo",
    contactContactLabel: "E-mail ou Telemóvel WhatsApp",
    contactSubjectLabel: "Assunto",
    contactSubjectVolunteer: "Tornar-se voluntário de terreno em Kinshasa",
    contactSubjectCorporate: "Parceria Corporativa / RSE",
    contactSubjectInKind: "Fazer doação em géneros (Alimentos, Vestuário)",
    contactSubjectGeneral: "Outra questão",
    contactMessagePlaceholder: "Apresente-se ou descreva como deseja contribuir...",
    contactSendBtn: "Enviar a Minha Mensagem",
    contactToastSuccess: "✉️ Mensagem enviada! Responderemos em menos de 24 horas.",
    donationModalTitle: "Fazer uma Doação Segura",
    donationTargetLabel: "Finalidade da Doação",
    donationGeneralFund: "Fundo Geral de Emergência (Todas as causas)",
    donationOneTime: "Doação Pontual",
    donationMonthly: "Doação Mensal ❤️",
    donationSelectAmount: "Escolha o Valor (USD)",
    donationCustomAmountPlaceholder: "Outro valor à medida (USD)",
    donationMethodLabel: "Método de Pagamento",
    donationNamePlaceholder: "O seu Nome e Apelido",
    donationConfirmInKind: "Confirmar Doação em Géneros",
    donationValidateAmount: "Confirmar doação de",
    donationThankYou: "Muito obrigado de coração",
    donationSuccessRecorded: "A sua proposta de doação em géneros foi registada com sucesso.",
    donationSuccessProcessed: "A sua doação foi processada com total segurança.",
    donationSendWhatsApp: "Receber Recibo no WhatsApp",
    donationClose: "Fechar",
    receiptSentWhatsApp: "📱 Recibo enviado para o seu WhatsApp!",
    quickDonateTooltip: "Fazer doação rápida"
  },
  ZH: {
    mapBadge: "实地援助地图",
    mapTitle: "我们在金沙萨的项目援助驻点",
    mapHint: "悬停或点击地图标记查看当地具体救助行动与受益家庭",
    financialTitle: "资金使用与支出明细",
    financialDirect: "一线实地直接救助（救济粮、助学包、医药）",
    financialLogistics: "金沙萨当地物资配送与干线物流",
    financialEmergency: "突发重大灾情与危重医疗应急储备",
    contactBadge: "加入我们",
    contactTitle: "联系我们与志愿者招募",
    contactHeadquarters: "基金会总部",
    contactAddress: "刚果民主共和国金沙萨市贡贝区司法大街（Avenue de la Justice, Gombe）",
    contactWhatsappBtn: "通过官方WhatsApp直接联络",
    contactFormTitle: "联系与志愿者申请表单",
    contactNameLabel: "您的姓名",
    contactContactLabel: "电子邮箱或WhatsApp手机号",
    contactSubjectLabel: "申请主题",
    contactSubjectVolunteer: "加入金沙萨一线义工志愿者团队",
    contactSubjectCorporate: "企业战略伙伴 / 企业社会责任CSR合作",
    contactSubjectInKind: "实物爱心物资捐助（衣物、粮食、图书文具）",
    contactSubjectGeneral: "其他业务咨询与合作",
    contactMessagePlaceholder: "请简要介绍您或说明您的参与意向...",
    contactSendBtn: "提交并发送留言",
    contactToastSuccess: "✉️ 留言已成功发送！我们将在24小时内与您联系。",
    donationModalTitle: "完成安全爱心捐款",
    donationTargetLabel: "捐赠资金定向项目",
    donationGeneralFund: "全域紧急人道救助综合基金（所有急需救助方向）",
    donationOneTime: "单次爱心捐助",
    donationMonthly: "每月定期捐助 ❤️",
    donationSelectAmount: "选择捐款金额 (USD)",
    donationCustomAmountPlaceholder: "自定义任意捐款金额 (USD)",
    donationMethodLabel: "结算支付方式",
    donationNamePlaceholder: "您的姓名 / 爱心称谓",
    donationConfirmInKind: "确认实物捐赠意向",
    donationValidateAmount: "确认捐赠",
    donationThankYou: "衷心感谢您的善举与大爱",
    donationSuccessRecorded: "您的实物爱心物资捐赠意向已成功登记！",
    donationSuccessProcessed: "您的爱心捐赠已安全提交并成功处理！",
    donationSendWhatsApp: "通过WhatsApp接收电子收据",
    donationClose: "关闭窗口",
    receiptSentWhatsApp: "📱 电子收据已发送至您的WhatsApp！",
    quickDonateTooltip: "快速爱心捐款"
  }
};
