// Everything about the wedding lives here. Edit this file for the final details.
export const WEDDING = {
  bride: { name: 'Aarzoo', parents: 'Gurpreet & Rajwinder', contact: { name: 'Gurpreet', phone: '+91 98140 12345' } },
  groom: { name: 'Prabhsimran', parents: 'Harjinder & Manpreet', contact: { name: 'Harjinder', phone: '+91 98765 43210' } },
  date: '2027-01-31T19:30:00+05:30',
  dateParts: { day: '31', month: 'January', year: '2027', when: 'Sunday evening, from 7:30' },
  rsvpBy: '10 January 2027',
  whatsapp: '919876543210',
  hashtag: '#PrabhKiAarzoo',
  venue: { name: 'The Ivory Courtyard', address: 'Zirakpur – Patiala Highway, Zirakpur, Punjab' },
  events: [
    { name: 'Mehndi',    icon: '0 0',       day: 'Friday, 29 January',   time: '4:00 pm', venue: "The bride's home, Mohali" },
    { name: 'Sangeet',   icon: '100% 0',    day: 'Saturday, 30 January', time: '7:00 pm', venue: 'The Lotus Banquet, Chandigarh' },
    { name: 'Wedding',   icon: '0 100%',    day: 'Sunday, 31 January',   time: '7:30 pm', venue: 'The Ivory Courtyard, Zirakpur' },
    { name: 'Reception', icon: '100% 100%', day: 'Monday, 1 February',   time: '7:30 pm', venue: 'Rosewood Lawns, Zirakpur' },
  ],
} as const;

export const mapUrl = (q: string) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
