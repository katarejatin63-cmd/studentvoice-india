import type { Language } from '../types/survey';

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    brandName: 'StudentVoice India',
    tagline: 'Every Student Has a Voice. Every Voice Deserves to Be Heard.',
    navHome: 'Home',
    navFeedback: 'Share Feedback',
    navInsights: 'Student Insights',
    navStories: 'Student Stories',
    navAbout: 'About',
    navPrivacy: 'Privacy',
    navAdmin: 'Admin',
    demoBannerTitle: 'Demo Mode Active (Backend Not Configured)',
    demoBannerText:
      'Supabase credentials are not set. Sample preview data is shown for demonstration only and is never presented as real survey responses. Any feedback you submit is stored locally in your browser.',
    heroBadge: 'Independent • Non-Partisan • Identity-Minimizing',
    heroTitle: 'EVERY STUDENT HAS A VOICE.',
    heroSubtitle:
      'Share your experiences. Express your thoughts. Help us understand the realities of student life in India.',
    heroCtaPrimary: 'Share Your Experience',
    heroCtaSecondary: 'Explore Student Insights',
    statTotalResponses: 'Total Responses',
    statStatesRepresented: 'States & UTs Represented',
    statExperiencesShared: 'Moderated Stories Shared',
    statDemoSuffix: '(Demo Preview)',
    homePillarsTitle: 'What Students Share Across Seven Dimensions',
    homePillarsSubtitle:
      'Balanced, non-leading questions designed to hear diverse student perspectives across India without promoting any political party, organization, or ideology.',
    homeTrustTitle: 'Designed Around Safety & Neutrality',
    homeTrust1Title: 'Identity-Minimizing',
    homeTrust1Desc:
      'We never ask for your name, phone number, email, school name, exact address, or date of birth.',
    homeTrust2Title: 'Moderated Stories',
    homeTrust2Desc:
      'All written comments remain private until reviewed by a moderator to prevent personal details from being exposed.',
    homeTrust3Title: 'Privacy-First Statistics',
    homeTrust3Desc:
      'State-level counts appear only once enough students participate, and we never rank or grade states.',
    footerInitiativeNote:
      'StudentVoice India is an independent, non-partisan student feedback initiative and is not an official government survey.',
    footerRights: 'Built for safe, respectful, and open student dialogue across India.',

    // Basic Info Page
    basicInfoTitle: 'Optional Basic Information',
    basicInfoSubtitle:
      'Sharing broad context helps make national insights clearer. Every field below is completely optional—you can skip all of them.',
    basicInfoStateLabel: 'State or Union Territory (Optional)',
    basicInfoStatePlaceholder: 'Select a State / UT or leave blank',
    basicInfoEduLabel: 'Education Level (Optional)',
    basicInfoEduPlaceholder: 'Select your current education stage',
    basicInfoSchoolLabel: 'Institution Type (Optional)',
    basicInfoSchoolPlaceholder: 'Select your institution type',
    basicInfoLangLabel: 'Preferred Survey Language',
    neverCollectTitle: 'What We Never Collect',
    neverCollectList:
      'Full name • Phone number • Email address • School or college name • Exact address • Date of birth • GPS location',
    continueToSurvey: 'Continue to Survey',
    skipBasicInfo: 'Skip & Start Survey',

    // Feedback Survey Page
    surveyTitle: 'Student Experience Survey',
    surveySubtitle:
      'Take your time. Every question is optional—skip any question or section you prefer not to answer.',
    stepOf: 'Step',
    of: 'of',
    basicInfoStepLabel: 'Basic Context',
    writtenStepLabel: 'Written Reflection',
    reviewStepLabel: 'Review & Submit',
    skipQuestion: 'Clear / Skip question',
    skipSection: 'Skip this section',
    previousBtn: 'Previous',
    nextBtn: 'Next',
    editBasicInfo: 'Edit Optional Basic Info',
    writtenTitle: 'Share Your Story or Reflection (Optional)',
    writtenSubtitle:
      'In your own words, what has your experience been like regarding classroom freedom, curiosity, pressure, or student participation?',
    writtenPrivacyReminder:
      'Privacy Reminder: Please do NOT include your name, your school/college name, phone number, email address, or exact location. All written stories stay private until reviewed by a moderator.',
    writtenPlaceholder:
      'Write openly and respectfully about your day-to-day student experience...',
    piiWarningText:
      'Your text appears to contain an email, phone number, or link. Please remove any personal contact details before submitting.',
    reviewTitle: 'Review Before Submitting',
    reviewSubtitle:
      'Check your progress below. You can go back to change or skip anything before sending.',
    answeredCountLabel: 'Questions Answered',
    writtenIncludedLabel: 'Written Reflection Included',
    yesText: 'Yes (held privately for moderation)',
    noText: 'No written comment added',
    submitFeedbackBtn: 'Submit Anonymous Feedback',
    submittingBtn: 'Submitting...',
    submitSuccessTitle: 'Thank You — Your Voice Has Been Recorded',
    submitSuccessLive:
      'Your anonymous responses have been added to the national dataset. If you included a written story, it remains private until reviewed by a moderator.',
    submitSuccessDemo:
      'Demo Mode: Your response was saved locally in your browser for testing. Configure Supabase credentials to store submissions in a live PostgreSQL database.',
    viewInsightsBtn: 'Explore Student Insights',
    submitAnotherBtn: 'Return to Home',
    errEmpty: 'Please answer at least one question or write a short reflection before submitting.',
    errCooldown: 'Please wait a few seconds before submitting another response.',
    errGeneric: 'Could not submit your feedback right now. Please try again.',

    // Insights Page
    insightsTitle: 'National Student Insights',
    insightsSubtitle:
      'Aggregated perspectives from voluntary student submissions across India.',
    voluntaryDisclaimerTitle: 'Voluntary Survey Notice',
    voluntaryDisclaimerText:
      'StudentVoice India is a voluntary, self-selected student feedback platform—not a scientifically representative national poll. Results reflect only the students who chose to participate and should not be generalized to every school or state.',
    privacyThresholdTitle: 'Privacy Protection Threshold',
    privacyThresholdText:
      'To protect participant anonymity, state-level response counts are displayed only for states or union territories with at least 5 responses. We never publish state rankings, freedom scores, or institutional leaderboards.',
    stateParticipationTitle: 'Participation Volume by State / UT',
    stateParticipationNote:
      'Sorted alphabetically. Shows participation counts only—never a ranking or comparison of freedom.',
    belowThresholdNote: 'Responses from states/UTs with fewer than 5 submissions (grouped for privacy)',
    noStatesAboveThreshold:
      'No individual state has reached the minimum privacy threshold of 5 responses yet.',
    freedomStatsTitle: 'Freedom of Expression Overview',
    flexibilityStatsTitle: 'Learning Flexibility Overview',
    participationStatsTitle: 'Participation in School Decisions & Classroom Independence',
    categoryOverviewTitle: 'Average Rating Across All 7 Dimensions (1 to 5 Scale)',
    responsesLabel: 'responses',

    // Stories Page
    storiesTitle: 'Moderated Student Stories',
    storiesSubtitle:
      'Real reflections shared by students across India. Every submission stays private until reviewed to remove any accidental personal or school details.',
    filterLanguageLabel: 'Language',
    filterAllLanguages: 'All Languages',
    filterEducationLabel: 'Education Level',
    filterAllEducation: 'All Levels',
    noStoriesTitle: 'No Moderated Stories Match Your Filter',
    noStoriesText:
      'Written submissions remain private until reviewed by an administrator, or none match the selected filter yet.',
    moderationShieldNote:
      'Moderated for safety: names, institutions, and contact details are never published.',

    // About & Privacy Pages
    aboutTitle: 'About StudentVoice India',
    privacyTitle: 'Privacy & Identity-Minimizing Design',

    // Admin Dashboard
    adminTitle: 'Administrator Moderation & Analytics',
    adminSubtitle: 'Protected moderation workspace for authorized reviewers only.',
  },
  hi: {
    brandName: 'स्टूडेंटवॉयस इंडिया',
    tagline: 'हर छात्र की आवाज़ मायने रखती है। हर आवाज़ सुनी जानी चाहिए।',
    navHome: 'होम',
    navFeedback: 'अनुभव साझा करें',
    navInsights: 'छात्र अंतर्दृष्टि',
    navStories: 'छात्र कहानियाँ',
    navAbout: 'परिचय',
    navPrivacy: 'गोपनीयता',
    navAdmin: 'एडमिन',
    demoBannerTitle: 'डेमो मोड सक्रिय है (बैकएंड कॉन्फ़िगर नहीं है)',
    demoBannerText:
      'Supabase क्रेडेंशियल सेट नहीं हैं। यहाँ दिखाया गया डेटा केवल प्रदर्शन (Demo Preview) के लिए है और इसे वास्तविक सर्वेक्षण परिणाम नहीं माना जाना चाहिए। आपके द्वारा सबमिट किया गया फीडबैक केवल आपके ब्राउज़र में स्थानीय रूप से सहेजा जाता है।',
    heroBadge: 'स्वतंत्र • गैर-दलीय • पहचान-न्यूनतम डिज़ाइन',
    heroTitle: 'हर छात्र की एक आवाज़ है।',
    heroSubtitle:
      'अपने अनुभव साझा करें। अपने विचार व्यक्त करें। भारत में छात्र जीवन की वास्तविकताओं को समझने में हमारी मदद करें।',
    heroCtaPrimary: 'अपना अनुभव साझा करें',
    heroCtaSecondary: 'छात्र अंतर्दृष्टि देखें',
    statTotalResponses: 'कुल प्रतिक्रियाएँ',
    statStatesRepresented: 'शामिल राज्य व केंद्र शासित प्रदेश',
    statExperiencesShared: 'समीक्षित साझा कहानियाँ',
    statDemoSuffix: '(डेमो प्रीव्यू)',
    homePillarsTitle: 'सात आयामों पर छात्रों के अनुभव',
    homePillarsSubtitle:
      'किसी भी राजनीतिक दल, संगठन या विचारधारा को बढ़ावा दिए बिना पूरे भारत के छात्रों के विविध दृष्टिकोण सुनने के लिए संतुलित और निष्पक्ष प्रश्न।',
    homeTrustTitle: 'सुरक्षा और तटस्थता पर आधारित',
    homeTrust1Title: 'पहचान-न्यूनतम संग्रह',
    homeTrust1Desc:
      'हम कभी भी आपका नाम, फोन नंबर, ईमेल, स्कूल/कॉलेज का नाम, सटीक पता या जन्मतिथि नहीं पूछते।',
    homeTrust2Title: 'समीक्षित कहानियाँ',
    homeTrust2Desc:
      'सभी लिखित अनुभव तब तक निजी रहते हैं जब तक मॉडरेटर उनकी समीक्षा न कर लें, ताकि कोई व्यक्तिगत जानकारी उजागर न हो।',
    homeTrust3Title: 'गोपनीयता-प्रथम आँकड़े',
    homeTrust3Desc:
      'राज्य-स्तरीय संख्या केवल पर्याप्त भागीदारी होने पर ही दिखाई जाती है, और हम राज्यों की कोई रैंकिंग नहीं बनाते।',
    footerInitiativeNote:
      'स्टूडेंटवॉयस इंडिया एक स्वतंत्र, गैर-दलीय छात्र फीडबैक पहल है और यह कोई आधिकारिक सरकारी सर्वेक्षण नहीं है।',
    footerRights: 'भारत भर में सुरक्षित, सम्मानजनक और खुले छात्र संवाद के लिए निर्मित।',

    // Basic Info Page
    basicInfoTitle: 'वैकल्पिक बुनियादी जानकारी',
    basicInfoSubtitle:
      'सामान्य संदर्भ साझा करने से राष्ट्रीय विश्लेषण बेहतर होता है। नीचे दिए गए सभी विकल्प पूरी तरह वैकल्पिक हैं—आप इन्हें छोड़ सकते हैं।',
    basicInfoStateLabel: 'राज्य या केंद्र शासित प्रदेश (वैकल्पिक)',
    basicInfoStatePlaceholder: 'राज्य / केंद्र शासित प्रदेश चुनें या खाली छोड़ें',
    basicInfoEduLabel: 'शिक्षा स्तर (वैकल्पिक)',
    basicInfoEduPlaceholder: 'अपना वर्तमान शिक्षा स्तर चुनें',
    basicInfoSchoolLabel: 'संस्थान का प्रकार (वैकल्पिक)',
    basicInfoSchoolPlaceholder: 'अपने संस्थान का प्रकार चुनें',
    basicInfoLangLabel: 'पसंदीदा सर्वेक्षण भाषा',
    neverCollectTitle: 'हम क्या कभी एकत्र नहीं करते',
    neverCollectList:
      'पूरा नाम • फोन नंबर • ईमेल पता • स्कूल या कॉलेज का नाम • सटीक पता • जन्मतिथि • जीपीएस लोकेशन',
    continueToSurvey: 'सर्वेक्षण जारी रखें',
    skipBasicInfo: 'छोड़ें और सर्वेक्षण शुरू करें',

    // Feedback Survey Page
    surveyTitle: 'छात्र अनुभव सर्वेक्षण',
    surveySubtitle:
      'आराम से उत्तर दें। हर प्रश्न वैकल्पिक है—आप किसी भी प्रश्न या खंड को छोड़ सकते हैं।',
    stepOf: 'चरण',
    of: 'में से',
    basicInfoStepLabel: 'बुनियादी संदर्भ',
    writtenStepLabel: 'लिखित विचार',
    reviewStepLabel: 'समीक्षा व सबमिट',
    skipQuestion: 'उत्तर हटाएँ / प्रश्न छोड़ें',
    skipSection: 'यह खंड छोड़ें',
    previousBtn: 'पिछला',
    nextBtn: 'अगला',
    editBasicInfo: 'वैकल्पिक बुनियादी जानकारी बदलें',
    writtenTitle: 'अपना अनुभव या विचार साझा करें (वैकल्पिक)',
    writtenSubtitle:
      'अपने शब्दों में बताएं कि कक्षा की स्वतंत्रता, जिज्ञासा, परीक्षा दबाव या छात्र भागीदारी को लेकर आपका अनुभव कैसा रहा है?',
    writtenPrivacyReminder:
      'गोपनीयता चेतावनी: कृपया अपना नाम, स्कूल/कॉलेज का नाम, फोन नंबर, ईमेल या सटीक पता न लिखें। सभी लिखित अनुभव समीक्षा होने तक निजी रहते हैं।',
    writtenPlaceholder: 'अपने दैनिक छात्र अनुभव के बारे में खुलकर और सम्मानपूर्वक लिखें...',
    piiWarningText:
      'आपके पाठ में ईमेल, फोन नंबर या लिंक जैसा विवरण दिख रहा है। कृपया सबमिट करने से पहले कोई भी व्यक्तिगत संपर्क जानकारी हटा दें।',
    reviewTitle: 'सबमिट करने से पहले समीक्षा करें',
    reviewSubtitle:
      'नीचे अपनी प्रगति देखें। भेजने से पहले आप किसी भी चरण पर वापस जाकर बदलाव कर सकते हैं।',
    answeredCountLabel: 'उत्तर दिए गए प्रश्न',
    writtenIncludedLabel: 'लिखित अनुभव शामिल',
    yesText: 'हाँ (समीक्षा के लिए निजी रूप से सुरक्षित)',
    noText: 'कोई लिखित टिप्पणी नहीं जोड़ी गई',
    submitFeedbackBtn: 'गुमनाम फीडबैक सबमिट करें',
    submittingBtn: 'सबमिट हो रहा है...',
    submitSuccessTitle: 'धन्यवाद — आपकी आवाज़ दर्ज हो गई है',
    submitSuccessLive:
      'आपकी गुमनाम प्रतिक्रियाएँ राष्ट्रीय डेटासेट में जोड़ दी गई हैं। यदि आपने लिखित अनुभव साझा किया है, तो वह मॉडरेटर द्वारा समीक्षा किए जाने तक निजी रहेगा।',
    submitSuccessDemo:
      'डेमो मोड: परीक्षण के लिए आपकी प्रतिक्रिया आपके ब्राउज़र में स्थानीय रूप से सहेजी गई है। लाइव डेटाबेस में सहेजने के लिए Supabase क्रेडेंशियल कॉन्फ़िगर करें।',
    viewInsightsBtn: 'छात्र अंतर्दृष्टि देखें',
    submitAnotherBtn: 'होम पेज पर लौटें',
    errEmpty: 'कृपया सबमिट करने से पहले कम से कम एक प्रश्न का उत्तर दें या संक्षिप्त विचार लिखें।',
    errCooldown: 'कृपया अगली प्रतिक्रिया सबमिट करने से पहले कुछ सेकंड प्रतीक्षा करें।',
    errGeneric: 'अभी आपका फीडबैक सबमिट नहीं हो सका। कृपया पुनः प्रयास करें।',

    // Insights Page
    insightsTitle: 'राष्ट्रीय छात्र अंतर्दृष्टि',
    insightsSubtitle: 'भारत भर के छात्रों द्वारा स्वेच्छा से साझा किए गए अनुभवों का समग्र विश्लेषण।',
    voluntaryDisclaimerTitle: 'स्वैच्छिक सर्वेक्षण सूचना',
    voluntaryDisclaimerText:
      'स्टूडेंटवॉयस इंडिया एक स्वैच्छिक छात्र फीडबैक मंच है—यह कोई वैज्ञानिक रूप से प्रतिनिधित्व करने वाला राष्ट्रीय जनमत सर्वेक्षण नहीं है। ये आँकड़े केवल उन्हीं छात्रों के अनुभव दर्शाते हैं जिन्होंने स्वेच्छा से भाग लिया।',
    privacyThresholdTitle: 'गोपनीयता संरक्षण सीमा',
    privacyThresholdText:
      'प्रतिभागियों की पहचान सुरक्षित रखने के लिए, राज्य-स्तरीय संख्या केवल तभी दिखाई जाती है जब किसी राज्य/केंद्र शासित प्रदेश से कम से कम 5 प्रतिक्रियाएँ प्राप्त हों। हम राज्यों की कोई रैंकिंग या लीडरबोर्ड नहीं बनाते।',
    stateParticipationTitle: 'राज्य / केंद्र शासित प्रदेश के अनुसार भागीदारी',
    stateParticipationNote:
      'वर्णमाला क्रम में। यह केवल भागीदारी संख्या दिखाता है—स्वतंत्रता की तुलना या रैंकिंग नहीं।',
    belowThresholdNote: '5 से कम प्रतिक्रियाओं वाले राज्यों/केंद्र शासित प्रदेशों का समग्र योग (गोपनीयता हेतु)',
    noStatesAboveThreshold: 'अभी किसी एकल राज्य ने 5 प्रतिक्रियाओं की न्यूनतम गोपनीयता सीमा पूरी नहीं की है।',
    freedomStatsTitle: 'अभिव्यक्ति की स्वतंत्रता का अवलोकन',
    flexibilityStatsTitle: 'सीखने के लचीलेपन का अवलोकन',
    participationStatsTitle: 'निर्णयों में भागीदारी और कक्षा में स्वतंत्रता',
    categoryOverviewTitle: 'सभी 7 आयामों का औसत स्कोर (1 से 5 स्केल)',
    responsesLabel: 'प्रतिक्रियाएँ',

    // Stories Page
    storiesTitle: 'समीक्षित छात्र कहानियाँ',
    storiesSubtitle:
      'भारत भर के छात्रों के वास्तविक विचार। किसी भी अनजाने व्यक्तिगत विवरण को हटाने के लिए हर कहानी समीक्षा होने तक निजी रहती है।',
    filterLanguageLabel: 'भाषा',
    filterAllLanguages: 'सभी भाषाएँ',
    filterEducationLabel: 'शिक्षा स्तर',
    filterAllEducation: 'सभी स्तर',
    noStoriesTitle: 'आपके फ़िल्टर के अनुसार कोई कहानी नहीं मिली',
    noStoriesText:
      'लिखित अनुभव मॉडरेटर द्वारा समीक्षा किए जाने तक निजी रहते हैं, या अभी चयनित फ़िल्टर से मेल खाती कोई कहानी उपलब्ध नहीं है।',
    moderationShieldNote: 'सुरक्षा हेतु समीक्षित: नाम, संस्थान और संपर्क विवरण कभी प्रकाशित नहीं किए जाते।',

    // About & Privacy Pages
    aboutTitle: 'स्टूडेंटवॉयस इंडिया के बारे में',
    privacyTitle: 'गोपनीयता और पहचान-न्यूनतम डिज़ाइन',

    // Admin Dashboard
    adminTitle: 'एडमिन मॉडरेशन व विश्लेषण डैशबोर्ड',
    adminSubtitle: 'केवल अधिकृत समीक्षकों के लिए सुरक्षित मॉडरेशन कार्यक्षेत्र।',
  },
};
