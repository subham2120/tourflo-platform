import {
  Bus,
  Car,
  Sparkles,
  Building2,
  BriefcaseBusiness,
  Megaphone,
  ShieldCheck,
  Zap,
  Wallet,
  Headphones,
} from 'lucide-react';

export const CITIES = [
  'All Cities',
  'Kolkata',
  'Mumbai',
  'Delhi',
  'Bengaluru',
];

export const SERVICES = [
  {
    title: 'AC Bus Booking',
    description:
      'Comfortable AC bus rides with guaranteed seats and easy online booking.',
    icon: Bus,
    link: '/routes',
    tag: 'Daily Commute',
    color: 'bg-amber-100 text-amber-700',
  },
  {
    title: 'Vehicle Rentals',
    description:
      'Book vehicles for family trips, weddings, events and group travel.',
    icon: Car,
    link: '/rentals',
    tag: 'Flexible Rentals',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Tourflo Luxe',
    description:
      'Premium travel experiences for comfortable and special journeys.',
    icon: Sparkles,
    link: '/luxe-cabs',
    tag: 'Premium Travel',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    title: 'Corporate Travel',
    description:
      'Reliable transportation solutions for teams and businesses.',
    icon: Building2,
    link: '/corporate',
    tag: 'For Businesses',
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    title: 'Corporate Pass',
    description:
      'Simplify regular employee commuting with convenient travel passes.',
    icon: BriefcaseBusiness,
    link: '/corporate-pass',
    tag: 'Smart Commuting',
    color: 'bg-orange-100 text-orange-700',
  },
  {
    title: 'Advertising',
    description:
      'Connect your brand with travellers through advertising opportunities.',
    icon: Megaphone,
    link: '/ads',
    tag: 'Brand Visibility',
    color: 'bg-pink-100 text-pink-700',
  },
];

export const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Reliable Travel',
    description: 'A simple and dependable travel booking experience.',
  },
  {
    icon: Zap,
    title: 'Quick Booking',
    description:
      'Find your route and book your AC seat in just a few steps.',
  },
  {
    icon: Wallet,
    title: 'Transparent Pricing',
    description: 'Know your seat fare before confirming your booking.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'Get assistance whenever you need help with your journey.',
  },
];

export const HOME_PROCESS_STEPS = [
  ['01', 'Search your route', 'Choose your pickup and destination.'],
  ['02', 'Select your seat', 'Find an available AC seat for your journey.'],
  ['03', 'Confirm your booking', 'Complete the booking and manage your ticket.'],
];