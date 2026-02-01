
import { Artisan, City, ServiceType } from './types';

export const CITIES: City[] = [
  { id: '1', name: { ar: "الدار البيضاء", fr: "Casablanca" } },
  { id: '2', name: { ar: "مراكش", fr: "Marrakech" } },
  { id: '3', name: { ar: "الرباط", fr: "Rabat" } },
  { id: '4', name: { ar: "طنجة", fr: "Tangier" } },
  { id: '5', name: { ar: "أكادير", fr: "Agadir" } }
];

export const SERVICE_TYPES: ServiceType[] = [
  { 
    id: 's1', 
    name: { ar: "سباكة", fr: "Plomberie" }, 
    icon: "wrench",
    imageUrl: "https://img.icons8.com/3d-fluency/188/wrench.png" 
  },
  { 
    id: 's2', 
    name: { ar: "كهرباء", fr: "Électricité" }, 
    icon: "zap",
    imageUrl: "https://img.icons8.com/3d-fluency/188/flash-light.png"
  },
  { 
    id: 's3', 
    name: { ar: "نجارة", fr: "Menuiserie" }, 
    icon: "hammer",
    imageUrl: "https://img.icons8.com/3d-fluency/188/hammer.png"
  },
  { 
    id: 's4', 
    name: { ar: "صباغة", fr: "Peinture" }, 
    icon: "brush",
    imageUrl: "https://img.icons8.com/3d-fluency/188/paint-roller.png"
  },
  { 
    id: 's5', 
    name: { ar: "تكييف", fr: "Climatisation" }, 
    icon: "wind",
    imageUrl: "https://img.icons8.com/3d-fluency/188/air-conditioner.png"
  },
  { 
    id: 's6', 
    name: { ar: "تنظيف", fr: "Nettoyage" }, 
    icon: "sparkles",
    imageUrl: "https://img.icons8.com/3d-fluency/188/vacuum-cleaner.png"
  }
];

export const ARTISANS: Artisan[] = [
  {
    id: 'a1',
    fullName: "Omar El Idrissi",
    phone: "+212 600 112233",
    city: "Casablanca",
    serviceType: "Plomberie",
    description: {
      ar: "سباك متخصص في إصلاح جميع أنواع التسربات وتركيب التجهيزات الصحية خبرة 15 عاماً.",
      fr: "Plombier spécialisé dans la réparation de fuites et l'installation sanitaire. 15 ans d'expérience."
    },
    imageUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=400",
    avgRating: 4.8,
    reviewCount: 124,
    verificationStatus: 'verified',
    isOnline: true,
    lastActive: "Now"
  },
  {
    id: 'a6',
    fullName: "Youssef Benjelloun",
    phone: "+212 611 998877",
    city: "Rabat",
    serviceType: "Plomberie",
    description: {
      ar: "خبير في تسليك المجاري وتركيب أنظمة المياه الحديثة للمنازل الذكية.",
      fr: "Expert en débouchage et installation de systèmes d'eau modernes pour maisons intelligentes."
    },
    imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400",
    avgRating: 4.9,
    reviewCount: 82,
    verificationStatus: 'verified',
    isOnline: false,
    lastActive: "2h ago"
  },
  {
    id: 'a2',
    fullName: "Yassine Mansouri",
    phone: "+212 611 445566",
    city: "Marrakech",
    serviceType: "Électricité",
    description: {
      ar: "كهربائي معتمد للمنازل والشركات، خبرة تزيد عن ١٠ سنوات.",
      fr: "Électricien agréé pour particuliers et entreprises, +10 ans d'expérience."
    },
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    avgRating: 4.5,
    reviewCount: 89,
    verificationStatus: 'verified',
    isOnline: true,
    lastActive: "Now"
  },
  {
    id: 'a3',
    fullName: "Fatima Zahra",
    phone: "+212 622 778899",
    city: "Rabat",
    serviceType: "Peinture",
    description: {
      ar: "أخصائية صباغة وديكور داخلي بلمسة عصرية.",
      fr: "Spécialiste en peinture et décoration intérieure avec une touche moderne."
    },
    imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400",
    avgRating: 4.9,
    reviewCount: 56,
    verificationStatus: 'verified',
    isOnline: false,
    lastActive: "15m ago"
  }
];
