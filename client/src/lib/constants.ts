export type Category = 'kids' | 'school' | 'govt' | 'it' | 'biz';
export type Language = 'en' | 'hinglish' | 'hindi';
export type TeacherId = 'story' | 'mentor' | 'strict' | 'founder';

export const BRAND = {
  name: 'Learn With Sarthak',
  founder: 'Sarthak Vijayvargiya',
  priceInr: 999,
  regularPriceInr: 2499,
  freeDailyDoubts: 15,
};

export const CATEGORIES: { id: Category; title: string; sub: string; line: string; bg: string; fg: string }[] = [
  { id: 'kids', title: 'Nursery – 5th', sub: 'Alphabet, numbers, stories', line: 'Learn counting with stories, pictures and songs.', bg: '#F9E9EF', fg: '#B4235A' },
  { id: 'school', title: 'Class 6 – 12', sub: 'Maths, Science, Board exams', line: 'Newton’s third law, explained with a cricket ball.', bg: '#E7EEF9', fg: '#1D4ED8' },
  { id: 'govt', title: 'Government Exams', sub: 'SSC, UPSC, Banking, Railways', line: 'Parliament’s two houses, explained like two rooms with their own rules.', bg: '#FBEBDD', fg: '#B4531B' },
  { id: 'it', title: 'IT & Coding', sub: 'Python, DSA, Web Development', line: 'A loop is like sipping chai — repeat until the cup is empty.', bg: '#E4F0E6', fg: '#15803D' },
  { id: 'biz', title: 'Sales & Finance', sub: 'Sales, Finance, Management', line: 'A balance sheet is a shop’s cash box and its account book.', bg: '#E6EEFC', fg: '#1E40AF' },
];

export const LANGUAGES: { id: Language; label: string; sample: string }[] = [
  { id: 'en', label: 'English', sample: 'Let’s understand percentages using slices of a pizza.' },
  { id: 'hinglish', label: 'Hinglish', sample: 'Chaliye, percentage ko pizza ke slices se samajhte hain.' },
  { id: 'hindi', label: 'हिंदी', sample: 'चलिए, प्रतिशत को पिज़्ज़ा के टुकड़ों से समझते हैं।' },
];

export const TEACHERS: { id: TeacherId; name: string; role: string; initial: string; line: string; bg: string; fg: string }[] = [
  { id: 'story', name: 'Meera', role: 'Storyteller', initial: 'M', line: 'Once upon a time, the number 7 set out to meet 8… and that’s how addition began.', bg: '#F9E9EF', fg: '#B4235A' },
  { id: 'mentor', name: 'Aarav', role: 'Friendly Mentor', initial: 'A', line: 'No stress — think of Polity like the rules of a house. The Constitution is the rulebook.', bg: '#FDF1E7', fg: '#B4531B' },
  { id: 'strict', name: 'Mr. Sharma', role: 'Strict Pro', initial: 'S', line: 'Definition first, then an example, then practice. Keep your notebook ready.', bg: '#EFF4FF', fg: '#1E40AF' },
  { id: 'founder', name: 'Kabir', role: 'Street-Smart Founder', initial: 'K', line: 'A sales funnel is like a chai stall — not every passer-by buys, but every customer was once a passer-by.', bg: '#E4F0E6', fg: '#15803D' },
];

export const teacherById = (id?: string) => TEACHERS.find((t) => t.id === id) || TEACHERS[1];
export const languageLabel = (id?: string) => LANGUAGES.find((l) => l.id === id)?.label || 'English';
