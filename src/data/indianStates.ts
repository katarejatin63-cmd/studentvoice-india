import type { EducationLevel, Language, SchoolType } from '../types/survey';

export interface StateOption {
  value: string;
  label: Record<Language, string>;
}

export const INDIAN_STATES_AND_UTS: StateOption[] = [
  { value: 'Andaman and Nicobar Islands', label: { en: 'Andaman and Nicobar Islands', hi: 'अंडमान और निकोबार द्वीप समूह' } },
  { value: 'Andhra Pradesh', label: { en: 'Andhra Pradesh', hi: 'आंध्र प्रदेश' } },
  { value: 'Arunachal Pradesh', label: { en: 'Arunachal Pradesh', hi: 'अरुणाचल प्रदेश' } },
  { value: 'Assam', label: { en: 'Assam', hi: 'असम' } },
  { value: 'Bihar', label: { en: 'Bihar', hi: 'बिहार' } },
  { value: 'Chandigarh', label: { en: 'Chandigarh', hi: 'चंडीगढ़' } },
  { value: 'Chhattisgarh', label: { en: 'Chhattisgarh', hi: 'छत्तीसगढ़' } },
  { value: 'Dadra and Nagar Haveli and Daman and Diu', label: { en: 'Dadra and Nagar Haveli and Daman and Diu', hi: 'दादरा और नगर हवेली और दमन और दीव' } },
  { value: 'Delhi', label: { en: 'Delhi (NCT)', hi: 'दिल्ली (राष्ट्रीय राजधानी क्षेत्र)' } },
  { value: 'Goa', label: { en: 'Goa', hi: 'गोवा' } },
  { value: 'Gujarat', label: { en: 'Gujarat', hi: 'गुजरात' } },
  { value: 'Haryana', label: { en: 'Haryana', hi: 'हरियाणा' } },
  { value: 'Himachal Pradesh', label: { en: 'Himachal Pradesh', hi: 'हिमाचल प्रदेश' } },
  { value: 'Jammu and Kashmir', label: { en: 'Jammu and Kashmir', hi: 'जम्मू और कश्मीर' } },
  { value: 'Jharkhand', label: { en: 'Jharkhand', hi: 'झारखंड' } },
  { value: 'Karnataka', label: { en: 'Karnataka', hi: 'कर्नाटक' } },
  { value: 'Kerala', label: { en: 'Kerala', hi: 'केरल' } },
  { value: 'Ladakh', label: { en: 'Ladakh', hi: 'लद्दाख' } },
  { value: 'Lakshadweep', label: { en: 'Lakshadweep', hi: 'लक्षद्वीप' } },
  { value: 'Madhya Pradesh', label: { en: 'Madhya Pradesh', hi: 'मध्य प्रदेश' } },
  { value: 'Maharashtra', label: { en: 'Maharashtra', hi: 'महाराष्ट्र' } },
  { value: 'Manipur', label: { en: 'Manipur', hi: 'मणिपुर' } },
  { value: 'Meghalaya', label: { en: 'Meghalaya', hi: 'मेघालय' } },
  { value: 'Mizoram', label: { en: 'Mizoram', hi: 'मिजोरम' } },
  { value: 'Nagaland', label: { en: 'Nagaland', hi: 'नागालैंड' } },
  { value: 'Odisha', label: { en: 'Odisha', hi: 'ओडिशा' } },
  { value: 'Puducherry', label: { en: 'Puducherry', hi: 'पुदुचेरी' } },
  { value: 'Punjab', label: { en: 'Punjab', hi: 'पंजाब' } },
  { value: 'Rajasthan', label: { en: 'Rajasthan', hi: 'राजस्थान' } },
  { value: 'Sikkim', label: { en: 'Sikkim', hi: 'सिक्किम' } },
  { value: 'Tamil Nadu', label: { en: 'Tamil Nadu', hi: 'तमिलनाडु' } },
  { value: 'Telangana', label: { en: 'Telangana', hi: 'तेलंगाना' } },
  { value: 'Tripura', label: { en: 'Tripura', hi: 'त्रिपुरा' } },
  { value: 'Uttar Pradesh', label: { en: 'Uttar Pradesh', hi: 'उत्तर प्रदेश' } },
  { value: 'Uttarakhand', label: { en: 'Uttarakhand', hi: 'उत्तराखंड' } },
  { value: 'West Bengal', label: { en: 'West Bengal', hi: 'पश्चिम बंगाल' } },
  { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', hi: 'बताना नहीं चाहते' } },
];

export const EDUCATION_LEVELS: { value: EducationLevel; label: Record<Language, string> }[] = [
  { value: 'middle_school', label: { en: 'Middle School (Classes 6–8)', hi: 'माध्यमिक विद्यालय (कक्षा 6–8)' } },
  { value: 'secondary', label: { en: 'Secondary School (Classes 9–10)', hi: 'हाई स्कूल (कक्षा 9–10)' } },
  { value: 'higher_secondary', label: { en: 'Higher Secondary (Classes 11–12)', hi: 'उच्च माध्यमिक (कक्षा 11–12)' } },
  { value: 'undergraduate', label: { en: 'Undergraduate (College / University)', hi: 'स्नातक (कॉलेज / विश्वविद्यालय)' } },
  { value: 'postgraduate', label: { en: 'Postgraduate / Research', hi: 'स्नातकोत्तर / शोध' } },
  { value: 'diploma_vocational', label: { en: 'Diploma / ITI / Vocational', hi: 'डिप्लोमा / आईटीआई / व्यावसायिक' } },
  { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', hi: 'बताना नहीं चाहते' } },
];

export const SCHOOL_TYPES: { value: SchoolType; label: Record<Language, string> }[] = [
  { value: 'government', label: { en: 'Government / State Public School or College', hi: 'सरकारी / राज्य विद्यालय या कॉलेज' } },
  { value: 'central_govt', label: { en: 'Central Govt (KV / JNV / Central University)', hi: 'केंद्रीय विद्यालय / नवोदय / केंद्रीय संस्थान' } },
  { value: 'private_aided', label: { en: 'Government-Aided Private Institution', hi: 'सरकारी सहायता प्राप्त निजी संस्थान' } },
  { value: 'private_unaided', label: { en: 'Private Unaided School or University', hi: 'निजी गैर-सहायता प्राप्त स्कूल या विश्वविद्यालय' } },
  { value: 'open_distance', label: { en: 'Open / Distance Learning (NIOS / IGNOU)', hi: 'मुक्त / दूरस्थ शिक्षा (NIOS / IGNOU)' } },
  { value: 'other', label: { en: 'Other Learning Environment', hi: 'अन्य शिक्षण संस्थान' } },
  { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', hi: 'बताना नहीं चाहते' } },
];

export function getStateLabel(value: string | null | undefined, lang: Language): string {
  if (!value) return lang === 'hi' ? 'बताना नहीं चाहते' : 'Not specified';
  const match = INDIAN_STATES_AND_UTS.find((s) => s.value === value);
  return match ? match.label[lang] : value;
}

export function getEducationLabel(value: string | null | undefined, lang: Language): string {
  if (!value) return lang === 'hi' ? 'बताना नहीं चाहते' : 'Not specified';
  const match = EDUCATION_LEVELS.find((e) => e.value === value);
  return match ? match.label[lang] : value;
}

export function getSchoolTypeLabel(value: string | null | undefined, lang: Language): string {
  if (!value) return lang === 'hi' ? 'बताना नहीं चाहते' : 'Not specified';
  const match = SCHOOL_TYPES.find((s) => s.value === value);
  return match ? match.label[lang] : value;
}
