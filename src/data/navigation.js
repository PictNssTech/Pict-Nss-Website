import { activityReader, campReader } from '../services/content';

// The website menu, also used in the footer. "loadYears" adds a list of the year pages.
export const MENU = [
  { label: 'Home', to: '/', icon: 'home' },
  { label: 'Activities', to: '/activities', icon: 'activities', loadYears: activityReader.fetchYears },
  { label: 'NSS Camp', to: '/camps', icon: 'camp', loadYears: campReader.fetchYears },
  { label: 'School Teaching', to: '/schoolteaching', icon: 'cap' },
  { label: 'Gallery', to: '/gallery', icon: 'image' },
  { label: 'Blogs', to: '/blogs', icon: 'news' },
  { label: 'Magazine', to: '/magazine', icon: 'book' },
  { label: 'Team', to: '/team', icon: 'users' }
];
