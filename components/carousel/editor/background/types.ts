import { BenefitsBarConfig } from '@/lib/types/bannerEditor';

export type BackgroundType = 'solid' | 'gradient' | 'image' | 'video' | 'pattern';
export type GradientType = 'linear' | 'radial' | 'conic';
export type PatternType = 'grid' | 'dots' | 'lines' | 'noise' | 'geometric' | 'hexagon' | 'waves' | 'checker';
export type DeviceBreakpoint = 'desktop' | 'tablet' | 'mobile';

export interface ColorStop {
    id: string;
    color: string;
    position: number;
}

export interface EffectsConfig {
    blur: number;
    brightness: number;
    contrast: number;
    saturation: number;
    vignette: number;
    grain: number;
}

export interface BackgroundConfig {
    type: BackgroundType;
    solidColor: string;
    solidOpacity: number;
    gradientType: GradientType;
    gradientAngle: number;
    gradientStops: ColorStop[];
    imageUrl: string;
    imageFit: 'cover' | 'contain' | 'repeat';
    imageScale: number;
    imageBlur: number;
    imageOverlay: number;
    videoUrl: string;
    videoLoop: boolean;
    videoAutoplay: boolean;
    videoMute: boolean;
    videoSpeed: number;
    videoOverlay: number;
    videoBlur: number;
    patternType: PatternType;
    patternColor: string;
    patternSize: number;
    patternSpacing: number;
    patternRotation: number;
    patternOpacity: number;
    effects: EffectsConfig;
    activeBreakpoint: DeviceBreakpoint;
    benefitsBar?: BenefitsBarConfig;
}
