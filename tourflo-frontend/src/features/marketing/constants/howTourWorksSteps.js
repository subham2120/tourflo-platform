import { Zap, Armchair, RotateCcw, MapPin } from 'lucide-react';

export const STEPS = [
  {
    id: 1,
    badge: 'Step 01',
    title: 'Select Any City & Pickup Stop',
    subtitle: 'Multi-City AC Bus Network',
    description:
      'Apni city choose karein aur ghar ke sabse nazdeek ka AC boarding point select karein. Sabhi major cities mein routes live hain.',
    icon: MapPin,
    highlight: 'Available across Kolkata, Mumbai, Delhi, Bengaluru & more',
  },
  {
    id: 2,
    badge: 'Step 02',
    title: 'Book Your AC Seat in 60 Seconds',
    subtitle: '1-Tap Live Seat Map',
    description:
      'Live bus layout se apni window ya aisle seat select karein, naam aur mobile number dalein—sirf 60 second mein aapka e-ticket ready.',
    icon: Zap,
    highlight: 'Zero waiting, instant digital boarding pass',
  },
  {
    id: 3,
    badge: 'Step 03',
    title: 'Cancel Anytime with Zero Hassle',
    subtitle: '100% Flexible Travel',
    description:
      'Plan change ho gaya? "My Tickets" mein jaakar kisi bhi waqt 1-click mein apni seat cancel karein—seat turant release ho jayegi.',
    icon: RotateCcw,
    highlight: 'Instant cancellation up to departure time',
  },
  {
    id: 4,
    badge: 'Step 04',
    title: 'Board & Travel in Reclining AC Comfort',
    subtitle: 'Guaranteed Seat, No Standing',
    description:
      'Bus captain ko apna digital ticket dikhayein, reclining AC seat par aaram se baithein aur bina stress ke destination pahunchein.',
    icon: Armchair,
    highlight: 'Verified captains & sanitized luxury AC buses',
  },
];