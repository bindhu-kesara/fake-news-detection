export type Language = "en" | "hi" | "te";

export const translations: Record<string, Record<Language, string>> = {
  // Nav
  "nav.home": { en: "Home", hi: "होम", te: "హోమ్" },
  "nav.chat": { en: "Chat", hi: "चैट", te: "చాట్" },
  "nav.analyze": { en: "Analyze Text", hi: "पाठ विश्लेषण", te: "వచన విశ్లేషణ" },
  "nav.image": { en: "Verify Image", hi: "छवि सत्यापन", te: "చిత్ర ధృవీకరణ" },
  "nav.dashboard": { en: "Dashboard", hi: "डैशबोर्ड", te: "డాష్‌బోర్డ్" },
  "nav.login": { en: "Log In", hi: "लॉग इन", te: "లాగిన్" },
  "nav.register": { en: "Sign Up", hi: "साइन अप", te: "సైన్ అప్" },

  // Landing
  "hero.title": { en: "Verify Before You Trust", hi: "विश्वास करने से पहले सत्यापित करें", te: "నమ్మకం పెట్టే ముందు ధృవీకరించండి" },
  "hero.subtitle": {
    en: "AI-powered fact-checking for text and images. Detect misinformation in seconds.",
    hi: "पाठ और छवियों के लिए AI-संचालित तथ्य-जांच। सेकंड में गलत सूचना का पता लगाएं।",
    te: "వచనం మరియు చిత్రాల కోసం AI-ఆధారిత వాస్తవ తనిఖీ. సెకన్లలో తప్పుడు సమాచారాన్ని గుర్తించండి.",
  },
  "hero.cta": { en: "Get Started", hi: "शुरू करें", te: "ప్రారంభించండి" },
  "hero.secondary": { en: "Learn More", hi: "और जानें", te: "మరింత తెలుసుకోండి" },

  // Features
  "features.chat.title": { en: "AI Chat Assistant", hi: "AI चैट सहायक", te: "AI చాట్ సహాయకుడు" },
  "features.chat.desc": {
    en: "Have a conversation with our AI to verify claims and get reliable information.",
    hi: "दावों को सत्यापित करने और विश्वसनीय जानकारी प्राप्त करने के लिए हमारे AI से बात करें।",
    te: "వాదనలను ధృవీకరించడానికి మరియు విశ్వసనీయ సమాచారం పొందడానికి మా AIతో మాట్లాడండి.",
  },
  "features.text.title": { en: "Text Analysis", hi: "पाठ विश्लेषण", te: "వచన విశ్లేషణ" },
  "features.text.desc": {
    en: "Paste any article or claim and get a detailed credibility report.",
    hi: "कोई भी लेख या दावा पेस्ट करें और विस्तृत विश्वसनीयता रिपोर्ट प्राप्त करें।",
    te: "ఏదైనా వ్యాసం లేదా వాదనను పేస్ట్ చేసి వివరమైన విశ్వసనీయత నివేదిక పొందండి.",
  },
  "features.image.title": { en: "Image Verification", hi: "छवि सत्यापन", te: "చిత్ర ధృవీకరణ" },
  "features.image.desc": {
    en: "Upload images to detect manipulations, deepfakes, and misleading visuals.",
    hi: "जोड़-तोड़, डीपफेक और भ्रामक दृश्यों का पता लगाने के लिए छवियां अपलोड करें।",
    te: "మార్పులు, డీప్‌ఫేక్‌లు మరియు తప్పుదారి పట్టించే దృశ్యాలను గుర్తించడానికి చిత్రాలను అప్‌లోడ్ చేయండి.",
  },

  // Pages
  "page.chat.title": { en: "Chat with VerifyAI", hi: "VerifyAI से चैट करें", te: "VerifyAIతో చాట్ చేయండి" },
  "page.chat.subtitle": { en: "Ask me anything about fact-checking", hi: "तथ्य-जांच के बारे में कुछ भी पूछें", te: "వాస్తవ తనిఖీ గురించి ఏదైనా అడగండి" },
  "page.chat.placeholder": { en: "Type your message...", hi: "अपना संदेश लिखें...", te: "మీ సందేశాన్ని టైప్ చేయండి..." },
  "page.chat.empty": { en: "Start a conversation with VerifyAI. Ask about any claim, news, or topic you want verified.", hi: "VerifyAI से बातचीत शुरू करें। किसी भी दावे, समाचार या विषय के बारे में पूछें।", te: "VerifyAIతో సంభాషణ ప్రారంభించండి. మీరు ధృవీకరించాలనుకునే ఏదైనా వాదన గురించి అడగండి." },
  "page.analyze.title": { en: "Analyze Text", hi: "पाठ का विश्लेषण करें", te: "వచనాన్ని విశ్లేషించండి" },
  "page.analyze.placeholder": { en: "Paste a news article, social media post, or any claim you want to verify...", hi: "कोई समाचार लेख, सोशल मीडिया पोस्ट, या कोई दावा पेस्ट करें...", te: "వార్తా కథనం, సోషల్ మీడియా పోస్ట్ లేదా మీరు ధృవీకరించాలనుకునే వాదనను పేస్ట్ చేయండి..." },
  "page.analyze.btn": { en: "Analyze", hi: "विश्लेषण करें", te: "విశ్లేషించండి" },
  "page.image.title": { en: "Verify Image", hi: "छवि सत्यापित करें", te: "చిత్రాన్ని ధృవీకరించండి" },
  "page.image.upload": { en: "Upload an image to verify", hi: "सत्यापित करने के लिए एक छवि अपलोड करें", te: "ధృవీకరించడానికి చిత్రాన్ని అప్‌లోడ్ చేయండి" },
  "page.dashboard.title": { en: "Dashboard", hi: "डैशबोर्ड", te: "డాష్‌బోర్డ్" },
  "page.dashboard.welcome": { en: "Welcome back! Your verification history will appear here.", hi: "वापस स्वागत है! आपका सत्यापन इतिहास यहां दिखाई देगा।", te: "తిరిగి స్వాగతం! మీ ధృవీకరణ చరిత్ర ఇక్కడ కనిపిస్తుంది." },
  "page.login.title": { en: "Log In", hi: "लॉग इन", te: "లాగిన్" },
  "page.register.title": { en: "Create Account", hi: "खाता बनाएं", te: "ఖాతా సృష్టించండి" },
  "form.email": { en: "Email", hi: "ईमेल", te: "ఇమెయిల్" },
  "form.password": { en: "Password", hi: "पासवर्ड", te: "పాస్‌వర్డ్" },
  "form.name": { en: "Full Name", hi: "पूरा नाम", te: "పూర్తి పేరు" },
  "form.submit": { en: "Submit", hi: "जमा करें", te: "సమర్పించండి" },
  "form.or": { en: "or", hi: "या", te: "లేదా" },
  "form.no_account": { en: "Don't have an account?", hi: "खाता नहीं है?", te: "ఖాతా లేదా?" },
  "form.have_account": { en: "Already have an account?", hi: "पहले से खाता है?", te: "ఇప్పటికే ఖాతా ఉందా?" },

  // Common
  "common.coming_soon": { en: "Coming Soon", hi: "जल्द आ रहा है", te: "త్వరలో వస్తుంది" },
  "common.app_name": { en: "VerifyAI", hi: "VerifyAI", te: "VerifyAI" },
};
