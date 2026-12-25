// The sections of the admin panel. "More" stays closed until it is clicked.
export const MAIN_MODULES = [
  { key: 'activities', name: 'Activities', icon: 'activities', description: 'NSS activities, awareness drives and campus initiatives.' },
  { key: 'camps', name: 'Camps', icon: 'camp', description: 'Special camps with their schedules, numbers and testimonials.' },
  { key: 'schoolteaching', name: 'School Teaching', icon: 'cap', description: 'Weekly school teaching sessions and workshops.' },
  { key: 'gallery', name: 'Gallery', icon: 'image', description: 'Photos from all events, by category and year.' },
  { key: 'magazine', name: 'Magazine', icon: 'book', description: 'Annual magazines, as a PDF or page by page.' }
];

export const MORE_MODULES = [
  { key: 'blogs', name: 'Blogs', icon: 'news', description: 'Stories by volunteers. Only admins can publish them.' },
  {
    key: 'team',
    name: 'Team',
    icon: 'users',
    description: 'Members by group and year. The website shows the latest year first.',
    filterBy: 'group',
    titleLabel: 'Name',
    dateLabel: 'Year',
    dateExample: 'e.g. 2026-27'
  }
];

export const AUDIT_LOG = { key: 'audit', name: 'Activity Log', icon: 'clock' };
