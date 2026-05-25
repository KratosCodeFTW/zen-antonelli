// Mock data for Apex Sports Arena

export const facilities = [
  {
    id: 'football-5v5',
    name: '5v5 Football Turf',
    type: 'football',
    icon: '⚽',
    description: 'Premium synthetic grass pitch for 5-a-side games'
  },
  {
    id: 'football-7v7',
    name: '7v7 Football Turf',
    type: 'football',
    icon: '⚽',
    description: 'Full-size FIFA-standard synthetic grass pitch'
  },
  {
    id: 'cricket-single',
    name: 'Single Cricket Net',
    type: 'cricket',
    icon: '🏏',
    description: 'Professional cricket practice net with bowling machine'
  },
  {
    id: 'cricket-double',
    name: 'Double Cricket Net',
    type: 'cricket',
    icon: '🏏',
    description: 'Two adjacent nets for group practice sessions'
  }
];

export const timeSlots = [
  { id: 1, time: '12:00 AM - 01:00 AM', price: { '5v5': 700, '7v7': 900, 'single': 500, 'double': 800 }, category: 'midnight' },
  { id: 2, time: '01:00 AM - 02:00 AM', price: { '5v5': 700, '7v7': 900, 'single': 500, 'double': 800 }, category: 'midnight' },
  { id: 3, time: '02:00 AM - 03:00 AM', price: { '5v5': 700, '7v7': 900, 'single': 500, 'double': 800 }, category: 'midnight' },
  { id: 4, time: '03:00 AM - 04:00 AM', price: { '5v5': 700, '7v7': 900, 'single': 500, 'double': 800 }, category: 'midnight' },
  { id: 5, time: '04:00 AM - 05:00 AM', price: { '5v5': 700, '7v7': 900, 'single': 500, 'double': 800 }, category: 'midnight' },
  { id: 6, time: '05:00 AM - 06:00 AM', price: { '5v5': 750, '7v7': 950, 'single': 550, 'double': 850 }, category: 'midnight' },
  { id: 7, time: '06:00 AM - 07:00 AM', price: { '5v5': 800, '7v7': 1000, 'single': 600, 'double': 900 }, category: 'morning' },
  { id: 8, time: '07:00 AM - 08:00 AM', price: { '5v5': 800, '7v7': 1000, 'single': 600, 'double': 900 }, category: 'morning' },
  { id: 9, time: '08:00 AM - 09:00 AM', price: { '5v5': 800, '7v7': 1000, 'single': 600, 'double': 900 }, category: 'morning' },
  { id: 10, time: '09:00 AM - 10:00 AM', price: { '5v5': 850, '7v7': 1050, 'single': 650, 'double': 950 }, category: 'morning' },
  { id: 11, time: '10:00 AM - 11:00 AM', price: { '5v5': 900, '7v7': 1100, 'single': 700, 'double': 1000 }, category: 'morning' },
  { id: 12, time: '11:00 AM - 12:00 PM', price: { '5v5': 900, '7v7': 1100, 'single': 700, 'double': 1000 }, category: 'morning' },
  { id: 13, time: '12:00 PM - 01:00 PM', price: { '5v5': 1000, '7v7': 1200, 'single': 800, 'double': 1100 }, category: 'afternoon' },
  { id: 14, time: '01:00 PM - 02:00 PM', price: { '5v5': 1000, '7v7': 1200, 'single': 800, 'double': 1100 }, category: 'afternoon' },
  { id: 15, time: '02:00 PM - 03:00 PM', price: { '5v5': 1000, '7v7': 1200, 'single': 800, 'double': 1100 }, category: 'afternoon' },
  { id: 16, time: '03:00 PM - 04:00 PM', price: { '5v5': 1000, '7v7': 1200, 'single': 800, 'double': 1100 }, category: 'afternoon' },
  { id: 17, time: '04:00 PM - 05:00 PM', price: { '5v5': 1100, '7v7': 1300, 'single': 900, 'double': 1200 }, category: 'evening' },
  { id: 18, time: '05:00 PM - 06:00 PM', price: { '5v5': 1200, '7v7': 1400, 'single': 1000, 'double': 1300 }, category: 'evening' },
  { id: 19, time: '06:00 PM - 07:00 PM', price: { '5v5': 1200, '7v7': 1400, 'single': 1000, 'double': 1300 }, category: 'evening' },
  { id: 20, time: '07:00 PM - 08:00 PM', price: { '5v5': 1200, '7v7': 1400, 'single': 1000, 'double': 1300 }, category: 'evening' },
  { id: 21, time: '08:00 PM - 09:00 PM', price: { '5v5': 1100, '7v7': 1300, 'single': 900, 'double': 1200 }, category: 'night' },
  { id: 22, time: '09:00 PM - 10:00 PM', price: { '5v5': 1000, '7v7': 1200, 'single': 800, 'double': 1100 }, category: 'night' },
  { id: 23, time: '10:00 PM - 11:00 PM', price: { '5v5': 900, '7v7': 1100, 'single': 700, 'double': 1000 }, category: 'night' },
  { id: 24, time: '11:00 PM - 12:00 AM', price: { '5v5': 800, '7v7': 1000, 'single': 600, 'double': 900 }, category: 'night' }
];

export const testimonials = [
  {
    id: 1,
    name: 'Rajesh Kumar',
    role: 'Team Captain',
    rating: 5,
    comment: 'Best sports facility in Chennai! The turf quality is exceptional and booking process is super smooth. Highly recommend!',
    avatar: 'RK'
  },
  {
    id: 2,
    name: 'Priya Sharma',
    role: 'Cricket Enthusiast',
    rating: 5,
    comment: 'Amazing cricket nets with professional setup. The neon lighting creates perfect ambiance for evening practice sessions.',
    avatar: 'PS'
  },
  {
    id: 3,
    name: 'Arun Menon',
    role: 'Weekend Player',
    rating: 5,
    comment: 'Open 24/7 is a game changer! We played at 2 AM and the experience was incredible. The facilities are top-notch.',
    avatar: 'AM'
  }
];

export const features = [
  {
    icon: '⚽',
    title: 'Premium Turfs',
    description: 'FIFA-standard synthetic grass for the best playing experience'
  },
  {
    icon: '💡',
    title: '24/7 Floodlights',
    description: 'Professional LED floodlights for crystal-clear visibility'
  },
  {
    icon: '🏏',
    title: 'Cricket Nets',
    description: 'State-of-the-art cricket practice nets with bowling machines'
  },
  {
    icon: '🚗',
    title: 'Free Parking',
    description: 'Spacious parking with 24/7 CCTV surveillance'
  },
  {
    icon: '🚿',
    title: 'Changing Rooms',
    description: 'Clean changing rooms with lockers and shower facilities'
  },
  {
    icon: '📱',
    title: 'Easy Booking',
    description: 'Instant online booking with WhatsApp confirmation'
  }
];

export const stats = [
  { number: '500+', label: 'Happy Teams' },
  { number: '24/7', label: 'Open Always' },
  { number: '4', label: 'Facilities' },
  { number: '4.9★', label: 'Avg Rating' }
];

export const galleryImages = [
  'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800&q=80',
  'https://images.unsplash.com/photo-1551958219-acbc595b9b22?w=800&q=80',
  'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80',
  'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80',
  'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&q=80',
  'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=800&q=80',
  'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80',
  'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=800&q=80'
];

export const mockBookings = [
  {
    id: 1,
    name: 'Vikram Patel',
    phone: '+91 98765 43210',
    date: '2025-08-20',
    facility: '5v5 Football Turf',
    slots: ['06:00 PM - 07:00 PM'],
    amount: 1200,
    paid: 360,
    status: 'confirmed'
  },
  {
    id: 2,
    name: 'Sneha Reddy',
    phone: '+91 87654 32109',
    date: '2025-08-21',
    facility: 'Double Cricket Net',
    slots: ['05:00 PM - 06:00 PM', '06:00 PM - 07:00 PM'],
    amount: 2600,
    paid: 780,
    status: 'confirmed'
  }
];