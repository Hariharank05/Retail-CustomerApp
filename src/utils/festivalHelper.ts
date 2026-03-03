import festivalsData from '@/data/festivals.json';

export interface BannerOffer {
    id: string;
    tag: string;
    title: string;
    subtitle: string;
    emoji: string;
    gradientColors: readonly [string, string];
    tagColor: string;
}

const DEFAULT_OFFERS: BannerOffer[] = [
    {
        id: 'def_1',
        tag: 'DAILY OFFERS',
        title: 'Flat 20% off on Fruits & Veggies',
        subtitle: 'Fresh from the farm, every morning',
        emoji: '🥗',
        gradientColors: ['#E8F5E9', '#C8E6C9'],
        tagColor: '#0C831F',
    },
    {
        id: 'def_2',
        tag: 'WALLET DEAL',
        title: 'Cashback up to ₹50',
        subtitle: 'On your first 3 orders via Wallet',
        emoji: '💰',
        gradientColors: ['#E3F2FD', '#BBDEFB'],
        tagColor: '#1565C0',
    }
];

export function getDynamicBanners(): BannerOffer[] {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentDate = now.getDate();

    // Find if any festival is approaching (within 7 days) or is today
    const activeFestival = festivalsData.find(fest => {
        const festDate = new Date(now.getFullYear(), fest.month, fest.day);

        // Calculate difference in days
        const diffTime = festDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Show banner if festival is within next 7 days, OR is today, OR was yesterday (grace period)
        return (diffDays <= 7 && diffDays >= -1);
    });

    if (activeFestival) {
        const festBanner: BannerOffer = {
            id: activeFestival.id,
            tag: `✨ ${activeFestival.name.toUpperCase()}`,
            title: activeFestival.title,
            subtitle: activeFestival.subtitle,
            emoji: activeFestival.emoji,
            gradientColors: activeFestival.gradientColors as any,
            tagColor: activeFestival.tagColor,
        };
        // Return the festival banner at the top, followed by defaults
        return [festBanner, ...DEFAULT_OFFERS];
    }

    return DEFAULT_OFFERS;
}