import { supabase } from '@/lib/supabase';

// Everything a profile is made of. The plan is in the "Flatmate profile: what she shows" doc.

export const NOT_SAY = 'Prefer not to say';

export const VITALS: Record<string, string[]> = {
  Work: ['Office', 'Hybrid', 'From home', 'Student'],
  Sleep: ['Early bird', 'Night owl', 'Depends'],
  Food: ['Veg', 'Eggetarian', 'Non-veg', 'Vegan'],
  Cooking: ['Cooks daily', 'Sometimes', 'Orders in'],
  Cleaning: ['Spotless', 'Tidy enough', 'Relaxed'],
  Guests: ['Rarely', 'Weekends', 'Often'],
  'Partner staying over': ['Never', 'Sometimes', 'Fine with it'],
  Smoking: ['No', 'Outside only', 'Yes'],
  Drinking: ['No', 'Sometimes', 'Yes'],
  Pets: ['Love them', 'Have one', 'No pets'],
};

export const LIKES = ['Cooking', 'Chai runs', 'Gym', 'Yoga', 'Reading', 'Movies', 'Music', 'Gaming', 'Plants', 'Travel', 'Art', 'Dancing', 'Running', 'Board games', 'Thrifting', 'Baking'];
export const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Kannada', 'Tamil', 'Telugu', 'Bengali', 'Gujarati', 'Punjabi', 'Malayalam', 'Rajasthani', 'Urdu'];

// At least one prompt must come from the first two groups, so every profile says something about sharing a home.
export const PROMPT_GROUPS: Record<string, string[]> = {
  'Living with me': [
    'Living with me is like', 'My flatmate green flag', 'My flatmate red flag', 'The chore I will happily do forever',
    'The chore I will pay to avoid', 'You will know I am home when', 'My room is usually', 'My weekday routine in one line',
  ],
  'House rules': [
    'The house rule I will not bend on', 'Please do not', 'Guests are welcome if', "Shared groceries: yes, no, or it's complicated",
    'The AC temperature I will fight for', 'Bills get split by', 'Quiet hours start at', 'We would get along if you',
  ],
  Kitchen: [
    'You will find me in the kitchen making', 'My 2 AM snack', 'The dish I will cook for you on day one', 'Chai or coffee, and how',
    'The masala I cannot live without', 'I will always share my', 'My Sunday breakfast', 'The food order I am not ashamed of',
  ],
  Weekends: [
    'My ideal Sunday at home', 'A perfect night in looks like', "Let's explore this together", 'My go-to weekend plan in this city',
    'Most likely to drag you to', 'The show we will binge together', 'I am secretly very good at', 'The way to win me over',
  ],
  'About me': [
    'I moved to this city because', 'My hometown is famous for', 'Two truths and a lie', 'I geek out on',
    'The best advice my mum gave me', 'A small thing that makes my day', 'I am looking for a flatmate who', 'Do not move in with me if',
  ],
};
export const HOME_PROMPTS = [...PROMPT_GROUPS['Living with me'], ...PROMPT_GROUPS['House rules']];

export type Prompt = { q: string; a: string };
export type Room = { rent?: number; deposit?: number; furnished?: string; bhk?: string };
export type Profile = {
  id: string; first_name: string; age: number; area_key: string; area_text?: string | null; role?: string; looking?: string; budget?: number | null;
  move_month?: string | null; vitals: Record<string, string>; likes: string[]; prompts: Prompt[]; photo_count: number;
  job?: string | null; hometown?: string | null; languages?: string[]; room?: Room | null; room_photo_count?: number;
};
export type Media = { photos: string[]; room: string[] };

export function monthName(m?: string | null) {
  if (!m) return '';
  const [y, mo] = m.split('-').map(Number);
  return new Date(y, mo - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}

export const rupees = (n?: number | null) => (n ? 'Rs ' + n.toLocaleString('en-IN') : '');

// The one line under her vitals that says what she has or needs.
export function flatLine(p: Profile, areaName: string) {
  const when = p.move_month ? `, from ${monthName(p.move_month)}` : '';
  if (p.looking === 'A flatmate for my flat' && p.room)
    return `Has a ${p.room.bhk || 'flat'} in ${areaName}, room free${when}${p.room.rent ? `, ${rupees(p.room.rent)}` : ''}`;
  const budget = p.budget ? `, up to ${rupees(p.budget)}` : '';
  if (p.looking === 'A flat with a flatmate') return `Looking for a flat in ${areaName}${budget}${when}`;
  if (p.looking === 'A flatmate to find a flat with') return `Looking for a flatmate to hunt for a flat together in ${areaName}${budget}${when}`;
  return `Open to sharing her flat or finding one in ${areaName}${budget}${when}`;
}

// Short-lived links to her photos (photos/{id}/1.jpg...) and room photos (photos/{id}/room-1.jpg...).
export async function loadMedia(p: Profile): Promise<Media> {
  if (!supabase) return { photos: [], room: [] };
  const paths = [
    ...Array.from({ length: p.photo_count }, (_, i) => `${p.id}/${i + 1}.jpg`),
    ...Array.from({ length: p.room_photo_count || 0 }, (_, i) => `${p.id}/room-${i + 1}.jpg`),
  ];
  if (!paths.length) return { photos: [], room: [] };
  const { data } = await supabase.storage.from('photos').createSignedUrls(paths, 3600);
  const urls = (data || []).map(d => d.signedUrl || '');
  return { photos: urls.slice(0, p.photo_count), room: urls.slice(p.photo_count) };
}
