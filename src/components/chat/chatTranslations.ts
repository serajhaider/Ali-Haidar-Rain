// Versioned local UI copy for the public chat widget.
// All four language sets are complete. Translations (other than the English
// safety notice, which preserves the existing website wording and adds AI
// identity) are machine-drafted and flagged for fluent clinician/native review.

import type { ChatErrorCode } from '../../services/chatService';
import type { UiLanguage } from './chatSafety';

export const CHAT_I18N_VERSION = '2026-12-22.v1';
export const CHAT_TRANSLATION_REVIEW_STATUS =
  'Machine-drafted translations; fluent clinician/native-speaker review required before release.';

export interface ChatUiCopy {
  autoLanguage: string;
  languageNames: Record<UiLanguage, string>;
  languageLabel: string;
  launcherOpen: string;
  launcherClose: string;
  launcherTitle: string;
  panelLabel: string;
  title: string;
  aiBadge: string;
  subtitle: string;
  clearChat: string;
  closeChat: string;
  noticeAi: string;
  noticeScope: string;
  noticePersonal: string;
  noticeAppointment: string;
  noticeOr: string;
  noticeContact: string;
  noticeEmergency: string;
  emergencyNumber: string;
  noticeEmergencyTail: string;
  noticePrivacy: string;
  infoLabel: string;
  welcome: string;
  welcomeSubtext: string;
  quickActionsLabel: string;
  quickActionHealth: string;
  quickActionAbout: string;
  quickActionAppointment: string;
  quickActionArticles: string;
  quickActionAboutQuestion: string;
  suggestions: [string, string, string];
  suggestionsLabel: string;
  pending: string;
  inputLabel: string;
  placeholder: string;
  sendLabel: string;
  inputHint: string;
  conversationLabel: string;
  you: string;
  assistant: string;
  urgentNotice: string;
  localUrgent: string;
  copyAnswer: string;
  copied: string;
  retry: string;
  sourcesUsed: string;
  viewSources: string;
  closeSources: string;
  physicalPage: string;
  printedPage: string;
  section: string;
  excerpt: string;
  openDocument: string;
  openPage: string;
  documentLinkUnavailable: string;
  noSourceLink: string;
  errorRetryLabel: string;
  greeting: string;
  errors: Record<ChatErrorCode, string>;
}

const en: ChatUiCopy = {
  autoLanguage: 'Auto',
  languageNames: { en: 'English', ne: 'नेपाली', roman: 'Roman Nepali', hi: 'हिन्दी' },
  languageLabel: 'Answer language',
  launcherOpen: 'Open health assistant',
  launcherClose: 'Close health assistant',
  launcherTitle: 'Ask the AI health assistant',
  panelLabel: "Dr. Ali Haidar Rain's AI health assistant",
  title: "Dr. Ali's Health Assistant",
  aiBadge: 'AI',
  subtitle: 'Website & MoHP 2078 emergency protocol',
  clearChat: 'Clear chat',
  closeChat: 'Close chat',
  noticeAi: 'This is an AI assistant, not Dr. Ali Haidar Rain or a live clinician.',
  noticeScope:
    'Answers are limited to this website and the attached Nepal MoHP emergency care protocol PDF, with no diagnosis or personal medical advice.',
  noticePersonal: 'For personal concerns, use',
  noticeAppointment: 'Appointment',
  noticeOr: 'or',
  noticeContact: 'Contact',
  noticeEmergency: 'In an emergency, call',
  emergencyNumber: '102',
  noticeEmergencyTail: 'in Nepal or go to the nearest emergency department.',
  noticePrivacy: 'Your privacy matters. No personal health data is stored or shared. See our Privacy Notice for details.',
  infoLabel: 'Information',
  welcome: 'Hello! 👋',
  welcomeSubtext: 'How can I help you today?',
  quickActionsLabel: 'Quick actions',
  quickActionHealth: 'Ask a health question',
  quickActionAbout: 'About Dr. Ali',
  quickActionAppointment: 'Request an appointment',
  quickActionArticles: 'Explore health articles',
  quickActionAboutQuestion: 'Tell me about Dr. Ali Haidar Rain',
  suggestions: [
    'Tell me about Dr. Ali Haidar Rain',
    'How do I submit an appointment enquiry?',
    'How are patients prioritised in emergency care?',
  ],
  suggestionsLabel: 'Suggested questions',
  pending: 'Checking the approved sources...',
  inputLabel: 'Ask a question about the website or the MoHP 2078 protocol',
  placeholder: 'Ask me anything...',
  sendLabel: 'Send question',
  inputHint: 'Enter sends, Shift+Enter adds a new line',
  conversationLabel: 'Chat conversation',
  you: 'You',
  assistant: 'AI assistant',
  urgentNotice: 'Urgent',
  localUrgent:
    'This may be a medical emergency. Call 102 in Nepal or go to the nearest emergency department immediately. Do not wait for this chat. I am an AI assistant, not a clinician.',
  copyAnswer: 'Copy answer',
  copied: 'Copied',
  retry: 'Retry',
  sourcesUsed: 'Sources used',
  viewSources: 'View sources',
  closeSources: 'Close sources',
  physicalPage: 'Physical PDF page',
  printedPage: 'Printed page',
  section: 'Section',
  excerpt: 'Safe excerpt',
  openDocument: 'Open document',
  openPage: 'Open website page',
  documentLinkUnavailable: 'Verified public PDF link is not configured yet.',
  noSourceLink: 'No verified public link is available for this source.',
  errorRetryLabel: 'Try the same question again',
  greeting: 'Hi there! 👋',
  errors: {
    not_configured:
      'The assistant is not configured yet. Please use the Contact or Appointment page. In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    rate_limited:
      'You have reached the chat limit for now. Please wait a few minutes or use the Contact or Appointment page. In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    invalid_message: 'Please enter a shorter question (up to 500 characters).',
    invalid_request: 'That request could not be processed. Please try again.',
    unavailable:
      'The assistant is currently unavailable and cannot answer from memory. Please retry, or use the Contact or Appointment page. In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    network:
      'Could not reach the assistant. Please check your connection and retry, or use the Contact or Appointment page. In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    timeout:
      'The assistant took too long to respond. Please retry, or use the Contact or Appointment page. In an emergency, call 102 in Nepal or go to the nearest emergency department.',
  },
};

const ne: ChatUiCopy = {
  autoLanguage: 'स्वतः',
  languageNames: { en: 'English', ne: 'नेपाली', roman: 'Roman Nepali', hi: 'हिन्दी' },
  languageLabel: 'उत्तरको भाषा',
  launcherOpen: 'स्वास्थ्य सहायक खोल्नुहोस्',
  launcherClose: 'स्वास्थ्य सहायक बन्द गर्नुहोस्',
  launcherTitle: 'AI स्वास्थ्य सहायकसँग सोध्नुहोस्',
  panelLabel: 'डा. अली हैदर राइनको AI स्वास्थ्य सहायक',
  title: 'डा. अलीको स्वास्थ्य सहायक',
  aiBadge: 'AI',
  subtitle: 'वेबसाइट र स्वास्थ्य मन्त्रालय २०७८ प्रोटोकल',
  clearChat: 'च्याट मेटाउनुहोस्',
  closeChat: 'च्याट बन्द गर्नुहोस्',
  noticeAi: 'यो AI सहायक हो, डा. अली हैदर राइन वा प्रत्यक्ष चिकित्सक होइन।',
  noticeScope:
    'उत्तरहरू यो वेबसाइट र संलग्न नेपाल स्वास्थ्य तथा जनसंख्या मन्त्रालयको आपतकालीन सेवा प्रोटोकल PDF मा मात्र सीमित छन्; रोग निदान वा व्यक्तिगत चिकित्सा सल्लाह दिइँदैन।',
  noticePersonal: 'व्यक्तिगत समस्याका लागि',
  noticeAppointment: 'अपोइन्टमेन्ट',
  noticeOr: 'वा',
  noticeContact: 'सम्पर्क',
  noticeEmergency: 'आपतकालमा फोन गर्नुहोस्',
  emergencyNumber: '१०२',
  noticeEmergencyTail: '(नेपाल) वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
  noticePrivacy: 'तपाईंको गोपनीयता महत्त्वपूर्ण छ। कुनै व्यक्तिगत स्वास्थ्य डेटा संग्रह वा साझा गरिएको छैन। विवरणका लागि हाम्रो गोपनीयता सूचना हेर्नुहोस्।',
  infoLabel: 'सूचना',
  welcome: 'नमस्ते! 👋',
  welcomeSubtext: 'आज म तपाईंलाई कसरी सहयोग गर्न सक्छु?',
  quickActionsLabel: 'त्वरित कार्यहरू',
  quickActionHealth: 'स्वास्थ्य प्रश्न सोध्नुहोस्',
  quickActionAbout: 'डा. अलीबारे',
  quickActionAppointment: 'अपोइन्टमेन्ट अनुरोध',
  quickActionArticles: 'स्वास्थ्य लेखहरू',
  quickActionAboutQuestion: 'डा. अली हैदर राइनबारे बताउनुहोस्',
  suggestions: [
    'डा. अली हैदर राइनबारे बताउनुहोस्',
    'अपोइन्टमेन्ट अनुरोध कसरी पठाउने?',
    'आपतकालीन हेरचाहमा बिरामीहरूलाई कसरी प्राथमिकता दिइन्छ?',
  ],
  suggestionsLabel: 'सुझाइएका प्रश्नहरू',
  pending: 'स्वीकृत स्रोतहरू जाँच गर्दै...',
  inputLabel: 'वेबसाइट वा स्वास्थ्य मन्त्रालयको २०७८ प्रोटोकलबारे प्रश्न सोध्नुहोस्',
  placeholder: 'मलाई केही सोध्नुहोस्...',
  sendLabel: 'प्रश्न पठाउनुहोस्',
  inputHint: 'Enter ले पठाउँछ, Shift+Enter ले नयाँ लाइन थप्छ',
  conversationLabel: 'च्याट कुराकानी',
  you: 'तपाईं',
  assistant: 'AI सहायक',
  urgentNotice: 'आपतकालीन',
  localUrgent:
    'यो आपतकालीन स्वास्थ्य समस्या हुन सक्छ। कृपया तुरुन्तै नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्। यो च्याटको उत्तर नपर्खनुहोस्। म एक AI सहायक हुँ, चिकित्सक होइन।',
  copyAnswer: 'उत्तर प्रतिलिपि गर्नुहोस्',
  copied: 'प्रतिलिपि भयो',
  retry: 'फेरि प्रयास गर्नुहोस्',
  sourcesUsed: 'प्रयोग गरिएका स्रोतहरू',
  viewSources: 'स्रोतहरू देखाउनुहोस्',
  closeSources: 'स्रोतहरू लुकाउनुहोस्',
  physicalPage: 'PDF भौतिक पृष्ठ',
  printedPage: 'छापिएको पृष्ठ',
  section: 'खण्ड',
  excerpt: 'सुरक्षित अंश',
  openDocument: 'कागजात खोल्नुहोस्',
  openPage: 'वेबसाइट पृष्ठ खोल्नुहोस्',
  documentLinkUnavailable: 'प्रमाणित सार्वजनिक PDF लिङ्क अझै सेटअप गरिएको छैन।',
  noSourceLink: 'यो स्रोतको लागि प्रमाणित सार्वजनिक लिङ्क उपलब्ध छैन।',
  errorRetryLabel: 'उही प्रश्न फेरि पठाउनुहोस्',
  greeting: 'नमस्ते! 👋',
  errors: {
    not_configured:
      'सहायक अझै सेटअप गरिएको छैन। कृपया Contact वा Appointment पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    rate_limited:
      'तपाईंले अहिलेको लागि च्याट सीमा पुग्नुभयो। केही मिनेट पर्खनुहोस् वा Contact वा Appointment पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    invalid_message: 'कृपया छोटो प्रश्न लेख्नुहोस् (अधिकतम ५०० अक्षर)।',
    invalid_request: 'त्यो अनुरोध प्रशोधन गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।',
    unavailable:
      'सहायक अहिले उपलब्ध छैन र स्मृतिबाट उत्तर दिन सक्दैन। कृपया फेरि प्रयास गर्नुहोस् वा Contact वा Appointment पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    network:
      'सहायकसँग सम्पर्क हुन सकेन। कृपया इन्टरनेट जाँच गरेर फेरि प्रयास गर्नुहोस् वा Contact वा Appointment पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    timeout:
      'सहायकलाई उत्तर दिन धेरै समय लाग्यो। कृपया फेरि प्रयास गर्नुहोस् वा Contact वा Appointment पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
  },
};

const roman: ChatUiCopy = {
  autoLanguage: 'Auto',
  languageNames: { en: 'English', ne: 'नेपाली', roman: 'Roman Nepali', hi: 'हिन्दी' },
  languageLabel: 'Uttar ko bhasha',
  launcherOpen: 'Swasthya sahayak kholnuhos',
  launcherClose: 'Swasthya sahayak banda garnuhos',
  launcherTitle: 'AI swasthya sahayak sanga sodhnuhos',
  panelLabel: 'Dr. Ali Haidar Rain ko AI swasthya sahayak',
  title: 'Dr. Ali ko Swasthya Sahayak',
  aiBadge: 'AI',
  subtitle: 'Website ra MoHP 2078 emergency protocol',
  clearChat: 'Chat metau',
  closeChat: 'Chat banda gar',
  noticeAi: 'Yo AI sahayak ho, Dr. Ali Haidar Rain wa pratyakshya chikitsak hoina.',
  noticeScope:
    'Uttar haru yo website ra Nepal Swasthya Mantralaya ko 2078 Aapatkaalin Sewa Protocol PDF ma matra simit chhan; rog nidaan wa vyaktigat chikitsa sallah diidaina.',
  noticePersonal: 'Vyaktigat samasyaka lagi',
  noticeAppointment: 'Appointment',
  noticeOr: 'wa',
  noticeContact: 'Contact',
  noticeEmergency: 'Aapatkaal ma phone garnuhos',
  emergencyNumber: '102',
  noticeEmergencyTail: '(Nepal) wa najik ko emergency department ma jaanuhos.',
  noticePrivacy: 'Tapai ko gopaniyatwa mahatwapurna chha. Kunai vyaktigat swasthya data sangraha wa sajha garieko chaina. Vivaran ka lagi hamro gopaniyatwa suchana hernuhos.',
  infoLabel: 'Suchana',
  welcome: 'Namaste! 👋',
  welcomeSubtext: 'Aaja ma tapailai kasari sahayog garna sakchhu?',
  quickActionsLabel: 'Chhito karyaharu',
  quickActionHealth: 'Swasthya prashna sodhnuhos',
  quickActionAbout: 'Dr. Ali bare',
  quickActionAppointment: 'Appointment anurodh',
  quickActionArticles: 'Swasthya lekhaharu',
  quickActionAboutQuestion: 'Dr. Ali Haidar Rain bare bataunuhos',
  suggestions: [
    'Dr. Ali Haidar Rain bare bataunuhos',
    'Appointment enquiry kasari pathaune?',
    'Aapatkaalin upachar ma birami haru lai kasari prathamikta diinchha?',
  ],
  suggestionsLabel: 'Sujhaieka prashna haru',
  pending: 'Swikrit srot haru janch gardai...',
  inputLabel: 'Website wa MoHP 2078 protocol bare prashna sodhnuhos',
  placeholder: 'Malai kehi sodhnuhos...',
  sendLabel: 'Prashna pathaunuhos',
  inputHint: 'Enter le pathauchha, Shift+Enter le naya line thapchha',
  conversationLabel: 'Chat guff',
  you: 'Tapai',
  assistant: 'AI sahayak',
  urgentNotice: 'Aapatkaalin',
  localUrgent:
    'Yo aapatkaalin swasthya samasya huna sakchha. Kripaya turuntai Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos. Yo chat ko uttar naparkhnuhos. Ma ek AI sahayak hu, chikitsak hoina.',
  copyAnswer: 'Uttar copy garnuhos',
  copied: 'Copy bhayo',
  retry: 'Feri prayas garnuhos',
  sourcesUsed: 'Prayog garieka srot haru',
  viewSources: 'Srot haru dekhaunuhos',
  closeSources: 'Srot haru lukaunuhos',
  physicalPage: 'PDF physical page',
  printedPage: 'Chhapiyeko page',
  section: 'Section',
  excerpt: 'Surakshit ansh',
  openDocument: 'Document kholnuhos',
  openPage: 'Website page kholnuhos',
  documentLinkUnavailable: 'Pramanit public PDF link ajhai setup garieko chhaina.',
  noSourceLink: 'Yo srot ko lagi pramanit public link upalabdha chhaina.',
  errorRetryLabel: 'Uhi prashna feri pathaunuhos',
  greeting: 'Namaste! 👋',
  errors: {
    not_configured:
      'Sahayak ajhai setup garieko chhaina. Kripaya Contact wa Appointment page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    rate_limited:
      'Tapai le ahile ko lagi chat seema pugnu bhayo. Kehi minute parkhnuhos wa Contact wa Appointment page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    invalid_message: 'Kripaya chhoto prashna lekhnuhos (badhi ma 500 akshar).',
    invalid_request: 'Tyo anurodh process garna sakena. Kripaya feri prayas garnuhos.',
    unavailable:
      'Sahayak ahile upalabdha chhaina ra smriti bata uttar din sakdaina. Kripaya feri prayas garnuhos wa Contact wa Appointment page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    network:
      'Sahayak sanga sampark huna sakena. Kripaya internet janch garera feri prayas garnuhos wa Contact wa Appointment page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    timeout:
      'Sahayak lai uttar dina dherai samaya lagyo. Kripaya feri prayas garnuhos wa Contact wa Appointment page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
  },
};

const hi: ChatUiCopy = {
  autoLanguage: 'स्वतः',
  languageNames: { en: 'English', ne: 'नेपाली', roman: 'Roman Nepali', hi: 'हिन्दी' },
  languageLabel: 'उत्तर की भाषा',
  launcherOpen: 'स्वास्थ्य सहायक खोलें',
  launcherClose: 'स्वास्थ्य सहायक बंद करें',
  launcherTitle: 'AI स्वास्थ्य सहायक से पूछें',
  panelLabel: 'डॉ. अली हैदर राइन का AI स्वास्थ्य सहायक',
  title: 'डॉ. अली का स्वास्थ्य सहायक',
  aiBadge: 'AI',
  subtitle: 'वेबसाइट और स्वास्थ्य मंत्रालय 2078 प्रोटोकॉल',
  clearChat: 'चैट साफ़ करें',
  closeChat: 'चैट बंद करें',
  noticeAi: 'यह AI सहायक है, डॉ. अली हैदर राइन या प्रत्यक्ष चिकित्सक नहीं।',
  noticeScope:
    'उत्तर केवल इस वेबसाइट और संलग्न नेपाल स्वास्थ्य एवं जनसंख्या मंत्रालय के आपातकालीन सेवा प्रोटोकॉल PDF तक सीमित हैं; इसमें निदान या व्यक्तिगत चिकित्सकीय सलाह नहीं है।',
  noticePersonal: 'व्यक्तिगत समस्या के लिए',
  noticeAppointment: 'अपॉइंटमेंट',
  noticeOr: 'या',
  noticeContact: 'संपर्क',
  noticeEmergency: 'आपातकाल में कॉल करें',
  emergencyNumber: '102',
  noticeEmergencyTail: '(नेपाल) या निकटतम आपातकालीन विभाग जाएँ।',
  noticePrivacy: 'आपकी गोपनीयता महत्वपूर्ण है। कोई व्यक्तिगत स्वास्थ्य डेटा संग्रहीत या साझा नहीं किया जाता। विवरण के लिए हमारी गोपनीयता सूचना देखें।',
  infoLabel: 'जानकारी',
  welcome: 'नमस्ते! 👋',
  welcomeSubtext: 'आज मैं आपकी कैसे मदद कर सकता हूँ?',
  quickActionsLabel: 'त्वरित कार्य',
  quickActionHealth: 'स्वास्थ्य प्रश्न पूछें',
  quickActionAbout: 'डॉ. अली के बारे में',
  quickActionAppointment: 'अपॉइंटमेंट अनुरोध',
  quickActionArticles: 'स्वास्थ्य लेख',
  quickActionAboutQuestion: 'डॉ. अली हैदर राइन के बारे में बताइए',
  suggestions: [
    'डॉ. अली हैदर राइन के बारे में बताइए',
    'अपॉइंटमेंट अनुरोध कैसे भेजें?',
    'आपातकालीन देखभाल में मरीजों को प्राथमिकता कैसे दी जाती है?',
  ],
  suggestionsLabel: 'सुझाए गए प्रश्न',
  pending: 'स्वीकृत स्रोतों की जाँच हो रही है...',
  inputLabel: 'वेबसाइट या स्वास्थ्य मंत्रालय के 2078 प्रोटोकॉल के बारे में प्रश्न पूछें',
  placeholder: 'मुझसे कुछ पूछें...',
  sendLabel: 'प्रश्न भेजें',
  inputHint: 'Enter भेजता है, Shift+Enter नई पंक्ति जोड़ता है',
  conversationLabel: 'चैट बातचीत',
  you: 'आप',
  assistant: 'AI सहायक',
  urgentNotice: 'आपातकालीन',
  localUrgent:
    'यह आपातकालीन चिकित्सा स्थिति हो सकती है। कृपया तुरंत नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ। इस चैट के उत्तर की प्रतीक्षा न करें। मैं एक AI सहायक हूँ, चिकित्सक नहीं।',
  copyAnswer: 'उत्तर कॉपी करें',
  copied: 'कॉपी हुआ',
  retry: 'फिर प्रयास करें',
  sourcesUsed: 'उपयोग किए गए स्रोत',
  viewSources: 'स्रोत देखें',
  closeSources: 'स्रोत छिपाएँ',
  physicalPage: 'PDF भौतिक पृष्ठ',
  printedPage: 'मुद्रित पृष्ठ',
  section: 'अनुभाग',
  excerpt: 'सुरक्षित अंश',
  openDocument: 'दस्तावेज़ खोलें',
  openPage: 'वेबसाइट पृष्ठ खोलें',
  documentLinkUnavailable: 'सत्यापित सार्वजनिक PDF लिंक अभी कॉन्फ़िगर नहीं है।',
  noSourceLink: 'इस स्रोत के लिए सत्यापित सार्वजनिक लिंक उपलब्ध नहीं है।',
  errorRetryLabel: 'वही प्रश्न फिर भेजें',
  greeting: 'नमस्ते! 👋',
  errors: {
    not_configured:
      'सहायक अभी कॉन्फ़िगर नहीं है। कृपया Contact या Appointment पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    rate_limited:
      'आपने अभी के लिए चैट सीमा पूरी कर ली है। कृपया कुछ मिनट प्रतीक्षा करें या Contact या Appointment पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    invalid_message: 'कृपया छोटा प्रश्न लिखें (अधिकतम 500 अक्षर)।',
    invalid_request: 'यह अनुरोध संसाधित नहीं हो सका। कृपया पुनः प्रयास करें।',
    unavailable:
      'सहायक अभी उपलब्ध नहीं है और स्मृति से उत्तर नहीं दे सकता। कृपया पुनः प्रयास करें या Contact या Appointment पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    network:
      'सहायक तक पहुँच नहीं हो सकी। कृपया इंटरनेट जाँचें और पुनः प्रयास करें या Contact या Appointment पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    timeout:
      'सहायक को उत्तर देने में बहुत समय लगा। कृपया पुनः प्रयास करें या Contact या Appointment पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
  },
};

export const CHAT_COPY: Record<UiLanguage, ChatUiCopy> = { en, ne, roman, hi };

export const getChatCopy = (language: UiLanguage): ChatUiCopy => CHAT_COPY[language] || CHAT_COPY.en;
