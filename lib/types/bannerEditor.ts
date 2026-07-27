export type ElementType = 'button' | 'hotspot' | 'text';

export interface BannerElement {
    id: string;
    type: ElementType;
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    width: number; // percentage 0-100 or px
    height: number; // percentage 0-100 or px
    label?: string;
    url?: string;
    variant?: 'filled' | 'outline' | 'glass';
    bgColor?: string;
    textColor?: string;
    fontSize?: number;
    rotation?: number; // 0-360 deg
}

export interface BannerConfig {
    imagePositionX: number; // 0-100%
    imagePositionY: number; // 0-100%
    imageScale: number; // 10-500%
    imageRotation: number; // 0-360 deg
    overlayOpacity: number; // 0-100%
}

export interface HeroSlideData {
    id?: number;
    theme: string;
    title: string;
    subtitle?: string;
    description?: string;
    icon_name?: string;
    image_url?: string;
    coupons?: { val: string; min: string; code: string }[];
    cta?: string;
    start_date?: string;
    end_date?: string;
    is_active: boolean;
    display_order: number;
    elements?: BannerElement[];
    config?: BannerConfig;
}
