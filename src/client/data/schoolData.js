export const SCHOOL_INFO = {
  name: 'Junior Delhi School',
  branch: 'Paibigha (Gaya)',
  fullName: 'Junior Delhi School, Paibigha (Gaya)',
  nameHindi: 'जूनियर दिल्ली स्कूल, पैबिघा (गया)',
  tagline: 'Great Place To Grow',
  principalName: 'Niranjan Kumar',
  networkBadge: '258+ Schools in 22 States',
  classesSummary: 'Pre-Nursery | Nursery | LKG | UKG | Std. I to Vth',
  address: 'Near Surya Mandir, Paibigha, Gaya, Bihar',
  schoolCode: 'JDS/BR/GAY/PAI',
  phoneDisplay: '+91 74887 71539',
  phoneLink: 'tel:+917488771539',
  whatsappNumber: '917488771539',
  whatsappLink: `https://wa.me/917488771539?text=${encodeURIComponent(
    'Namaste! Main Junior Delhi School, Paibigha (Gaya) ke admission aur fees ke baare me jaankari lena chahta/chahti hoon. Kripya details share karein.\n\nHello! I would like to enquire about admissions and fee structure at Junior Delhi School, Paibigha (Gaya).'
  )}`,
  email: 'paibigha@juniordelhischool.com',
  emailLink: 'mailto:paibigha@juniordelhischool.com',
  timings: 'Mon – Sat · 8:30 AM – 2:00 PM',
  established: 'Grand Opening · 16 Jan 2026',
  session: '2026–27',
  mapsLink:
    'https://www.google.com/maps/place/Junior+Delhi+School+Pai+Bigha/@25.046505,84.9206662,791m/data=!3m1!1e3!4m15!1m8!3m7!1s0x398d338063c9bdd3:0xc72ed4d971e5a95d!2sJunior+Delhi+School+Pai+Bigha!8m2!3d25.0465055!4d84.9205726!10e5!16s%2Fg%2F11zgrd39pn!3m5!1s0x398d338063c9bdd3:0xc72ed4d971e5a95d!2sJunior+Delhi+School+Pai+Bigha!8m2!3d25.0465055!4d84.9205726',
  mapsEmbed: 'https://maps.google.com/maps?q=25.0465055,84.9205726&z=16&output=embed',
  logo: '/images/jds/logo.jpg',
  logoAlt: '/images/jds/logo-alt.jpg',
};

export const BRAND_TOKENS = {
  R: '2px',
  DISPLAY_FONT: "'Outfit', 'Plus Jakarta Sans', sans-serif",
  BODY_FONT: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif",
  RAINBOW_STRIPE:
    'linear-gradient(90deg, #00923F 0% 20%, #FFD100 20% 40%, #E31E24 40% 60%, #0284C7 60% 80%, #7C3AED 80% 100%)',
  COLORS: {
    green: '#00923F',
    greenDark: '#007030',
    greenSoft: '#ECFDF3',
    yellow: '#FFD100',
    amber: '#D97706',
    yellowSoft: '#FFFBEB',
    red: '#E31E24',
    redDark: '#B91C1C',
    redSoft: '#FEF2F2',
    blue: '#0284C7',
    blueSoft: '#F0F9FF',
    violet: '#7C3AED',
    violetSoft: '#F5F3FF',
    orange: '#EA580C',
    orangeSoft: '#FFF7ED',
    dark: '#0B1F1A',
    darkAlt: '#0F172A',
    ink: '#0F172A',
    body: '#475569',
    muted: '#64748B',
    border: '#E2E8F0',
    surface: '#FFFFFF',
    cream: '#FAFAF7',
  },
};

export const NAV_LINKS = [
  { label: 'Home', to: '/', color: '#00923F' },
  { label: 'About', to: '/about', color: '#E31E24' },
  { label: 'Programs', to: '/programs', color: '#0284C7' },
  { label: 'Admissions', to: '/admissions', color: '#D97706' },
  { label: 'Gallery', to: '/gallery', color: '#7C3AED' },
  { label: 'Contact', to: '/contact', color: '#EA580C' },
];

export const HERO_SLIDES = [
  {
    src: '/images/jds/students-teacher-group.jpg',
    tag: 'ADMISSIONS OPEN 2026–27 · 258+ SCHOOLS IN 22 STATES',
    title: 'Junior Delhi School',
    highlight: 'Great Place To Grow',
    subtitle:
      'A joyful, safe, and future-ready CBSE-aligned English medium preschool & primary school in Paibigha, Gaya nurturing curious minds from Pre-Nursery through Std. Vth.',
    accent: '#FFD100',
    caption: 'Our Happy Students & Educators at Paibigha Campus',
    objectPosition: 'center 18%',
  },
  {
    src: '/images/jds/rainbow-kids.jpg',
    tag: 'HOLISTIC CHILDHOOD · JOYFUL LEARNING',
    title: 'Happy Learners,',
    highlight: 'Brighter Tomorrow',
    subtitle:
      'Trained caring teachers, vibrant play zones, structured assemblies, and daily activity-based learning that builds lifelong confidence.',
    accent: '#00923F',
    caption: 'Joyful Outdoor Learning & Celebrations',
    objectPosition: 'center 25%',
  },
  {
    src: '/images/jds/teachers-day-group-2.jpg',
    tag: 'TEACHERS’ DAY & FAMILY BONDING · PAIBIGHA',
    title: 'Where Every Child',
    highlight: 'Feels Valued & Loved',
    subtitle:
      'Personal attention, moral values, Navodaya & Sainik School foundation readiness, and warm teacher–student mentorship every day.',
    accent: '#E31E24',
    caption: 'Teachers’ Day Celebration at Junior Delhi School, Paibigha',
    objectPosition: 'center 18%',
  },
  {
    src: '/images/jds/playground-group.webp',
    tag: 'ACTIVITY-BASED · SAFE PLAYGROUND',
    title: 'Active Play,',
    highlight: 'Curious Minds',
    subtitle:
      'Hands-on Montessori tools, creative arts, phonics, storytelling, and early numeracy designed around each child’s natural pace.',
    accent: '#FFD100',
    caption: 'Our Happy Students & Educators',
    objectPosition: 'center 28%',
  },
  {
    src: '/images/jds/campus-building.jpg',
    tag: 'NEAR SURYA MANDIR · PAIBIGHA, GAYA',
    title: 'Modern Campus,',
    highlight: 'Trusted JDS Network',
    subtitle:
      'Smart classrooms, computer lab, CCTV-secured premises, and personal attention — bringing India’s loved preschool heritage to Paibigha.',
    accent: '#0284C7',
    caption: 'Junior Delhi School Paibigha Campus',
    objectPosition: 'center center',
  },
];

export const PROGRAMS = [
  {
    id: 'play-group',
    code: '01',
    category: 'Pre-Primary',
    title: 'Play Group / Pre-Nursery',
    age: '2 – 2.5 Years',
    schedule: '3 Hours / Day · Mon – Sat',
    color: '#00923F',
    softBg: '#ECFDF3',
    image: '/images/jds/rainbow-kids.jpg',
    objectPosition: 'center 22%',
    summary:
      'A warm, gentle first step into school life focused on sensory play, music, rhymes, movement, and joyful social bonding.',
    highlights: [
      'Sensory play & motor skill development',
      'Action rhymes, music & storytelling',
      'Sharing, manners & self-help habits',
      'Safe child-friendly play environment',
    ],
  },
  {
    id: 'nursery',
    code: '02',
    category: 'Pre-Primary',
    title: 'Nursery',
    age: '3 – 3.5 Years',
    schedule: '3.5 Hours / Day · Mon – Sat',
    color: '#E31E24',
    softBg: '#FEF2F2',
    image: '/images/jds/students-teacher-group.jpg',
    objectPosition: 'center 18%',
    summary:
      'Builds confident communication, phonics awareness, early number sense, fine motor control, and love for art and discovery.',
    highlights: [
      'Phonics, picture reading & vocabulary',
      'Hands-on numbers, shapes & colors',
      'Drawing, coloring & craft expression',
      'Interactive smart-TV visual learning',
    ],
  },
  {
    id: 'lkg',
    code: '03',
    category: 'Pre-Primary',
    title: 'LKG (Lower KG)',
    age: '4 – 4.5 Years',
    schedule: '4 Hours / Day · Mon – Sat',
    color: '#0284C7',
    softBg: '#F0F9FF',
    image: '/images/jds/montessori-blocks.jpg',
    objectPosition: 'center 22%',
    summary:
      'Structured reading and writing readiness blended with Montessori block logic, Hindi & English fluency, and STEAM exploration.',
    highlights: [
      'English & Hindi reading/writing readiness',
      'Foundational math & logical puzzles',
      'Environmental awareness & good values',
      'Guided STEAM curiosity activities',
    ],
  },
  {
    id: 'ukg',
    code: '04',
    category: 'Pre-Primary',
    title: 'UKG (Upper KG)',
    age: '5 Years',
    schedule: '4.5 Hours / Day · Mon – Sat',
    color: '#D97706',
    softBg: '#FFFBEB',
    image: '/images/jds/teachers-day-group-1.jpg',
    objectPosition: 'center 18%',
    summary:
      'Prepares young scholars seamlessly for formal primary school with fluent comprehension, arithmetic confidence, and stage presence.',
    highlights: [
      'Sentence framing & confident speaking',
      'Addition, subtraction & spatial concepts',
      'Science observation & nature projects',
      'Show-and-tell & leadership activities',
    ],
  },
  {
    id: 'primary',
    code: '05',
    category: 'Primary Std. I–V',
    title: 'Primary Wing (Std. I – Vth)',
    age: '6 – 11 Years',
    schedule: 'Full Morning Session · Mon – Sat',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    image: '/images/jds/smart-classroom.jpg',
    objectPosition: 'center center',
    summary:
      'Strong academic foundations across English, Hindi, Mathematics, EVS/Science, Social Studies, Computer Lab & competitive readiness.',
    highlights: [
      'CBSE-aligned English medium curriculum',
      'Navodaya & Sainik School foundation preparation',
      'Practical Computer Lab & smart TV walls',
      'Sports, moral values & discipline',
    ],
  },
  {
    id: 'day-care',
    code: '06',
    category: 'Day Care',
    title: 'Day Care & Activity Club',
    age: '1.5 – 8 Years',
    schedule: 'Flexible Extended Hours',
    color: '#EA580C',
    softBg: '#FFF7ED',
    image: '/images/jds/teachers-day-group-2.jpg',
    objectPosition: 'center 18%',
    summary:
      'A homely, supervised, and engaging after-school space designed for working parents with creative play, rest, and guided homework time.',
    highlights: [
      'CCTV-monitored safe care environment',
      'Festival crafts, games & storytelling',
      'Nutritious meal break & rest routine',
      'Homework guidance & caring staff',
    ],
  },
];

export const CELEBRATION_HIGHLIGHTS = [
  {
    src: '/images/jds/janmashtami-radha-krishna.jpg',
    tag: 'JANMASHTAMI',
    title: 'Radha–Krishna Costume Day',
    desc: 'Celebrating culture and joy as little ones dressed as Krishna and Radha right in front of our JDS Paibigha campus banner.',
    color: '#E31E24',
    objectPosition: 'center 15%',
  },
  {
    src: '/images/jds/janmashtami-celebration.jpg',
    tag: 'CULTURAL SPIRIT',
    title: 'Floral Tribute & Blessings',
    desc: 'Our educator welcoming the little Radha–Krishna performers with flowers surrounded by cheering classmates.',
    color: '#00923F',
    objectPosition: 'center 15%',
  },
  {
    src: '/images/jds/teachers-day-group-1.jpg',
    tag: 'TEACHERS’ DAY',
    title: 'Gratitude, Pens & Smiles',
    desc: 'Students honoring their beloved teacher with handwritten Teachers’ Day greetings, chocolates, and colorful gifts.',
    color: '#0284C7',
    objectPosition: 'center 18%',
  },
  {
    src: '/images/jds/birthday-celebration.jpg',
    tag: 'BIRTHDAY JOY',
    title: 'Personal Birthday Greeting Cards',
    desc: 'Every child’s special day is celebrated warmly with personalized Principal greeting cards and sweet treats.',
    color: '#D97706',
    objectPosition: 'center 15%',
  },
];

export const WHY_JDS = [
  {
    code: '01',
    title: 'CCTV Secured Campus',
    desc: 'Monitored campus entry, child-safe corridors, and strict visitor verification protocols so parents have total peace of mind.',
    color: '#00923F',
    iconKey: 'security',
  },
  {
    code: '02',
    title: 'Qualified & Caring Teachers',
    desc: 'Warm, trained educators who understand early childhood psychology and nurture every learner with patience and affection.',
    color: '#FFD100',
    iconKey: 'teachers',
  },
  {
    code: '03',
    title: 'Activity-Based & STEAM Learning',
    desc: 'Experiential JIL & STEAM modules turn abstract lessons into hands-on puzzles, art, experiments, and joyful discovery.',
    color: '#E31E24',
    iconKey: 'steam',
  },
  {
    code: '04',
    title: 'Parent Mobile App & Updates',
    desc: 'Stay closely connected to your child’s attendance, notices, fee updates, homework, and school celebrations anytime.',
    color: '#0284C7',
    iconKey: 'app',
  },
  {
    code: '05',
    title: 'Child Safety First',
    desc: 'Rounded child-friendly desks, hygienic washrooms, clean drinking water, first-aid readiness, and attentive support staff.',
    color: '#7C3AED',
    iconKey: 'safety',
  },
  {
    code: '06',
    title: 'Holistic Development',
    desc: 'Equal emphasis on academics, physical fitness, moral values, spoken English confidence, creativity, and social etiquette.',
    color: '#EA580C',
    iconKey: 'holistic',
  },
];

export const CURRICULUM_PILLARS = [
  {
    code: '01',
    title: 'Move & Grow',
    subtitle: 'Physical & Motor Development',
    color: '#00923F',
    softBg: '#ECFDF3',
    desc: 'Outdoor play, yoga, rhythm movement, and fine-motor tools (blocks, threading, crayons) that build strength and coordination.',
  },
  {
    code: '02',
    title: 'Listen & Express',
    subtitle: 'Language & Communication',
    color: '#E31E24',
    softBg: '#FEF2F2',
    desc: 'Phonics, bilingual Hindi–English conversation, storytelling, rhymes, and stage activities that spark confident speech.',
  },
  {
    code: '03',
    title: 'Think & Discover',
    subtitle: 'Cognitive & STEAM Skills',
    color: '#0284C7',
    softBg: '#F0F9FF',
    desc: 'Sorting, patterns, early numeracy, computer familiarity, and playful inquiry aligned with NEP foundational principles.',
  },
  {
    code: '04',
    title: 'Imagine & Create',
    subtitle: 'Creative & Social Values',
    color: '#D97706',
    softBg: '#FFFBEB',
    desc: 'Mosaic art, drawing, festival crafts, teamwork, empathy, and respect that shape happy, responsible young citizens.',
  },
];

export const STEAM_FOUR_CS = [
  { letter: 'C', title: 'Creativity', desc: 'Open-ended art, craft & imaginative role-play.', color: '#E31E24' },
  { letter: 'C', title: 'Collaboration', desc: 'Group puzzles, assemblies & sharing games.', color: '#00923F' },
  { letter: 'C', title: 'Communication', desc: 'Storytelling, rhymes & bilingual expression.', color: '#0284C7' },
  { letter: 'C', title: 'Critical Thinking', desc: 'Montessori blocks, patterns & curiosity tasks.', color: '#D97706' },
];

export const DAILY_SCHEDULE = [
  { time: '08:30 AM – 08:50 AM', activity: 'Warm Welcome & Free Play', focus: 'Social greeting, comfort settling & sensory toys', color: '#00923F' },
  { time: '08:50 AM – 09:15 AM', activity: 'Morning Assembly & Rhymes', focus: 'Prayer, national awareness, action songs & exercise', color: '#D97706' },
  { time: '09:15 AM – 10:15 AM', activity: 'Core Literacy & Numeracy', focus: 'Phonics, Hindi/English letters & fun math concepts', color: '#0284C7' },
  { time: '10:15 AM – 10:45 AM', activity: 'Healthy Snack & Hygiene Break', focus: 'Handwashing, table manners & independent eating', color: '#EA580C' },
  { time: '10:45 AM – 11:45 AM', activity: 'Montessori / STEAM / Smart TV Lab', focus: 'Blocks, puzzles, visual stories & discovery play', color: '#7C3AED' },
  { time: '11:45 AM – 12:45 PM', activity: 'Art, Craft & Outdoor Games', focus: 'Drawing, clay/mosaic craft & playground fun', color: '#E31E24' },
  { time: '12:45 PM – 01:30 PM', activity: 'Recap, Storytelling & Departure', focus: 'Day review, good habits & safe parent handover', color: '#00923F' },
];

export const CAMPUS_FACILITIES = [
  {
    title: 'Paibigha Campus Exterior',
    tag: 'CAMPUS',
    color: '#00923F',
    image: '/images/jds/campus-building.jpg',
    desc: 'Bright, welcoming building located right near Surya Mandir, Paibigha with dedicated gated entry and outdoor slide play zone.',
  },
  {
    title: 'Smart Classroom & Murals',
    tag: 'DIGITAL LEARNING',
    color: '#0284C7',
    image: '/images/jds/smart-classroom.jpg',
    desc: 'Vibrant classroom equipped with digital wall TV, colorful cartoon desks, bilingual Hindi–English alphabet & calendar murals.',
  },
  {
    title: 'Dedicated Computer Lab',
    tag: 'TECH READY',
    color: '#E31E24',
    image: '/images/jds/computer-lab.jpg',
    desc: 'Early digital literacy workstations enabling primary students to build foundational computer confidence from a young age.',
  },
  {
    title: 'Principal & Admin Office',
    tag: 'ADMINISTRATION',
    color: '#D97706',
    image: '/images/jds/principal-office.jpg',
    desc: 'Organized parent-counselling desk and welcoming administration space with first-aid readiness and open communication.',
  },
];

export const GALLERY_CATEGORIES = [
  'All',
  "Teachers' Day & Bonding",
  'Festivals & Celebrations',
  'Campus & Classrooms',
  'Learning & Play',
];

export const GALLERY_IMAGES = [
  {
    src: '/images/jds/students-teacher-group.jpg',
    title: 'Happy Classmates & Educator',
    category: "Teachers' Day & Bonding",
    color: '#00923F',
    objectPosition: 'center 18%',
    caption: 'Smiling students of Junior Delhi School, Paibigha posing proudly with their caring teacher.',
  },
  {
    src: '/images/jds/janmashtami-radha-krishna.jpg',
    title: 'Janmashtami Radha–Krishna Day',
    category: 'Festivals & Celebrations',
    color: '#E31E24',
    objectPosition: 'center 14%',
    caption: 'Students dressed in vibrant Krishna & Radha attire in front of the JDS Paibigha banner.',
  },
  {
    src: '/images/jds/teachers-day-group-1.jpg',
    title: 'Teachers’ Day Gift & Greeting Session',
    category: "Teachers' Day & Bonding",
    color: '#0284C7',
    objectPosition: 'center 18%',
    caption: 'Students presenting pens, chocolates, and heartfelt wishes to their teacher on Teachers’ Day.',
  },
  {
    src: '/images/jds/janmashtami-celebration.jpg',
    title: 'Janmashtami Floral Tribute',
    category: 'Festivals & Celebrations',
    color: '#D97706',
    objectPosition: 'center 14%',
    caption: 'Our educator offering flowers during the joyful Janmashtami celebration with students.',
  },
  {
    src: '/images/jds/birthday-celebration.jpg',
    title: 'Birthday Wishes & Greeting Card',
    category: 'Festivals & Celebrations',
    color: '#7C3AED',
    objectPosition: 'center 14%',
    caption: 'Warm birthday celebration with a handwritten Principal greeting card and chocolates.',
  },
  {
    src: '/images/jds/teachers-day-group-2.jpg',
    title: 'Junior Wing Teachers’ Day Gathering',
    category: "Teachers' Day & Bonding",
    color: '#EA580C',
    objectPosition: 'center 18%',
    caption: 'Eleven cheerful students gathered with their teacher to celebrate Teachers’ Day.',
  },
  {
    src: '/images/jds/principal-smiling.jpg',
    title: 'Principal Niranjan Kumar & Student',
    category: "Teachers' Day & Bonding",
    color: '#00923F',
    objectPosition: 'center 14%',
    caption: 'Principal Niranjan Kumar sharing a warm smile and encouragement with a young learner.',
  },
  {
    src: '/images/jds/happy-teachers-day-card.jpg',
    title: 'Handmade Happy Teachers’ Day Card',
    category: "Teachers' Day & Bonding",
    color: '#E31E24',
    objectPosition: 'center 14%',
    caption: 'A proud moment as a young student presents his handmade Teachers’ Day greeting card.',
  },
  {
    src: '/images/jds/teachers-day-gift.jpg',
    title: 'Teachers’ Day Golden Token',
    category: "Teachers' Day & Bonding",
    color: '#D97706',
    objectPosition: 'center 14%',
    caption: 'Principal Niranjan Kumar receiving a golden Teachers’ Day gift box from a student.',
  },
  {
    src: '/images/jds/teachers-day-card-table.jpg',
    title: 'Greeting Cards & Celebration Treats',
    category: "Teachers' Day & Bonding",
    color: '#0284C7',
    objectPosition: 'center 14%',
    caption: 'Handmade balloon greeting card, gift pens, and sweet treats shared on Teachers’ Day.',
  },
  {
    src: '/images/jds/principal-student-1.jpg',
    title: 'Mentorship & Care at Principal Desk',
    category: "Teachers' Day & Bonding",
    color: '#7C3AED',
    objectPosition: 'center 14%',
    caption: 'Principal Niranjan Kumar interacting warmly with a student alongside the JDS Prospectus.',
  },
  {
    src: '/images/jds/principal-student-2.jpg',
    title: 'Student Bonding Moments',
    category: "Teachers' Day & Bonding",
    color: '#EA580C',
    objectPosition: 'center 14%',
    caption: 'Every learner receives personal warmth, guidance, and encouragement at JDS Paibigha.',
  },
  {
    src: '/images/jds/principal-student-3.jpg',
    title: 'Sweet Celebration Moment',
    category: "Teachers' Day & Bonding",
    color: '#00923F',
    objectPosition: 'center 14%',
    caption: 'A cheerful student celebrating with chocolates at the Principal’s office.',
  },
  {
    src: '/images/jds/principal-student-4.jpg',
    title: 'Encouraging Young Girls to Shine',
    category: "Teachers' Day & Bonding",
    color: '#E31E24',
    objectPosition: 'center 14%',
    caption: 'Warm one-on-one interaction building trust and confidence in our youngest students.',
  },
  {
    src: '/images/jds/principal-student-5.jpg',
    title: 'Smiles & Appreciation',
    category: "Teachers' Day & Bonding",
    color: '#D97706',
    objectPosition: 'center 14%',
    caption: 'Celebrating curiosity and kindness with chocolates and gifts at JDS Paibigha.',
  },
  {
    src: '/images/jds/rainbow-kids.jpg',
    title: 'Rainbow Friendship Day',
    category: 'Learning & Play',
    color: '#E31E24',
    objectPosition: 'center 22%',
    caption: 'Little learners celebrating teamwork and joy around the giant rainbow cutout outdoors.',
  },
  {
    src: '/images/jds/playground-group.webp',
    title: 'Morning Play Zone Assembly',
    category: 'Learning & Play',
    color: '#00923F',
    objectPosition: 'center 25%',
    caption: 'Our energetic students and teachers together in the green play area beside colorful slides.',
  },
  {
    src: '/images/jds/classroom-drawing.jpg',
    title: 'Creative Coloring Session',
    category: 'Learning & Play',
    color: '#EA580C',
    objectPosition: 'center 20%',
    caption: 'Developing fine motor grip, color recognition, and joyful focus through drawing activities.',
  },
  {
    src: '/images/jds/montessori-blocks.jpg',
    title: 'Montessori Blocks & Peg Puzzles',
    category: 'Learning & Play',
    color: '#0284C7',
    objectPosition: 'center 22%',
    caption: 'Hands-on wooden sensorial blocks and puzzles sharpening spatial thinking and concentration.',
  },
  {
    src: '/images/jds/flower-mosaic-craft.jpg',
    title: 'Flower Paper-Mosaic Craft',
    category: 'Festivals & Celebrations',
    color: '#D97706',
    objectPosition: 'center 20%',
    caption: 'Collaborative group craft building patience, creativity, and teamwork on bright yellow mats.',
  },
  {
    src: '/images/jds/christmas-craft.jpg',
    title: 'Winter & Christmas Celebration',
    category: 'Festivals & Celebrations',
    color: '#7C3AED',
    objectPosition: 'center 20%',
    caption: 'Festive hands-on cotton & Santa craft activity teaching joy, culture, and sharing.',
  },
  {
    src: '/images/jds/campus-building.jpg',
    title: 'Junior Delhi School, Paibigha Campus',
    category: 'Campus & Classrooms',
    color: '#00923F',
    objectPosition: 'center center',
    caption: 'Our welcoming Paibigha campus exterior near Surya Mandir with safe gated entry.',
  },
  {
    src: '/images/jds/smart-classroom.jpg',
    title: 'Smart Classroom with Bilingual Walls',
    category: 'Campus & Classrooms',
    color: '#0284C7',
    objectPosition: 'center center',
    caption: 'Interactive TV, colorful child-sized benches, Hindi varnamala, English months & whiteboard.',
  },
  {
    src: '/images/jds/computer-lab.jpg',
    title: 'Student Computer Lab',
    category: 'Campus & Classrooms',
    color: '#E31E24',
    objectPosition: 'center center',
    caption: 'Dedicated desktop workstations introducing primary learners to essential computer skills.',
  },
  {
    src: '/images/jds/principal-office.jpg',
    title: 'Principal Desk & Counselling Room',
    category: 'Campus & Classrooms',
    color: '#D97706',
    objectPosition: 'center center',
    caption: 'A warm, organized space where parents meet our leadership for admissions and guidance.',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Parent of Aarav · Nursery',
    color: '#00923F',
    quote:
      'My son used to cry before going anywhere, and now he wakes up excited every morning for Junior Delhi School. The teachers treat every child with genuine love and patience.',
  },
  {
    name: 'Rajesh Kumar',
    role: 'Parent of Ananya · UKG',
    color: '#E31E24',
    quote:
      'Having smart TV classrooms, bilingual Hindi-English learning, and a proper computer lab right here in Paibigha is a blessing. We have seen wonderful confidence in our daughter.',
  },
  {
    name: 'Sunita Devi',
    role: 'Parent of Rohan · Std. I',
    color: '#0284C7',
    quote:
      'Clean environment, caring staff, safe gated campus near Surya Mandir, and regular activity updates — truly a great place for young children to grow in Gaya.',
  },
  {
    name: 'Amit Verma',
    role: 'Parent of Kavya · LKG',
    color: '#D97706',
    quote:
      'From Montessori puzzles to festival celebrations, every activity has a clear learning purpose. My daughter speaks rhymes and counts with such confidence now.',
  },
];

export const ADMISSION_STEPS = [
  {
    step: '01',
    title: 'Enquire Online or Call',
    desc: 'Submit the online admission form below, message us on WhatsApp, or call +91 74887 71539.',
    color: '#00923F',
  },
  {
    step: '02',
    title: 'Visit Paibigha Campus',
    desc: 'Tour our smart classrooms, computer lab & play area and meet our caring teachers in person.',
    color: '#D97706',
  },
  {
    step: '03',
    title: 'Submit Basic Documents',
    desc: 'Provide birth certificate, child & parent photos, Aadhaar copy, and transfer certificate (if applicable).',
    color: '#0284C7',
  },
  {
    step: '04',
    title: 'Confirm Admission',
    desc: 'Complete enrollment formalities, receive student welcome kit & uniform details, and start the journey!',
    color: '#E31E24',
  },
];

export const AGE_CRITERIA = [
  { program: 'Play Group / Pre-Nursery', age: '2 – 2.5 Years', wing: 'Pre-Primary', color: '#00923F' },
  { program: 'Nursery', age: '3 – 3.5 Years', wing: 'Pre-Primary', color: '#E31E24' },
  { program: 'LKG (Lower Kindergarten)', age: '4 – 4.5 Years', wing: 'Pre-Primary', color: '#0284C7' },
  { program: 'UKG (Upper Kindergarten)', age: '5 Years', wing: 'Pre-Primary', color: '#D97706' },
  { program: 'Std. I to Std. Vth', age: '6 – 11 Years', wing: 'Primary Wing', color: '#7C3AED' },
  { program: 'Day Care', age: '1.5 – 8 Years', wing: 'Extended Care', color: '#EA580C' },
];

export const DOCUMENTS_REQUIRED = [
  'Birth Certificate copy of the child',
  '2–4 recent passport-size photographs of the student',
  'Passport-size photographs of Father & Mother / Guardian',
  'Aadhaar Card copy of Student & Parents (if available)',
  'Previous school Progress Report / Transfer Certificate (for Std. I–V)',
  'Basic medical / immunization record for preschool toddlers',
];

export const FEE_COMPONENTS = [
  { title: 'Registration Fee', desc: 'One-time nominal charge at the time of admission form submission.', color: '#00923F' },
  { title: 'Admission & Prospectus', desc: 'One-time enrollment fee upon confirmation of your child’s seat.', color: '#0284C7' },
  { title: 'Monthly Tuition Fee', desc: 'Affordable monthly academic fee varying by class wing.', color: '#D97706' },
  { title: 'Books, Kit & Uniform', desc: 'Complete JDS learning books, activity kit & uniform set.', color: '#E31E24' },
  { title: 'Optional Transport Fee', desc: 'Distance-based safe school transport option on selected routes.', color: '#7C3AED' },
];

export const CLASS_OPTIONS = [
  'Pre-Nursery / Play Group',
  'Nursery',
  'LKG',
  'UKG',
  'Std. I',
  'Std. II',
  'Std. III',
  'Std. IV',
  'Std. V',
  'Day Care',
];
