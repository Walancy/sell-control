export type ElementType = 'button' | 'hotspot' | 'text' | 'coupon' | 'image' | 'rectangle' | 'ellipse' | 'line' | 'arrow' | 'polygon' | 'star' | 'pen';

export interface BannerElement {
    id: string;
    type: ElementType;
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    width?: number; // percentage 0-100 or px
    height?: number; // percentage 0-100 or px
    label?: string;
    url?: string;
    variant?: 'filled' | 'outline' | 'glass';
    bgColor?: string;
    textColor?: string;
    fontSize?: number;
    rotation?: number; // 0-360 deg
    flipH?: boolean;
    flipV?: boolean;
    code?: string;
    val?: string;
    min?: string;
    // Text elements & Extended Typography
    text?: string;
    fontFamily?: string;
    fontWeight?: number;
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline' | 'line-through';
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    letterSpacing?: number; // px
    lineHeight?: number; // multiplier
    textShadow?: string;
    textStrokeColor?: string;
    textStrokeWidth?: number; // px
    textBgColor?: string;
    textBgPadding?: number; // px
    // Image elements
    src?: string;
    originalSrc?: string; // pristine upload, kept so background removal can be re-applied/reverted without degrading the source
    // Layering
    zIndex?: number;
    opacity?: number; // 0-100%
    // Card styling (mainly used by coupon cards)
    borderRadius?: number; // px, default 16
    borderColor?: string; // hex, default #000000
    borderOpacity?: number; // 0-100%, default 18
    borderWidth?: number; // px, default 1.5
    borderStyle?: 'dashed' | 'solid' | 'none' | 'glow' | 'gradient';
    bgOpacity?: number; // 0-100%, default 100
    backdropBlur?: number; // px, default 0 (glassmorphism)
    grainIntensity?: number; // 0-100%, default 0
    padding?: number; // px, default 14
    shadowEnabled?: boolean; // default true
    couponValSize?: number; // px, default 24 — font size of the discount value ("20% OFF")
    couponMinSize?: number; // px, default 11 — font size of the condition/subtitle
    couponCodeSize?: number; // px, default 10 — font size of the "USE: CODE" badge
}

export interface BannerConfig {
    imagePositionX: number; // 0-100%
    imagePositionY: number; // 0-100%
    imageScale: number; // 10-500%
    imageRotation: number; // 0-360 deg
    overlayOpacity: number; // 0-100%
    bgColor?: string;
    imageFit?: 'cover' | 'contain' | 'fill';
    // Image filters/adjustments (CSS filter() equivalents)
    imageBrightness?: number; // 0-200%, default 100
    imageContrast?: number; // 0-200%, default 100
    imageSaturation?: number; // 0-200%, default 100
    imageGrayscale?: number; // 0-100%, default 0
    overlayColor?: string; // hex, default #000000
    type?: 'color' | 'gradient' | 'image' | 'pattern';
    color?: string;
    gradient?: string;
    imageUrl?: string;
    patternType?: 'dots' | 'lines' | 'checker' | 'geometric' | 'waves' | 'hexagon' | 'noise' | 'grid';
    patternColor?: string;
    patternSize?: number;
    patternOpacity?: number;
    activeBreakpoint?: 'desktop' | 'tablet' | 'mobile';
    showBenefitsBar?: boolean;
    benefit1?: string;
    benefit2?: string;
    benefit3?: string;
    benefitsBar?: BenefitsBarConfig;
}

export interface BenefitItem {
    id: string;
    text: string;
    icon: string;
    enabled: boolean;
}

export interface BenefitsBarConfig {
    enabled: boolean;
    bgColor: string;
    bgOpacity: number;
    fontFamily: string;
    textColor: string;
    iconColor: string;
    items: BenefitItem[];
    fontSize?: number;
    fontWeight?: number;
    textTransform?: 'none' | 'uppercase';
    backdropBlur?: number;
    grainIntensity?: number;
    borderTopColor?: string;
    borderTopWidth?: number;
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
    created_at?: string;
    updated_at?: string;
}

// Single source of truth for the banner's aspect ratio at each breakpoint.
// IMPORTANT: keep this in sync with the literal values used in
// e-commerce-marialis/apps/web/components/HeroCarousel.tsx (`aspect-[...]` classes),
// since the two repos don't share a package.
export const BANNER_ASPECT_RATIO = {
    desktop: '16 / 5',
    mobile: '4 / 5'
} as const;

export const BANNER_DEVICE_BREAKPOINT_PX = 768;
