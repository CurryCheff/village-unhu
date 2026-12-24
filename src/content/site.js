// All text on the public site. A section with an empty list stays hidden until it is filled in.
export const site = {
  nav: [
    { label: 'Studios', href: '#studios' },
    { label: 'Residency', href: '#residency' },
    { label: 'Exhibitions', href: '#exhibitions' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact', cta: true },
  ],
  hero: {
    eyebrow: 'Contemporary art village',
    title: 'Art that grows from shared ground.',
    subtitle: 'Village Unhu is an artist-led project space in Zimbabwe, registered since 2009.',
    primaryCta: 'Apply or book',
    secondaryCta: "See what's on",
  },
  announcements: [
    'Studio tours at the end of every residency',
    'Exhibition openings every Thursday',
    'Residency applications open all year round',
  ],
  applyOrBook: {
    title: 'Apply or book',
    choices: [
      {
        id: 'residency',
        label: 'Residency',
        topic: 'Residency',
        message: 'Hi Village Unhu, I would like to ask about applying for a residency.',
      },
      {
        id: 'exhibition-space',
        label: 'Exhibition space',
        topic: 'Apply for an exhibition space',
        message: 'Hi Village Unhu, I would like to ask about exhibition space.',
      },
      {
        id: 'book-a-room',
        label: 'Book a room',
        topic: 'Book a room',
        message: 'Hi Village Unhu, I would like to ask about booking a room.',
      },
    ],
  },
  // Each entry: { label: 'Artist of the month', value: '...' }
  thisWeek: [],
  pullQuote:
    'Unhu is the Shona idea of becoming fully human through others — a village built on generosity, care and making together.',
  studios: {
    title: 'Studios',
    intro: 'Village Unhu started as a studio space.',
    cards: [
      {
        id: 'open-studios',
        title: 'Studio space',
        cta: 'Get in touch',
        topic: 'Studios',
        whatsappMessageId: 'studios',
      },
      {
        id: 'sewing-crochet',
        title: 'Sewing and crochet',
        cta: 'Ask about sewing and crochet',
        topic: 'Workshops',
        whatsappMessageId: 'workshops',
      },
    ],
  },
  residency: {
    title: 'Residency at Mutare',
    description:
      'The residency takes place at the Mutare space. It runs from two weeks to six months, with five intakes a year and applications open all year round.',
    details: [
      { label: 'Location', value: 'Mutare' },
      { label: 'Length', value: 'Two weeks to six months' },
      { label: 'Intakes', value: 'Five a year' },
      { label: 'Applications', value: 'Open all year round' },
      { label: 'Includes', value: 'Studio and accommodation' },
      { label: 'Open to', value: 'Fine art, sound and performance artists' },
    ],
  },
  exhibitions: {
    title: 'Exhibitions',
    openingLine: 'Exhibition openings every Thursday.',
    // Each entry: { id, title, date: '2027-01-22', description }
    items: [],
  },
  // Each entry: { id, title, artist, image }
  gallery: [],
  about: {
    title: 'Unhu: being human, together.',
    facts: [
      'Village Unhu is an artist-led project space in Zimbabwe, registered since 2009.',
      'It started as a studio space.',
    ],
    exchanges: ['the UK (including Glasgow)', 'Turkey', 'France', 'South Africa', 'Namibia', 'Mauritius', 'Switzerland'],
    artFairs: [
      'FNB Joburg Art Fair (since 2015)',
      'Investec Cape Town Art Fair (since 2017)',
      '1:54 London (2016)',
      'Armory Show (2016)',
      'RMB Latitude Online (2024)',
    ],
    schoolProgrammes:
      'Artists give art lessons and mini art camps in schools, and schools visit the space.',
  },
  // Each entry: { question, answer }
  faq: [],
  longTable: {
    title: 'The long table',
    description: 'The long table is a monthly gathering.',
    cta: 'Get in touch',
    topic: 'Something else',
  },
  locations: [
    { name: 'Harare', address: '1 Rowland Square, Milton Park' },
    { name: 'Mutare', address: '999 Mount Wolseley / Drifters, Mutare Road' },
  ],
  hours: [
    { days: 'Monday', hours: 'By appointment only' },
    { days: 'Tuesday to Friday', hours: '9am to 5pm' },
    { days: 'Saturday', hours: '9am to 12:00' },
    { days: 'Sunday', hours: 'Closed' },
    { days: 'Public holidays', hours: 'Closed' },
  ],
  // Each entry: { name, role, bio }
  team: [],
  // Each entry: { quote, name }
  testimonials: [],
  contact: {
    email: 'villageunhu@gmail.com',
    phones: ['+263 774 630 656', '+263 772 751 455'],
    whatsapp: '+263 772 751 455',
    socials: [{ label: 'Facebook', href: 'https://www.facebook.com/villageunhu.villageunhu' }],
  },
  contactTopics: ['Studios', 'Residency', 'Exhibitions', 'Apply for an exhibition space', 'Book a room', 'Workshops', 'Something else'],
  whatsappMessages: [
    {
      id: 'studios',
      label: 'Studio space',
      message: 'Hi Village Unhu, I would like to ask about the studio space.',
    },
    {
      id: 'residency',
      label: 'Residency',
      message: 'Hi Village Unhu, I would like to ask about the residency.',
    },
    {
      id: 'workshops',
      label: 'Sewing and crochet',
      message: 'Hi Village Unhu, I would like to ask about sewing and crochet.',
    },
    {
      id: 'exhibition-space',
      label: 'Exhibition space',
      message: 'Hi Village Unhu, I would like to ask about exhibition space.',
    },
    {
      id: 'book-a-room',
      label: 'Book a room',
      message: 'Hi Village Unhu, I would like to ask about booking a room.',
    },
    {
      id: 'exhibitions',
      label: 'Exhibitions',
      message: 'Hi Village Unhu, I would like to ask about exhibitions.',
    },
    {
      id: 'general',
      label: 'General enquiry',
      message: 'Hi Village Unhu, I would like to get in touch.',
    },
  ],
};
