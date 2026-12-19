import goalTravel from './goal-travel.jpg';
import goalHome from './goal-home.jpg';
import goalEducation from './goal-education.jpg';
import goalGeneral from './goal-general.jpg';

const KEYWORD_RULES = [
  {
    keywords: ['travel', 'trip', 'vacation', 'flight', 'europe', 'bali', 'tour', 'holiday', 'japan', 'goa'],
    image: goalTravel,
    label: 'Scenic coastal travel destination',
  },
  {
    keywords: ['home', 'house', 'apartment', 'rent', 'furniture', 'flat', 'mortgage', 'renovation', 'room'],
    image: goalHome,
    label: 'Modern sunlit architectural home interior',
  },
  {
    keywords: ['edu', 'study', 'college', 'tuition', 'course', 'degree', 'masters', 'laptop', 'book', 'exam'],
    image: goalEducation,
    label: 'Minimalist sunlit study and books desk',
  },
];

export const getGoalCover = (title = '') => {
  const normalized = title.toLowerCase();
  const match = KEYWORD_RULES.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw))
  );
  if (match) return match;
  return {
    image: goalGeneral,
    label: 'Minimalist ceramic and brass wealth savings composition',
  };
};
