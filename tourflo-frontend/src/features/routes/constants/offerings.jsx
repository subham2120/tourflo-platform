export const OFFERINGS = [
  {
    id: 'single',
    title: 'Single Ride',
    badgeType: 'arrow',
    description: (
      <>
        Up to <span className="text-amber-400 font-bold">₹200 Tourflo Cash</span> on signup
      </>
    ),
  },
  {
    id: 'pack',
    title: 'Ride Pack',
    badgeType: 'pill',
    pillText: 'RIDE',
    description: (
      <>
        Value Packs: 15 rides and Unlimited rides{' '}
        <span className="text-amber-400 font-bold">starting at ₹3/ride</span>
      </>
    ),
  },
  {
    id: 'flexi',
    title: 'FLEXI PASS',
    badgeType: 'ticket',
    titleAmber: true,
    description: (
      <>
        Flexible weekly and monthly plans for frequent travellers,{' '}
        <span className="text-amber-400 font-bold">starting at ₹129/ride.</span>
      </>
    ),
  },
];
