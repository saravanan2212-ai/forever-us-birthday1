export const DEFAULT_PROFILE = {
  siteTitle: 'FOREVER US ❤️',
  recipientFullName: 'S. Bhavadharani',
  recipientShortName: 'Bhavadharani',
  birthday: 'December 22',
  relationshipDurationLabel: '9+ Years',
  // Leave empty ("") unless you enter your exact start date (YYYY-MM-DD).
  // Exact day/month counters only appear when a valid date is provided here.
  relationshipStartDate: '',
  senderName: 'Yours, Always',
  mainTagline: 'Every love story is beautiful, but ours is my favourite.',
  secondaryTagline: 'One Heart. Two Souls. Countless Memories. Forever Us.',
  envelope: {
    eyebrow: 'Someone has a surprise waiting for you...',
    title: 'For My Bhavadharani ❤️',
    cta: 'Open Your Surprise',
  },
  loveLetter: {
    heading: 'To The Most Special Person In My Life',
    salutation: 'My dearest Bhavadharani,',
    paragraphs: [
      'Happy Birthday, my love. Looking back over more than nine years with you, it still amazes me how naturally you became my favourite person, my safest place, and the best part of every single day.',
      'We have grown together through so many seasons — quiet days, big smiles, little moments that nobody else even knows about, and all the memories we hold close. Even after all this time, just hearing your voice or seeing you smile still makes everything feel lighter.',
      'Thank you for being so patient with me, for standing beside me, and for loving me the way you do. I do not say it enough, but I am endlessly grateful for every year we have shared and for the woman you are.',
      'As you celebrate another year, my promise to you is simple: I will always choose you, protect your peace, celebrate your wins, hold your hand through every storm, and keep building a life that makes you proud to call ours.',
      'Edit or add your own personal lines here anytime from the private editor or src/data/profile.js.',
    ],
    closing: 'Forever yours,',
    signature: 'With all my love ❤️',
    cta: 'Read Our Story ❤️',
  },
  yearsSection: {
    heading: '9+ Years. Countless Memories. One Special Person.',
    subtitle:
      'More than nine years of choosing each other, growing side by side, and turning ordinary days into a story only we understand.',
    pillars: [
      {
        id: 'journey',
        label: 'Relationship Journey',
        value: '9+ Years',
        note: 'From our very first chapter to today, still my favourite person.',
      },
      {
        id: 'memories',
        label: 'Special Memories',
        value: 'Countless',
        note: 'Every little laugh, quiet walk, and unspoken moment we carry.',
      },
      {
        id: 'togetherness',
        label: 'Togetherness',
        value: 'Side by Side',
        note: 'Through changing seasons, growing stronger together.',
      },
      {
        id: 'future',
        label: 'Future Dreams',
        value: 'Forever Us',
        note: 'Every tomorrow I want to spend right next to you.',
      },
    ],
    floatingCards: [
      {
        title: 'Your Presence',
        text: 'Even on the hardest days, talking to you brings me calm.',
      },
      {
        title: 'Our Understanding',
        text: 'Nine-plus years means knowing each other in a way words rarely capture.',
      },
      {
        title: 'Your Smile',
        text: 'Still the thing I look forward to protecting every single day.',
      },
    ],
  },
  celebration: {
    headlineTop: 'HAPPY BIRTHDAY',
    headlineName: 'MY BHAVADHARANI ❤️',
    subtext: 'December 22 — Today the universe celebrates you.',
    wishPrompt: 'Make a Wish, My Love! ❤️',
    afterWishMessage:
      'May every wish you quietly made in your heart come true this year. Thank you for brightening my life for more than nine wonderful years. Happy Birthday, Bhavadharani — I love you more than words can carry.',
    blowButtonLabel: 'Blow Out the Candles ✨',
    relightButtonLabel: 'Light Candles Again',
  },
  finalSurprise: {
    lines: [
      'Among billions of people...',
      'My heart found you.',
      'Through every memory...',
      'Through every smile...',
      'You will always be my favourite person.',
    ],
    finalDeclaration: 'I LOVE YOU, BHAVADHARANI ❤️',
    finalSubline: "Forever isn't long enough with you.",
    closingLine: 'Happy Birthday, My Love.',
    replayLabel: 'Replay Our Story ✨',
  },
  music: {
    src: '/music/our-song.mp3',
    title: 'Our Song — Forever Us',
    artist: 'For Bhavadharani',
  },
  // Client-side convenience lock for hiding the edit drawer from the recipient by default.
  // Note: Client-side passwords are for UI privacy only, not server-grade security.
  adminPasscode: '1222',
};
