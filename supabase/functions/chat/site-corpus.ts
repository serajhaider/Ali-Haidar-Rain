// Approved public website content for the chat assistant.
// Reviewed against the current site pages; do not add clinical facts here.
// Website content is kept separate from the MoHP PDF corpus.

export interface SitePassage {
  id: string;
  sourceType: 'site';
  title: string;
  route: string;
  url: string;
  text: string;
  source: 'site';
}

export const SITE_PASSAGES: SitePassage[] = [
  {
    "id": "site-doctor-profile",
    "sourceType": "site",
    "title": "Website: About Dr. Ali Haidar Rain",
    "route": "/about",
    "url": "/about",
    "text": "Dr. Ali Haidar Rain is a medical doctor in Nepal. He holds the degree Bachelor of Medicine, Bachelor of Surgery (MBBS) from National Medical College, Nepal. He is registered with the Nepal Medical Council under NMC Registration No. 37397. The website presents him as having 2 years of clinical experience, including work at Palata Basic Hospital, Kalikot, Nepal. His professional profile emphasizes evidence-based care, compassionate communication, preventive health, and professional medical ethics. The site lists his clinical focus areas as general medical assessment, hypertension and routine screening, seasonal and viral infections, and preventive patient counselling. The About page notes that formal sub-specialisation fellowships or postgraduate certifications will be listed once officially completed and registered with the Nepal Medical Council.",
    "source": "site"
  },
  {
    "id": "site-experience-current",
    "sourceType": "site",
    "title": "Website: Clinical Experience at Palata Basic Hospital",
    "route": "/experience",
    "url": "/experience",
    "text": "The Experience page lists Dr. Ali Haidar Rain's current/recent clinical practice as Medical Officer / General Clinical Practice at Palata Basic Hospital, Kalikot, for 2 years. Responsibilities described on the site include delivering non-emergency and emergency medical consultations, taking histories, formulating differential diagnoses, ordering targeted investigations, recommending evidence-based treatment regimens, managing acute presentations such as fever, respiratory distress, abdominal pain and trauma triage, monitoring inpatients, documenting progress notes, coordinating with senior specialists, and counselling patients on diet, hypertension lifestyle management and medication adherence.",
    "source": "site"
  },
  {
    "id": "site-experience-internship",
    "sourceType": "site",
    "title": "Website: Medical Internship and Education",
    "route": "/experience",
    "url": "/experience",
    "text": "The Experience page describes a compulsory rotatory medical internship of 12 full-time months at National Medical College & Teaching Hospital, Nepal. Rotation areas listed include Internal Medicine, General Surgery and Casualty, Paediatrics and Neonatology, Obstetrics and Gynaecology, Orthopaedics and Emergency, and Community Health and Rural Post. Skills mentioned include IV cannulation, catheterisation, NG tube placement, arterial blood gas sampling, basic life support (BLS), wound care and operative assistance. The MBBS degree is described as a full 5-year academic curriculum covering Anatomy, Physiology, Biochemistry, Pathology, Pharmacology, Microbiology, Forensic Medicine, Community Medicine and Clinical Sciences. The Experience page also displays the official registration note: NMC Registration No. 37397.",
    "source": "site"
  },
  {
    "id": "site-values",
    "sourceType": "site",
    "title": "Website: Clinical Values",
    "route": "/about",
    "url": "/about",
    "text": "The website lists four core professional values: Evidence-Based Care (diagnoses and treatment rationales grounded in accredited medical science, current clinical guidelines and patient safety protocols); Compassionate Communication (active listening and clear explanations without medical jargon); Preventive Health Focus (lifestyle interventions, timely screening and early risk mitigation); and Professional Medical Ethics (patient privacy, professional integrity and the Hippocratic oath).",
    "source": "site"
  },
  {
    "id": "site-appointment",
    "sourceType": "site",
    "title": "Website: Appointment Enquiry Page",
    "route": "/appointment",
    "url": "/appointment",
    "text": "Visitors can request a non-urgent clinical consultation by submitting an appointment enquiry form on the Appointment page (/appointment). The form asks for patient full name, email address, contact phone, preferred date (from tomorrow onward), preferred time slot, optional reason for consultation, and optional additional message. Time slots listed are 09:00 AM - 10:00 AM, 10:00 AM - 11:00 AM, 11:00 AM - 12:00 PM, 12:00 PM - 01:00 PM, 02:00 PM - 03:00 PM, 03:00 PM - 04:00 PM, and 04:00 PM - 05:00 PM. Submitting the form is an enquiry only, not a confirmed booking; the clinic desk reviews availability and contacts the patient by phone or email. The form includes a health privacy notice asking visitors NOT to attach or submit sensitive laboratory investigations, confidential scans or personal health records. A consent checkbox must be ticked agreeing to storage and processing of the submitted information as described in the Privacy Notice (/privacy). The Appointment page lists consultation hours as Sunday to Thursday 09:00 AM - 05:00 PM, Friday 09:00 AM - 02:00 PM, and Saturday/Public Holidays emergency only/off, with a note that for acute chest pain, major trauma or severe breathing distress people should dial 102 or report directly to hospital casualty. The site's contact page also displays Dr. Ali's contact email alihaidarrain98@gmail.com and phone +977 9862780496 (these are listed as placeholders in the site content; confirm directly before relying on them).",
    "source": "site"
  },
  {
    "id": "site-contact",
    "sourceType": "site",
    "title": "Website: Contact Page",
    "route": "/contact",
    "url": "/contact",
    "text": "The Contact page (/contact) provides a message form asking for full name, email address, optional phone, subject and message, plus a mandatory consent checkbox linking to the Privacy Notice. It is intended for general inquiries, health education questions, professional medical inquiries and clinic-related communication. Direct contact details displayed on the site are: Official Email alihaidarrain98@gmail.com; Official Phone +977 9862780496 (shown as a placeholder); Location Palata Basic Hospital, Kalikot, Nepal; consultation timings placeholder \"[Sunday to Friday: 9:00 AM - 5:00 PM (NPT)]\". The page also links to the Appointment form for scheduling enquiries.",
    "source": "site"
  },
  {
    "id": "site-privacy",
    "sourceType": "site",
    "title": "Website: Privacy Notice",
    "route": "/privacy",
    "url": "/privacy",
    "text": "The Privacy Notice page (/privacy) explains how the site handles information. Appointment enquiries collect patient name, email, phone, preferred date/time and optional reason/message. Contact messages collect name, email, optional phone, subject and message. Optional member accounts use Supabase Auth with email one-time code or Google sign-in and store basic profile details. Information is used to respond to enquiries, arrange scheduling, reply to messages, operate the member profile and notify the doctor's desk by email. Data is stored in a Supabase PostgreSQL database with Row Level Security; only the authenticated administrator can read patient enquiries and contact messages. Email notifications are sent from a server-side function. Third-party processors named are Supabase (database, auth, functions), Google (only if the user chooses Google sign-in) and Resend (notification emails). The notice says information is not sold or shared for marketing and that visitors may request access, correction or deletion through the Contact page. Visitors are told not to submit sensitive medical records through the forms and that the website does not provide diagnosis, emergency care or personalised treatment advice.",
    "source": "site"
  },
  {
    "id": "site-account",
    "sourceType": "site",
    "title": "Website: Login and Member Profile",
    "route": "/auth/login",
    "url": "/auth/login",
    "text": "The portal offers passwordless sign-in: visitors can continue with Google or enter an email address to receive a 6-digit one-time verification code through Supabase Auth. New users are guided to create a profile. Member profile fields include full name, phone, date of birth, gender, city, bio and optional avatar. Sign-in is not required to read public pages, submit an appointment enquiry or send a contact message. The administrator dashboard (/admin) is restricted to accounts whose database profile role is administrator.",
    "source": "site"
  },
  {
    "id": "site-disclaimer",
    "sourceType": "site",
    "title": "Website: Medical Disclaimer",
    "route": "/privacy",
    "url": "/privacy",
    "text": "The website's medical notice states: \"The information, articles, and health education content presented on this website are provided solely for general educational and informational purposes. They do not constitute formal medical diagnosis, clinical consultation, or individual medical advice. An online appointment request is an enquiry only and does not establish a doctor-patient relationship or guarantee appointment confirmation until verified by the clinic. In case of an emergency, please immediately call local emergency services (102 in Nepal) or report to the nearest hospital emergency department.\"",
    "source": "site"
  },
  {
    "id": "site-article-hypertension",
    "sourceType": "site",
    "title": "Website article: Understanding Hypertension: Practical Preventive Measures in Daily Life",
    "route": "/articles",
    "url": "/articles",
    "text": "Website article in the Preventive Health category: Hypertension, or high blood pressure, occurs when the force of blood pushing against blood vessel walls is consistently too high and often has no early warning symptoms, so regular check-ups and blood pressure screening are important. Key preventive measures described: balanced nutrition (minimize high sodium, avoid excessive processed foods, include fresh green vegetables, whole grains and potassium-rich fruits); daily physical activity (at least 30 minutes of moderate aerobic exercise such as brisk walking five days a week); stress management (chronic stress elevates adrenaline and cortisol; rest, mindfulness and healthy sleep support cardiovascular resilience); and routine screening, especially with family history of cardiovascular disease or age above 30. The article states it is general education and not a substitute for clinical consultation, diagnostic testing or prescribed medication.",
    "source": "site"
  },
  {
    "id": "site-article-flu",
    "sourceType": "site",
    "title": "Website article: Seasonal Flu and Viral Illnesses in Nepal: When to Seek Medical Care",
    "route": "/articles",
    "url": "/articles",
    "text": "Website article in the General Medicine category: during seasonal transitions and winter months in Nepal viral upper respiratory infections are frequent, and most resolve with rest, hydration and symptomatic care. Self-care basics for mild flu described are adequate hydration (warm water, clear soups, oral fluids) and rest, and avoiding unprescribed antibiotics because antibiotics target bacteria, not viruses, and self-medicating contributes to antibiotic resistance. Red-flag signs requiring medical care listed are: high fever persisting more than 3 to 4 consecutive days; shortness of breath, chest pain or wheezing; severe persistent throat pain or inability to swallow liquids; and lethargy, confusion or severe dizziness. The article says it is educational only and advises consulting a qualified physician for diagnosis and prescription.",
    "source": "site"
  },
  {
    "id": "site-article-hydration",
    "sourceType": "site",
    "title": "Website article: Essential Hydration and Electrolyte Balance in Warm Climates",
    "route": "/articles",
    "url": "/articles",
    "text": "Website article in the Lifestyle & Wellness category: water makes up roughly 60% of an adult human body, and electrolytes including sodium, potassium, calcium and magnesium support electrical impulses in heart tissue, nerves and skeletal muscles. Practical tips: don't wait for severe thirst; drink clean water consistently; in hot weather or active labor ensure safe mineral and oral rehydration solution (ORS) intake if there is excessive sweating or fluid loss; pale straw-yellow urine suggests healthy hydration. The article is informational and does not constitute a doctor-patient relationship.",
    "source": "site"
  },
  {
    "id": "site-navigation",
    "sourceType": "site",
    "title": "Website Pages and Navigation",
    "route": "/",
    "url": "/",
    "text": "Public pages on the website include: Home (/), About (/about), Experience (/experience), Health Articles (/articles), Appointment (/appointment), Contact (/contact), Privacy Notice (/privacy). The site also has a message/chat assistant for questions about the site and the attached Nepal Ministry of Health and Population emergency care protocol PDF.",
    "source": "site"
  }
];

export const SITE_ROUTES = [
  '/',
  '/about',
  '/experience',
  '/articles',
  '/appointment',
  '/contact',
  '/privacy',
  '/auth/login',
  '/profile',
] as const;
