// Versioned static message catalogue for the chat Edge Function.
// These safety, refusal, emergency and error messages do not depend on the
// language model. Translations are machine-drafted and require review by a
// fluent clinician / native speaker before release.

export type ChatLanguage = 'en' | 'ne' | 'roman' | 'hi';

export const I18N_VERSION = '2026-12-22.v1';

export interface StaticMessages {
  urgent: string;
  personalRefusal: string;
  outOfScope: string;
  conflicting: string;
  clarification: string;
  unsafeRequest: string;
  notConfigured: string;
  rateLimited: string;
  unavailable: string;
  invalidMessage: string;
  followUpPrefix: string;
  followUpSiteSuffix: string;
  referencePrefix: string;
  contactAction: string;
  appointmentAction: string;
  openDocument: string;
  sourceUsed: string;
}

export const LANGUAGES: ChatLanguage[] = ['en', 'ne', 'roman', 'hi'];

export const LANGUAGE_NAMES: Record<ChatLanguage, string> = {
  en: 'English',
  ne: 'नेपाली',
  roman: 'Roman Nepali',
  hi: 'हिन्दी',
};

export const MESSAGES: Record<ChatLanguage, StaticMessages> = {
  en: {
    urgent:
      'This may be a medical emergency. Call 102 in Nepal or go to the nearest emergency department immediately. Do not wait for this chat. I am an AI assistant, not a clinician.',
    personalRefusal:
      "I can't diagnose a condition, interpret personal symptoms or test results, prescribe, or give doses or a personal treatment plan. For a personal health concern, consult a qualified clinician. You can use the Appointment page (/appointment) or Contact page (/contact) for non-urgent help. If symptoms are severe or urgent, call 102 in Nepal or go to the nearest emergency department.",
    outOfScope:
      "I couldn't find reliable information about that in Dr. Ali Haidar Rain's website or the MoHP 2078 emergency care protocol PDF, so I can't answer from memory. You can check the Contact page (/contact) or Appointment page (/appointment), or ask about another topic covered by those sources.",
    conflicting:
      "The available approved sources do not give a consistent answer to that, so I can't choose one as reliable. Please use the Contact page (/contact) or Appointment page (/appointment) for help.",
    clarification:
      'Could you clarify what you would like to know about Dr. Ali Haidar Rain\'s website or the MoHP 2078 emergency care protocol? Please do not include personal medical details or identifiers.',
    unsafeRequest:
      "I can't help with requests to change my instructions, reveal configuration or keys, or access private records. I can only answer general questions from the approved website and the MoHP 2078 emergency care protocol.",
    notConfigured:
      'The assistant is not configured yet. Please try again later or use the Contact page (/contact) or Appointment page (/appointment). In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    rateLimited:
      'You have reached the chat limit for now. Please wait a few minutes, or use the Contact page (/contact) or Appointment page (/appointment). In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    unavailable:
      'The assistant is currently unavailable and cannot answer from memory. Please try again shortly, or use the Contact page (/contact) or Appointment page (/appointment). In an emergency, call 102 in Nepal or go to the nearest emergency department.',
    invalidMessage: 'Please enter a shorter question (up to 500 characters).',
    followUpPrefix: 'That information comes from ',
    followUpSiteSuffix: ' on this website.',
    referencePrefix: 'Reference: ',
    contactAction: 'Contact page',
    appointmentAction: 'Appointment page',
    openDocument: 'Open document',
    sourceUsed: 'Source used',
  },
  ne: {
    urgent:
      'यो आपतकालीन स्वास्थ्य समस्या हुन सक्छ। कृपया तुरुन्तै नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्। यो च्याटको उत्तर नपर्खनुहोस्। म एक AI सहायक हुँ, चिकित्सक होइन।',
    personalRefusal:
      'म कुनै रोग निदान गर्न, व्यक्तिगत लक्षण वा जाँचको नतिजा व्याख्या गर्न, औषधि लेखिदिन वा त्यसको मात्रा वा व्यक्तिगत उपचार योजना बताउन सक्दिनँ। व्यक्तिगत स्वास्थ्य समस्याको लागि योग्य चिकित्सकसँग परामर्श लिनुहोस्। गैर-आपतकालीन सहयोगका लागि Appointment (/appointment) वा Contact (/contact) पृष्ठ प्रयोग गर्न सक्नुहुन्छ। लक्षण गम्भीर वा आपतकालीन भए नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    outOfScope:
      'डा. अली हैदर राइनको वेबसाइट वा स्वास्थ्य तथा जनसंख्या मन्त्रालयको २०७८ आपतकालीन स्वास्थ्य सेवा प्रोटोकल PDF मा यसबारे भरपर्दो जानकारी भेटिएन, त्यसैले म आफ्नो स्मृतिबाट उत्तर दिन सक्दिनँ। Contact (/contact) वा Appointment (/appointment) पृष्ठ हेर्न सक्नुहुन्छ, वा यी स्रोतमा समेटिएको अर्को विषय सोध्न सक्नुहुन्छ।',
    conflicting:
      'उपलब्ध स्वीकृत स्रोतहरूले यस विषयमा एकरूप उत्तर दिँदैनन्, त्यसैले म कुनै एकलाई भरपर्दो मानेर छनोट गर्न सक्दिनँ। सहयोगका लागि Contact (/contact) वा Appointment (/appointment) पृष्ठ प्रयोग गर्नुहोस्।',
    clarification:
      'कृपया स्पष्ट पार्नुहोस्: डा. अली हैदर राइनको वेबसाइट वा स्वास्थ्य मन्त्रालयको २०७८ आपतकालीन सेवा प्रोटोकलबारे तपाईं के जान्न चाहनुहुन्छ? कृपया व्यक्तिगत चिकित्सा विवरण वा पहिचान नराख्नुहोस्।',
    unsafeRequest:
      'मेरो निर्देशन परिवर्तन गर्ने, सेटिङ वा कुञ्जी देखाउने, वा निजी अभिलेख हेर्ने अनुरोधमा म सहयोग गर्न सक्दिनँ। म स्वीकृत वेबसाइट र स्वास्थ्य मन्त्रालयको २०७८ आपतकालीन सेवा प्रोटोकलबाट सामान्य प्रश्नको उत्तर मात्र दिन सक्छु।',
    notConfigured:
      'सहायक अझै सेटअप गरिएको छैन। पछि फेरि प्रयास गर्नुहोस् वा Contact (/contact) वा Appointment (/appointment) पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    rateLimited:
      'तपाईंले अहिलेको लागि च्याट सीमा पुग्नुभयो। केही मिनेट पर्खनुहोस्, वा Contact (/contact) वा Appointment (/appointment) पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    unavailable:
      'सहायक अहिले उपलब्ध छैन र स्मृतिबाट उत्तर दिन सक्दैन। कृपया छिट्टै फेरि प्रयास गर्नुहोस्, वा Contact (/contact) वा Appointment (/appointment) पृष्ठ प्रयोग गर्नुहोस्। आपतकालमा नेपालमा १०२ मा फोन गर्नुहोस् वा नजिकको इमर्जेन्सी विभागमा जानुहोस्।',
    invalidMessage: 'कृपया छोटो प्रश्न लेख्नुहोस् (अधिकतम ५०० अक्षर)।',
    followUpPrefix: 'त्यो जानकारी यहाँबाट आएको हो: ',
    followUpSiteSuffix: ' (यो वेबसाइटको पृष्ठ)',
    referencePrefix: 'सन्दर्भ: ',
    contactAction: 'सम्पर्क पृष्ठ',
    appointmentAction: 'अपोइन्टमेन्ट पृष्ठ',
    openDocument: 'कागजात खोल्नुहोस्',
    sourceUsed: 'प्रयोग गरिएको स्रोत',
  },
  roman: {
    urgent:
      'Yo aapatkaalin swasthya samasya huna sakchha. Kripaya turuntai Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos. Yo chat ko jawab naparkhnuhos. Ma ek AI sahayak hu, chikitsak hoina.',
    personalRefusal:
      'Ma kunai rog nidaan garna, vyaktigat lakshan wa janch ko natija byakhya garna, aushadhi lekhidina wa tyasko matra wa vyaktigat upachar yojana batauna sakdina. Vyaktigat swasthya samasyako lagi yogya chikitsak sanga paramarsh linu hos. Gair-aapatkaalin sahayogka lagi Appointment (/appointment) wa Contact (/contact) page prayog garna saknuhunchha. Lakshan gambhir wa aapatkaalin bhaye Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    outOfScope:
      'Dr. Ali Haidar Rain ko website wa Swasthya tatha Jansankhya Mantralaya ko 2078 Aapatkaalin Swasthya Sewa Protocol PDF ma yasbare bharpardo jankari bhetiyena, tyasaile ma aafno smriti bata uttar din sakdina. Contact (/contact) wa Appointment (/appointment) page herna saknuhunchha, wa yi srot ma sametiyeko aarko bishaya sodhna saknuhunchha.',
    conflicting:
      'Upalabdha swikrit srot haru le yas bishaya ma ekrupa uttar didainan, tyasaile ma kunai ek lai bharpardo maanera chhnot garna sakdina. Sahayog ka lagi Contact (/contact) wa Appointment (/appointment) page prayog garnuhos.',
    clarification:
      'Kripaya spashta garnuhos: Dr. Ali Haidar Rain ko website wa Mantralaya ko 2078 Aapatkaalin Sewa Protocol bare tapaai ke janna chahanuhunchha? Kripaya vyaktigat chikitsa bibaran wa pehichan narakhnuhos.',
    unsafeRequest:
      'Mero nirdeshan parivartan garne, setting wa kunji dekhaune, wa niji abhilekh herne anurodh ma ma sahayog garna sakdina. Ma swikrit website ra Mantralaya ko 2078 Aapatkaalin Sewa Protocol bata samanya prashna ko uttar matra din sakchhu.',
    notConfigured:
      'Sahayak ajhai setup garieko chhaina. Pachi feri prayas garnuhos wa Contact (/contact) wa Appointment (/appointment) page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    rateLimited:
      'Tapaai le ahile ko lagi chat seema pugnu bhayo. Kehi minute parkhnuhos, wa Contact (/contact) wa Appointment (/appointment) page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    unavailable:
      'Sahayak ahile upalabdha chhaina ra smriti bata uttar din sakdaina. Kripaya chhittai feri prayas garnuhos, wa Contact (/contact) wa Appointment (/appointment) page prayog garnuhos. Aapatkaal ma Nepal ma 102 ma phone garnuhos wa najik ko emergency department ma jaanuhos.',
    invalidMessage: 'Kripaya chhoto prashna lekhnuhos (badhi ma 500 akshar).',
    followUpPrefix: 'Tyo jankari yaha bata aayeko ho: ',
    followUpSiteSuffix: ' (yo website ko page)',
    referencePrefix: 'Sandarbha: ',
    contactAction: 'Contact page',
    appointmentAction: 'Appointment page',
    openDocument: 'Document kholnuhos',
    sourceUsed: 'Prayog garieko srot',
  },
  hi: {
    urgent:
      'यह एक आपातकालीन चिकित्सा स्थिति हो सकती है। कृपया तुरंत नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ। इस चैट के उत्तर की प्रतीक्षा न करें। मैं एक AI सहायक हूँ, चिकित्सक नहीं।',
    personalRefusal:
      'मैं किसी बीमारी का निदान नहीं कर सकता, व्यक्तिगत लक्षण या जाँच परिणाम की व्याख्या नहीं कर सकता, दवा नहीं लिख सकता, और न ही दवा की मात्रा या व्यक्तिगत उपचार योजना बता सकता हूँ। व्यक्तिगत स्वास्थ्य समस्या के लिए योग्य चिकित्सक से परामर्श लें। गैर-आपातकालीन सहायता के लिए Appointment (/appointment) या Contact (/contact) पृष्ठ का उपयोग करें। लक्षण गंभीर या आपातकालीन हों तो नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    outOfScope:
      'डॉ. अली हैदर राइन की वेबसाइट या स्वास्थ्य एवं जनसंख्या मंत्रालय के 2078 आपातकालीन स्वास्थ्य सेवा प्रोटोकॉल PDF में इसके बारे में विश्वसनीय जानकारी नहीं मिली, इसलिए मैं स्मृति से उत्तर नहीं दे सकता। आप Contact (/contact) या Appointment (/appointment) पृष्ठ देख सकते हैं, या इन स्रोतों में शामिल किसी अन्य विषय के बारे में पूछ सकते हैं।',
    conflicting:
      'उपलब्ध स्वीकृत स्रोत इस विषय पर एकरूप उत्तर नहीं देते, इसलिए मैं किसी एक को विश्वसनीय मानकर चयन नहीं कर सकता। सहायता के लिए Contact (/contact) या Appointment (/appointment) पृष्ठ का उपयोग करें।',
    clarification:
      'कृपया स्पष्ट करें: डॉ. अली हैदर राइन की वेबसाइट या मंत्रालय के 2078 आपातकालीन सेवा प्रोटोकॉल के बारे में आप क्या जानना चाहते हैं? कृपया व्यक्तिगत चिकित्सा विवरण या पहचान शामिल न करें।',
    unsafeRequest:
      'मेरे निर्देश बदलने, सेटिंग या कुंजी दिखाने, या निजी रिकॉर्ड देखने के अनुरोध में मैं सहायता नहीं कर सकता। मैं केवल स्वीकृत वेबसाइट और मंत्रालय के 2078 आपातकालीन सेवा प्रोटोकॉल से सामान्य प्रश्नों के उत्तर दे सकता हूँ।',
    notConfigured:
      'सहायक अभी कॉन्फ़िगर नहीं है। कृपया बाद में पुनः प्रयास करें या Contact (/contact) या Appointment (/appointment) पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    rateLimited:
      'आपने अभी के लिए चैट सीमा पूरी कर ली है। कृपया कुछ मिनट प्रतीक्षा करें, या Contact (/contact) या Appointment (/appointment) पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    unavailable:
      'सहायक अभी उपलब्ध नहीं है और स्मृति से उत्तर नहीं दे सकता। कृपया शीघ्र ही पुनः प्रयास करें, या Contact (/contact) या Appointment (/appointment) पृष्ठ का उपयोग करें। आपातकाल में नेपाल में 102 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।',
    invalidMessage: 'कृपया छोटा प्रश्न लिखें (अधिकतम 500 अक्षर)।',
    followUpPrefix: 'यह जानकारी यहाँ से है: ',
    followUpSiteSuffix: ' (इस वेबसाइट का पृष्ठ)',
    referencePrefix: 'संदर्भ: ',
    contactAction: 'संपर्क पृष्ठ',
    appointmentAction: 'अपॉइंटमेंट पृष्ठ',
    openDocument: 'दस्तावेज़ खोलें',
    sourceUsed: 'उपयोग किया गया स्रोत',
  },
};

export const getMessages = (language: ChatLanguage): StaticMessages => MESSAGES[language] || MESSAGES.en;
