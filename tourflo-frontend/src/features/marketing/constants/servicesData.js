import {
  Car,
  Sparkles,
  Building2,
  CreditCard,
  Megaphone,
  Briefcase,
} from 'lucide-react';

export const SERVICES = [
  {
    id: 'rentals',
    serviceType: 'RENTALS',
    title: 'Tourflo AC Bus & Coach Rentals',
    badge: 'Hourly & Outstation Tours',
    icon: Car,
    description:
      'Family tour, corporate offsite, ya outstation trip ke liye 12-seater se 45-seater luxury AC coach rent karein.',
    options: [
      '12-Seater Force Urbania AC (₹4,500/day)',
      '27-Seater Mini Luxury Tour Coach (₹7,500/day)',
      '45-Seater Volvo AC Tour Bus (₹12,000/day)',
    ],
    cta: 'Request Rental Quote',
  },
  {
    id: 'luxe',
    serviceType: 'LUXE_CAB',
    title: 'Tourflo LUXE Cabs',
    badge: 'Airport & Outstation Cabs',
    icon: Sparkles,
    description:
      'Zero surge pricing, verified uniformed chauffeurs, aur premium sedans/SUVs airport transfers aur sightseeing tours ke liye.',
    options: [
      'Sedan Executive (4 Hrs / 40 Km - ₹1,299)',
      'Innova Crysta LUXE (8 Hrs / 80 Km - ₹2,799)',
      'Airport Express Transfer (Flat ₹899)',
    ],
    cta: 'Book LUXE Cab',
  },
  {
    id: 'corporate',
    serviceType: 'CORPORATE_TIEUP',
    title: 'Tourflo Corporate',
    badge: 'For Companies & HR',
    icon: Building2,
    description:
      'Apni company ke employees ke liye dedicated GPS-tracked AC shuttle aur corporate tour packages set up karein.',
    options: [
      '50 - 200 Employees Fleet',
      '200 - 1000 Employees Dedicated Routes',
      '1000+ Enterprise Custom Travel Plan',
    ],
    cta: 'Schedule Corporate Demo',
  },
  {
    id: 'pass',
    serviceType: 'CORPORATE_PASS',
    title: 'Corporate Pass',
    badge: 'NEW • Save up to 35%',
    icon: CreditCard,
    description:
      'Frequent AC bus travelers ke liye flexible pass—1-click seat reservation, priority window seats, aur free anytime cancellation.',
    options: [
      'Weekly 10-Ride Pass (₹799)',
      'Monthly 40-Ride Unlimited Pass (₹2,499)',
      'Flexi 20-Ride Travel Wallet Pass (₹1,399)',
    ],
    cta: 'Activate Corporate Pass',
  },
  {
    id: 'ads',
    serviceType: 'ADS',
    title: 'Ads with Tourflo',
    badge: 'High-Impact Brand Reach',
    icon: Megaphone,
    description:
      'Daily & outstation AC bus travelers tak pahunchein exterior bus wraps aur in-bus HD digital screens ke zariye.',
    options: [
      'Full AC Coach Exterior Wrap',
      'In-Bus Digital Screen + Seat-Back Branding',
      'Travel Kit Sample Distribution',
    ],
    cta: 'Get Media Kit & Rates',
  },
  {
    id: 'careers',
    serviceType: 'CAREERS',
    title: 'Careers at Tourflo',
    badge: 'We Are Hiring',
    icon: Briefcase,
    description:
      'India ke tour aur AC bus travel ko transform karne ke liye humari Tech, Fleet Operations, aur Captain team join karein.',
    options: [
      'Full Stack Developer (Java + React)',
      'City Fleet & Tour Operations Manager',
      'Verified Luxury AC Bus Captain',
    ],
    cta: 'Apply Now',
  },
];