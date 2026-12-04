import type { SurveyCategory, SurveyQuestion } from '../types/survey';

export const SURVEY_CATEGORIES: SurveyCategory[] = [
  {
    id: 'freedom_of_expression',
    title: {
      en: 'Freedom of Expression',
      hi: 'अभिव्यक्ति की स्वतंत्रता',
    },
    description: {
      en: 'How openly students can share perspectives, ask challenging questions, and express diverse ideas.',
      hi: 'छात्र कक्षा और परिसर में अपने विचार, प्रश्न और विविध दृष्टिकोण कितनी सहजता से साझा कर पाते हैं।',
    },
  },
  {
    id: 'classroom_independence',
    title: {
      en: 'Classroom Independence',
      hi: 'कक्षा में स्वतंत्रता',
    },
    description: {
      en: 'Opportunities for independent thinking, student-led discussions, and self-directed study.',
      hi: 'स्वतंत्र चिंतन, छात्र-नेतृत्व वाली चर्चाओं और स्व-निर्देशित अध्ययन के अवसर।',
    },
  },
  {
    id: 'learning_flexibility',
    title: {
      en: 'Learning Flexibility',
      hi: 'सीखने का लचीलापन',
    },
    description: {
      en: 'Choices across subjects, learning methods, and space to explore personal interests.',
      hi: 'विषयों, सीखने के तरीकों और व्यक्तिगत रुचियों को आगे बढ़ाने में मिलने वाला लचीलापन।',
    },
  },
  {
    id: 'creativity_and_innovation',
    title: {
      en: 'Creativity and Innovation',
      hi: 'रचनात्मकता और नवाचार',
    },
    description: {
      en: 'Support for original projects, arts, experiments, and problem-solving beyond rote learning.',
      hi: 'रटने से आगे बढ़कर मौलिक प्रोजेक्ट्स, कला, प्रयोगों और समस्या-समाधान को मिलने वाला प्रोत्साहन।',
    },
  },
  {
    id: 'examination_pressure',
    title: {
      en: 'Examination Pressure',
      hi: 'परीक्षा का दबाव',
    },
    description: {
      en: 'How assessments, marks, and academic expectations affect daily student wellbeing and curiosity.',
      hi: 'परीक्षाएँ, अंक और शैक्षणिक अपेक्षाएँ छात्रों के दैनिक मानसिक स्वास्थ्य और जिज्ञासा को कैसे प्रभावित करती हैं।',
    },
  },
  {
    id: 'teacher_student_relationships',
    title: {
      en: 'Teacher-Student Relationships',
      hi: 'शिक्षक-छात्र संबंध',
    },
    description: {
      en: 'Mutual respect, mentorship, and how approachable educators are when students seek guidance.',
      hi: 'आपसी सम्मान, मार्गदर्शन और सहायता मांगने पर शिक्षकों का व्यवहार।',
    },
  },
  {
    id: 'participation_in_school_decisions',
    title: {
      en: 'Participation in School Decisions',
      hi: 'संस्थान के निर्णयों में भागीदारी',
    },
    description: {
      en: 'Whether students are consulted on campus life, rules, clubs, and academic environments.',
      hi: 'क्या परिसर के नियमों, कार्यक्रमों और शैक्षणिक वातावरण से जुड़े निर्णयों में छात्रों की राय ली जाती है।',
    },
  },
];

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  // 1. Freedom of Expression
  {
    id: 'fe_1',
    categoryId: 'freedom_of_expression',
    type: 'scale',
    prompt: {
      en: 'I feel comfortable sharing my honest opinions in class, even when they differ from the majority view.',
      hi: 'मैं कक्षा में अपने ईमानदार विचार साझा करने में सहज महसूस करता/करती हूँ, भले ही वे बहुमत की राय से अलग हों।',
    },
    scaleLabels: {
      low: { en: '1 — Strongly Disagree', hi: '1 — बिल्कुल असहमत' },
      mid: { en: '3 — Neutral / Sometimes', hi: '3 — तटस्थ / कभी-कभी' },
      high: { en: '5 — Strongly Agree', hi: '5 — पूर्णतः सहमत' },
    },
  },
  {
    id: 'fe_2',
    categoryId: 'freedom_of_expression',
    type: 'choice',
    prompt: {
      en: 'When a student respectfully questions a concept or textbook statement, how is it usually received?',
      hi: 'जब कोई छात्र किसी अवधारणा या पाठ्यपुस्तक के कथन पर सम्मानपूर्वक सवाल उठाता है, तो सामान्यतः क्या प्रतिक्रिया होती है?',
    },
    options: [
      { value: 'encouraged', label: { en: 'Openly welcomed and discussed', hi: 'खुले दिल से स्वागत और चर्चा होती है' } },
      { value: 'mixed', label: { en: 'Depends on the teacher or topic', hi: 'यह शिक्षक या विषय पर निर्भर करता है' } },
      { value: 'discouraged', label: { en: 'Usually discouraged or brushed aside', hi: 'अक्सर हतोत्साहित या अनदेखा किया जाता है' } },
      { value: 'unsure', label: { en: 'Students rarely try to question', hi: 'छात्र शायद ही कभी सवाल पूछते हैं' } },
    ],
  },

  // 2. Classroom Independence
  {
    id: 'ci_1',
    categoryId: 'classroom_independence',
    type: 'scale',
    prompt: {
      en: 'In my classes, students are encouraged to think independently rather than only follow fixed answers.',
      hi: 'मेरी कक्षाओं में छात्रों को केवल तय उत्तर मानने के बजाय स्वतंत्र रूप से सोचने के लिए प्रोत्साहित किया जाता है।',
    },
    scaleLabels: {
      low: { en: '1 — Strongly Disagree', hi: '1 — बिल्कुल असहमत' },
      mid: { en: '3 — Neutral / Sometimes', hi: '3 — तटस्थ / कभी-कभी' },
      high: { en: '5 — Strongly Agree', hi: '5 — पूर्णतः सहमत' },
    },
  },
  {
    id: 'ci_2',
    categoryId: 'classroom_independence',
    type: 'choice',
    prompt: {
      en: 'How are discussions and group activities mostly guided in your classroom?',
      hi: 'आपकी कक्षा में चर्चाएँ और समूह गतिविधियाँ मुख्यतः कैसे संचालित होती हैं?',
    },
    options: [
      { value: 'student_led', label: { en: 'Mostly student-led with teacher support', hi: 'मुख्यतः छात्र-नेतृत्व वाली, शिक्षक के सहयोग से' } },
      { value: 'collaborative', label: { en: 'Balanced mix of teacher and student input', hi: 'शिक्षक और छात्र दोनों की संतुलित भागीदारी' } },
      { value: 'teacher_directed', label: { en: 'Mostly one-way lecture or instruction', hi: 'मुख्यतः एकतरफा व्याख्यान या निर्देश' } },
      { value: 'varies', label: { en: 'Varies widely across subjects', hi: 'विभिन्न विषयों में काफी भिन्न होता है' } },
    ],
  },

  // 3. Learning Flexibility
  {
    id: 'lf_1',
    categoryId: 'learning_flexibility',
    type: 'scale',
    prompt: {
      en: 'I have enough flexibility to explore subjects, electives, or projects that match my personal interests.',
      hi: 'मेरे पास अपनी रुचि के अनुसार विषय, वैकल्पिक पाठ्यक्रम या प्रोजेक्ट चुनने का पर्याप्त लचीलापन है।',
    },
    scaleLabels: {
      low: { en: '1 — Very Limited', hi: '1 — बहुत सीमित' },
      mid: { en: '3 — Moderate', hi: '3 — मध्यम' },
      high: { en: '5 — Very Flexible', hi: '5 — अत्यधिक लचीला' },
    },
  },
  {
    id: 'lf_2',
    categoryId: 'learning_flexibility',
    type: 'choice',
    prompt: {
      en: 'Which approach best describes everyday learning in your school or college?',
      hi: 'आपके स्कूल या कॉलेज में दैनिक पढ़ाई के तरीके को कौन-सा विकल्प सबसे बेहतर दर्शाता है?',
    },
    options: [
      { value: 'inquiry_based', label: { en: 'Concept understanding and practical inquiry', hi: 'अवधारणा की समझ और व्यावहारिक खोज' } },
      { value: 'balanced', label: { en: 'Mix of syllabus focus and practical exploration', hi: 'पाठ्यक्रम और व्यावहारिक समझ का संतुलन' } },
      { value: 'memorization', label: { en: 'Mostly syllabus completion and memorization', hi: 'मुख्यतः पाठ्यक्रम पूरा करना और रटना' } },
      { value: 'self_paced', label: { en: 'Includes self-paced or digital learning options', hi: 'स्व-गति या डिजिटल सीखने के विकल्प शामिल हैं' } },
    ],
  },

  // 4. Creativity and Innovation
  {
    id: 'cr_1',
    categoryId: 'creativity_and_innovation',
    type: 'scale',
    prompt: {
      en: 'Original ideas, creative expression, and new approaches to solving problems are valued at my institution.',
      hi: 'मेरे संस्थान में मौलिक विचारों, रचनात्मक अभिव्यक्ति और समस्या-समाधान के नए तरीकों को महत्व दिया जाता है।',
    },
    scaleLabels: {
      low: { en: '1 — Rarely Valued', hi: '1 — बहुत कम महत्व' },
      mid: { en: '3 — Moderately Valued', hi: '3 — मध्यम महत्व' },
      high: { en: '5 — Strongly Valued', hi: '5 — अत्यधिक महत्व' },
    },
  },
  {
    id: 'cr_2',
    categoryId: 'creativity_and_innovation',
    type: 'choice',
    prompt: {
      en: 'How often do you participate in hands-on projects, arts, labs, or innovation activities?',
      hi: 'आपको प्रयोगात्मक प्रोजेक्ट्स, कला, लैब या नवाचार गतिविधियों में भाग लेने का अवसर कितनी बार मिलता है?',
    },
    options: [
      { value: 'frequently', label: { en: 'Frequently (weekly or monthly)', hi: 'अक्सर (साप्ताहिक या मासिक)' } },
      { value: 'occasionally', label: { en: 'Occasionally (a few times a term)', hi: 'कभी-कभी (सत्र में कुछ बार)' } },
      { value: 'rarely', label: { en: 'Rarely (once a year or less)', hi: 'शायद ही कभी (साल में एक बार या कम)' } },
      { value: 'never', label: { en: 'Almost never available', hi: 'लगभग कभी उपलब्ध नहीं' } },
    ],
  },

  // 5. Examination Pressure
  {
    id: 'ep_1',
    categoryId: 'examination_pressure',
    type: 'scale',
    prompt: {
      en: 'How manageable does academic and examination pressure feel in your current learning environment?',
      hi: 'आपके वर्तमान शिक्षण वातावरण में परीक्षा और शैक्षणिक दबाव कितना संभालने योग्य महसूस होता है?',
    },
    scaleLabels: {
      low: { en: '1 — Very Overwhelming', hi: '1 — अत्यधिक दबावपूर्ण' },
      mid: { en: '3 — Manageable at Times', hi: '3 — कभी-कभी संभालने योग्य' },
      high: { en: '5 — Well-Balanced', hi: '5 — पूरी तरह संतुलित' },
    },
  },
  {
    id: 'ep_2',
    categoryId: 'examination_pressure',
    type: 'choice',
    prompt: {
      en: 'What is the biggest source of academic pressure you experience, if any?',
      hi: 'यदि आप शैक्षणिक दबाव महसूस करते हैं, तो उसका सबसे बड़ा कारण क्या है?',
    },
    options: [
      { value: 'board_competitive', label: { en: 'High-stakes board or entrance exams', hi: 'बोर्ड या प्रतियोगी परीक्षाओं का दबाव' } },
      { value: 'frequent_tests', label: { en: 'Continuous tests, grades, and rankings', hi: 'लगातार टेस्ट, अंक और रैंकिंग' } },
      { value: 'parental_social', label: { en: 'Family or social expectations around marks', hi: 'अंकों को लेकर पारिवारिक या सामाजिक अपेक्षाएँ' } },
      { value: 'minimal_stress', label: { en: 'Assessment feels supportive and low-stress', hi: 'मूल्यांकन सहयोगी और कम तनावपूर्ण लगता है' } },
    ],
  },

  // 6. Teacher-Student Relationships
  {
    id: 'ts_1',
    categoryId: 'teacher_student_relationships',
    type: 'scale',
    prompt: {
      en: 'Teachers treat students with fairness, patience, and respect regardless of academic performance.',
      hi: 'शिक्षक शैक्षणिक अंकों की परवाह किए बिना छात्रों के साथ निष्पक्षता, धैर्य और सम्मान से व्यवहार करते हैं।',
    },
    scaleLabels: {
      low: { en: '1 — Strongly Disagree', hi: '1 — बिल्कुल असहमत' },
      mid: { en: '3 — Neutral / Mixed', hi: '3 — तटस्थ / मिश्रित' },
      high: { en: '5 — Strongly Agree', hi: '5 — पूर्णतः सहमत' },
    },
  },
  {
    id: 'ts_2',
    categoryId: 'teacher_student_relationships',
    type: 'choice',
    prompt: {
      en: 'When facing a learning or campus concern, how approachable do teachers feel?',
      hi: 'पढ़ाई या परिसर से जुड़ी किसी समस्या के समय शिक्षक कितने सुलभ और सहयोगी लगते हैं?',
    },
    options: [
      { value: 'very_approachable', label: { en: 'Very approachable and supportive', hi: 'बहुत सुलभ और सहयोगी' } },
      { value: 'somewhat_approachable', label: { en: 'Some teachers are approachable', hi: 'कुछ शिक्षक सुलभ हैं' } },
      { value: 'hesitant', label: { en: 'I usually hesitate to approach them', hi: 'मैं उनसे बात करने में हिचकिचाता/हिचकिचाती हूँ' } },
      { value: 'prefer_peers', label: { en: 'I mostly rely on classmates or family', hi: 'मैं मुख्यतः सहपाठियों या परिवार से मदद लेता/लेती हूँ' } },
    ],
  },

  // 7. Participation in School Decisions
  {
    id: 'pd_1',
    categoryId: 'participation_in_school_decisions',
    type: 'scale',
    prompt: {
      en: 'Students have meaningful opportunities to voice suggestions about rules, events, and campus facilities.',
      hi: 'छात्रों को नियमों, कार्यक्रमों और परिसर की सुविधाओं पर सुझाव देने के सार्थक अवसर मिलते हैं।',
    },
    scaleLabels: {
      low: { en: '1 — Strongly Disagree', hi: '1 — बिल्कुल असहमत' },
      mid: { en: '3 — Neutral / Sometimes', hi: '3 — तटस्थ / कभी-कभी' },
      high: { en: '5 — Strongly Agree', hi: '5 — पूर्णतः सहमत' },
    },
  },
  {
    id: 'pd_2',
    categoryId: 'participation_in_school_decisions',
    type: 'choice',
    prompt: {
      en: 'How are students typically included when institutional policies or schedules change?',
      hi: 'जब संस्थान के नियमों या समय-सारणी में बदलाव होता है, तो छात्रों को कैसे शामिल किया जाता है?',
    },
    options: [
      { value: 'active_consultation', label: { en: 'Through student councils or open feedback', hi: 'छात्र परिषद या खुले फीडबैक के माध्यम से' } },
      { value: 'feedback_occasionally', label: { en: 'Occasionally asked for informal input', hi: 'कभी-कभी अनौपचारिक राय ली जाती है' } },
      { value: 'informed_after', label: { en: 'Informed only after decisions are finalized', hi: 'निर्णय तय होने के बाद ही सूचना मिलती है' } },
      { value: 'not_involved', label: { en: 'Students are not involved in decisions', hi: 'निर्णयों में छात्रों की कोई भागीदारी नहीं होती' } },
    ],
  },
];
