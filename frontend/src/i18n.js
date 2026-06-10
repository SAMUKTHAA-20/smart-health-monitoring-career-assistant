import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: { translation: { "Dashboard": "Dashboard", "Trackers": "Habits & Trackers", "Chat": "AI Health Chat", "Scan": "Medical Records", "Water": "Water Intake", "Sleep": "Sleep Hours", "Steps": "Daily Steps", "Emergency": "Emergency Alert" } },
  ta: { translation: { "Dashboard": "முகப்பு", "Trackers": "பழக்கவழக்கம்", "Chat": "AI அரட்டை", "Scan": "மருத்துவ பதிவுகள்", "Water": "தண்ணீர்", "Sleep": "தூக்கம்", "Steps": "நடை", "Emergency": "அவசர உதவி" } },
  hi: { translation: { "Dashboard": "डैशबोर्ड", "Trackers": "आदतें ट्रैकर", "Chat": "एआई चैट", "Scan": "चिकित्सा रिकॉर्ड", "Water": "पानी", "Sleep": "नींद", "Steps": "कदम", "Emergency": "आपातकालीन" } },
  es: { translation: { "Dashboard": "Panel", "Trackers": "Hábitos y Rastreadores", "Chat": "Chat de IA de Salud", "Scan": "Registros Médicos", "Water": "Ingesta de Agua", "Sleep": "Horas de Sueño", "Steps": "Pasos Diarios", "Emergency": "Alerta de Emergencia" } },
  fr: { translation: { "Dashboard": "Tableau de Bord", "Trackers": "Habitudes et Suiveurs", "Chat": "Chat IA Santé", "Scan": "Dossiers Médicaux", "Water": "Consommation d'eau", "Sleep": "Heures de Sommeil", "Steps": "Pas Quotidiens", "Emergency": "Alerte d'Urgence" } },
  de: { translation: { "Dashboard": "Armaturenbrett", "Trackers": "Gewohnheiten & Tracker", "Chat": "KI-Gesundheits-Chat", "Scan": "Medizinische Unterlagen", "Water": "Wasseraufnahme", "Sleep": "Schlafstunden", "Steps": "Tägliche Schritte", "Emergency": "Notfallalarm" } },
  te: { translation: { "Dashboard": "డాష్‌బోర్డ్", "Trackers": "అలవాట్లు & ట్రాకర్లు", "Chat": "AI ఆరోగ్య చాట్", "Scan": "సామెడికల్ రికార్డ్‌లు", "Water": "నీరు", "Sleep": "నిద్ర", "Steps": "దశలు", "Emergency": "అత్యవసర హెచ్చరిక" } },
  ml: { translation: { "Dashboard": "ഡാഷ്ബോർഡ്", "Trackers": "ശീലങ്ങളും ട്രാക്കറുകളും", "Chat": "AI ആരോഗ്യ ചാറ്റ്", "Scan": "വെർച്വൽ സ്കാൻ", "Water": "വെള്ളം", "Sleep": "ഉറക്കം", "Steps": "ഘട്ടങ്ങൾ", "Emergency": "അടിയന്തര അലർട്ട്" } }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
