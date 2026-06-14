import type { Creator, Trip } from "@/types";

export const MOCK_CREATORS: Creator[] = [
  {
    id: "creator-1",
    username: "tomoko_travels",
    name: "Tomoko Hayashi",
    bio: "Tokyo-based travel creator. I find the spots tourists miss — hidden ramen alleys, rooftop bars, and countryside day trips. 3 years building mobile guides used by 10K+ travelers.",
    avatarUrl: "https://i.pravatar.cc/150?img=47",
    country: "Japan",
    socialLinks: {
      instagram: "https://instagram.com/tomoko_travels",
      tiktok: "https://tiktok.com/@tomoko_travels",
    },
    followerCount: 48000,
    tripsPublished: 6,
  },
  {
    id: "creator-2",
    username: "wanderwithmark",
    name: "Mark Reeves",
    bio: "Digital nomad from California. Bangkok has been my base for 4 years. I know every street food cart, co-working cafe, and hidden temple worth visiting.",
    avatarUrl: "https://i.pravatar.cc/150?img=11",
    country: "USA",
    socialLinks: {
      instagram: "https://instagram.com/wanderwithmark",
      youtube: "https://youtube.com/@wanderwithmark",
    },
    followerCount: 92000,
    tripsPublished: 4,
  },
  {
    id: "creator-3",
    username: "seoulsisters",
    name: "Jiyeon Park",
    bio: "Seoul native turned travel creator. I build guides that mix K-culture with off-the-beaten-path gems — from Bukchon alleys to Han River sunset spots.",
    avatarUrl: "https://i.pravatar.cc/150?img=45",
    country: "South Korea",
    socialLinks: {
      tiktok: "https://tiktok.com/@seoulsisters",
      instagram: "https://instagram.com/seoulsisters",
    },
    followerCount: 120000,
    tripsPublished: 8,
  },
];

export const MOCK_TRIPS: Trip[] = [
  {
    id: "trip-1",
    slug: "tokyo-3day-food-culture",
    title: "Tokyo 3-Day Food & Culture Route",
    destination: "Tokyo",
    coverImageUrl:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    price: 19,
    duration: 3,
    travelStyles: ["food", "culture"],
    shortDescription:
      "Skip the tourist traps. Follow a Tokyo local through hidden ramen alleys, morning fish markets, and izakayas that don't appear on Google Maps.",
    fullDescription:
      "This 3-day route was built from 3 years of living and eating across Tokyo. You'll get exact addresses, opening hours, and insider tips that took years to collect — from the best standing sushi bar in Tsukiji to the izakaya where salarymen unwind after work. Each day is optimized for walking routes so you spend time eating, not commuting.",
    creator: MOCK_CREATORS[0],
    days: [
      {
        dayNumber: 1,
        title: "Shinjuku to Shibuya: Old Tokyo Meets New",
        items: [
          {
            id: "item-1-1",
            time: "08:00",
            title: "Tsukiji Outer Market Breakfast",
            description:
              "Arrive early for fresh tamagoyaki and tuna sashimi. Go to Yamazaki Honten for the best egg rolls.",
            estimatedCost: 12,
            category: "food",
          },
          {
            id: "item-1-2",
            time: "10:30",
            title: "Senso-ji Temple Walk",
            description:
              "Visit before 11am to avoid crowds. The back alleys behind the main gate have artisan shops most tourists miss.",
            estimatedCost: 0,
            category: "activity",
          },
          {
            id: "item-1-3",
            time: "13:00",
            title: "Afuri Ramen — Harajuku",
            description:
              "Yuzu shio ramen. Arrive before 12:45 or expect a 40-min wait.",
            estimatedCost: 15,
            category: "food",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Shimokitazawa & Nakameguro: Indie Tokyo",
        items: [
          {
            id: "item-2-1",
            time: "10:00",
            title: "Shimokitazawa Vintage Market",
            description:
              "Best vintage shopping in Tokyo. Budget Hunter shop has English-speaking staff.",
            estimatedCost: 30,
            category: "activity",
          },
          {
            id: "item-2-2",
            time: "13:30",
            title: "Nakameguro Canal Walk & Lunch",
            description:
              "Walk the canal and stop at Log Road for lunch. Onigiri Asakusa Yadoroku for the best rice balls.",
            estimatedCost: 10,
            category: "food",
          },
        ],
      },
      {
        dayNumber: 3,
        title: "Shinjuku Izakaya Night",
        items: [
          {
            id: "item-3-1",
            time: "18:00",
            title: "Golden Gai Bar Crawl",
            description:
              "Enter via the north alley for the most authentic bars. Budget ¥2000 per bar for drinks and cover.",
            estimatedCost: 40,
            category: "nightlife",
          },
        ],
      },
    ],
    travelerLogs: [
      {
        id: "log-1",
        buyerName: "Sarah K.",
        avatarUrl: "https://i.pravatar.cc/150?img=5",
        tripDate: "2024-10",
        rating: 5,
        comment:
          "The Tsukiji tip alone was worth $19. Got there at 7:45am and had the market basically to myself. Every restaurant recommendation was spot-on.",
        photos: [
          "https://images.unsplash.com/photo-1554797589-7241bb691973?w=400&q=80",
          "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&q=80",
        ],
        actualCost: 180,
      },
      {
        id: "log-2",
        buyerName: "Carlos M.",
        avatarUrl: "https://i.pravatar.cc/150?img=13",
        tripDate: "2024-11",
        rating: 4,
        comment:
          "Afuri Ramen had a 30 min wait even at 12:45 — but it was worth it. Golden Gai was exactly as described. One bar recommended didn't exist anymore.",
        photos: [
          "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80",
        ],
        actualCost: 210,
      },
    ],
    rating: 4.8,
    totalBuyers: 143,
    isVerified: true,
    publishedAt: "2024-09-01",
  },
  {
    id: "trip-2",
    slug: "seoul-2day-cafe-nightview",
    title: "Seoul 2-Day Cafe & Night View Route",
    destination: "Seoul",
    coverImageUrl:
      "https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800&q=80",
    price: 14,
    duration: 2,
    travelStyles: ["food", "culture", "nightlife"],
    shortDescription:
      "Seoul's best rooftop cafes, Han River sunset spots, and night views — curated by a local who has tested every one of them.",
    fullDescription:
      "A 2-day guide to Seoul's most Instagrammable and genuinely beautiful spots. Built for travelers who want great photos without wasting hours searching. Every cafe is walkable from a subway station. Includes exact seating recommendations and best times to visit each location.",
    creator: MOCK_CREATORS[2],
    days: [
      {
        dayNumber: 1,
        title: "Bukchon & Insadong: Old Soul Seoul",
        items: [
          {
            id: "item-s-1",
            time: "09:00",
            title: "Bukchon Hanok Village — Early Walk",
            description:
              "The view from Bukchon Ro 11-gil alley is the money shot. Go before 10am for no crowds.",
            estimatedCost: 0,
            category: "activity",
          },
          {
            id: "item-s-2",
            time: "11:00",
            title: "Cafe Bora — Insadong",
            description:
              "Famous purple Oreo latte and traditional sweets. Sit on the 2F for Insadong street views.",
            estimatedCost: 8,
            category: "food",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Han River Sunset & Rooftop Night",
        items: [
          {
            id: "item-s-3",
            time: "17:30",
            title: "Han River Park — Yeouido",
            description:
              "Bring convenience store food (GS25 nearby). The best sunset view is from the east side of Yeouido pier.",
            estimatedCost: 15,
            category: "activity",
          },
          {
            id: "item-s-4",
            time: "20:00",
            title: "N Seoul Tower Night View",
            description:
              "Take the cable car up. Buy tickets online to skip queues. The view at 9pm is worth the wait.",
            estimatedCost: 12,
            category: "activity",
          },
        ],
      },
    ],
    travelerLogs: [
      {
        id: "log-s-1",
        buyerName: "Emma L.",
        avatarUrl: "https://i.pravatar.cc/150?img=9",
        tripDate: "2024-12",
        rating: 5,
        comment:
          "Bukchon at 9am — zero tourists. This guide saved my entire Seoul trip. The cafe recommendations were perfect.",
        photos: [
          "https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=400&q=80",
        ],
        actualCost: 95,
      },
    ],
    rating: 4.9,
    totalBuyers: 89,
    isVerified: true,
    publishedAt: "2024-10-15",
  },
  {
    id: "trip-3",
    slug: "bangkok-4day-street-food-temple",
    title: "Bangkok 4-Day Street Food & Temple Route",
    destination: "Bangkok",
    coverImageUrl:
      "https://images.unsplash.com/photo-1508009603885-50cf7c8dd0d5?w=800&q=80",
    price: 24,
    duration: 4,
    travelStyles: ["food", "culture", "budget"],
    shortDescription:
      "The Bangkok guide built by someone who's lived here 4 years. Street carts, temple protocols, and rooftop bars locals actually go to.",
    fullDescription:
      "4 days in Bangkok, done right. I've spent 4 years as a digital nomad here — this guide skips the tourist traps and takes you to where locals eat, worship, and unwind. Includes exact street food cart GPS coordinates, temple dress code tips, and the rooftop bars that won't break your budget.",
    creator: MOCK_CREATORS[1],
    days: [
      {
        dayNumber: 1,
        title: "Old Town & Temples",
        items: [
          {
            id: "item-b-1",
            time: "07:00",
            title: "Wat Pho at Opening",
            description:
              "Arrive at 7am sharp. Almost no tourists. The reclining Buddha hall is surreal with morning light.",
            estimatedCost: 3,
            category: "activity",
          },
          {
            id: "item-b-2",
            time: "09:30",
            title: "Wang Lang Market Breakfast",
            description:
              "Take the river ferry to Wang Lang (Siriraj pier). Best pad krapow in Bangkok for 60 baht.",
            estimatedCost: 3,
            category: "food",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Chatuchak & Street Food Night",
        items: [
          {
            id: "item-b-3",
            time: "10:00",
            title: "Chatuchak Weekend Market",
            description:
              "Go to Section 26 for vintage finds. Section 8 for street food inside the market.",
            estimatedCost: 20,
            category: "activity",
          },
        ],
      },
      {
        dayNumber: 3,
        title: "Chinatown & Yaowarat Night",
        items: [
          {
            id: "item-b-4",
            time: "19:00",
            title: "Yaowarat Road Night Food Tour",
            description:
              "Start at the Odeon Circle arch and work your way east. T&K Seafood and Nai Mong Hoi Thod are must-stops.",
            estimatedCost: 20,
            category: "food",
          },
        ],
      },
      {
        dayNumber: 4,
        title: "Rooftop Day",
        items: [
          {
            id: "item-b-5",
            time: "17:00",
            title: "Octave Rooftop — Happy Hour",
            description:
              "Best rooftop in Bangkok that locals actually go to. Happy hour 5-7pm, cocktails at half price.",
            estimatedCost: 25,
            category: "nightlife",
          },
        ],
      },
    ],
    travelerLogs: [
      {
        id: "log-b-1",
        buyerName: "Priya S.",
        avatarUrl: "https://i.pravatar.cc/150?img=21",
        tripDate: "2025-01",
        rating: 5,
        comment:
          "Wang Lang Market was a revelation. ฿60 for the best meal of my trip. The temple timing tip for Wat Pho was perfect.",
        photos: [
          "https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=400&q=80",
          "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400&q=80",
        ],
        actualCost: 320,
      },
    ],
    rating: 4.7,
    totalBuyers: 217,
    isVerified: true,
    publishedAt: "2024-08-20",
  },
];
