"use client";

import React, { useState } from 'react';
import { BackgroundConfig } from './background/types';
import { BackgroundTypeSelector } from './background/BackgroundTypeSelector';
import { SolidColorSection } from './background/SolidColorSection';
import { GradientSection } from './background/GradientSection';
import { ImageSection } from './background/ImageSection';
import { VideoSection } from './background/VideoSection';
import { PatternSection } from './background/PatternSection';
import { EffectsSection } from './background/EffectsSection';
import { ResponsiveSection } from './background/ResponsiveSection';
import { RecentFavoritesSection } from './background/RecentFavoritesSection';

interface FigmaBackgroundTabProps {
    config?: BackgroundConfig;
    onChangeConfig?: (config: BackgroundConfig) => void;
}

export function FigmaBackgroundTab({
    config: externalConfig,
    onChangeConfig
}: FigmaBackgroundTabProps) {
    const [internalConfig, setInternalConfig] = useState<BackgroundConfig>({
        type: 'solid',
        solidColor: '#ff6b00',
        solidOpacity: 100,
        gradientType: 'linear',
        gradientAngle: 90,
        gradientStops: [
            { id: '1', color: '#ff6b00', position: 0 },
            { id: '2', color: '#007af5', position: 100 }
        ],
        imageUrl: '',
        imageFit: 'cover',
        imageScale: 100,
        imageBlur: 0,
        imageOverlay: 20,
        videoUrl: '',
        videoLoop: true,
        videoAutoplay: true,
        videoMute: true,
        videoSpeed: 1.0,
        videoOverlay: 30,
        videoBlur: 0,
        patternType: 'grid',
        patternColor: '#ffffff',
        patternSize: 16,
        patternSpacing: 10,
        patternRotation: 0,
        patternOpacity: 20,
        effects: { blur: 0, brightness: 100, contrast: 100, saturation: 100, vignette: 0, grain: 0 },
        activeBreakpoint: 'desktop'
    });

    const config = externalConfig || internalConfig;

    const updateConfig = (newCfg: BackgroundConfig) => {
        if (onChangeConfig) {
            onChangeConfig(newCfg);
        } else {
            setInternalConfig(newCfg);
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            width: '100%',
            boxSizing: 'border-box'
        }}>
            {/* Top Toolbar Row */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                paddingBottom: '14px'
            }}>
                <BackgroundTypeSelector
                    activeType={config.type}
                    onChangeType={(t) => updateConfig({ ...config, type: t })}
                />
                <ResponsiveSection
                    activeBreakpoint={config.activeBreakpoint}
                    onChangeBreakpoint={(b) => updateConfig({ ...config, activeBreakpoint: b })}
                />
            </div>

            {/* Direct Multi-Section Grid (NO CARDS) with Divider Lines */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '24px'
            }}>
                {/* Section 1: Active Background Customization */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingRight: '24px'
                }}>
                    <span style={{ color: '#ffffff', fontSize: '12px', fontWeight: 500 }}>
                        Personalização do Fundo
                    </span>

                    {config.type === 'solid' && (
                        <SolidColorSection
                            color={config.solidColor}
                            onChangeColor={(c) => updateConfig({ ...config, solidColor: c })}
                            opacity={config.solidOpacity}
                            onChangeOpacity={(o) => updateConfig({ ...config, solidOpacity: o })}
                        />
                    )}

                    {config.type === 'gradient' && (
                        <GradientSection
                            type={config.gradientType}
                            onChangeType={(gt) => updateConfig({ ...config, gradientType: gt })}
                            angle={config.gradientAngle}
                            onChangeAngle={(ga) => updateConfig({ ...config, gradientAngle: ga })}
                            stops={config.gradientStops}
                            onChangeStops={(gs) => updateConfig({ ...config, gradientStops: gs })}
                        />
                    )}

                    {config.type === 'image' && (
                        <ImageSection
                            imageUrl={config.imageUrl}
                            onChangeImageUrl={(url) => updateConfig({ ...config, imageUrl: url })}
                            fit={config.imageFit}
                            onChangeFit={(fit) => updateConfig({ ...config, imageFit: fit })}
                            scale={config.imageScale}
                            onChangeScale={(s) => updateConfig({ ...config, imageScale: s })}
                            blur={config.imageBlur}
                            onChangeBlur={(b) => updateConfig({ ...config, imageBlur: b })}
                            overlay={config.imageOverlay}
                            onChangeOverlay={(o) => updateConfig({ ...config, imageOverlay: o })}
                        />
                    )}

                    {config.type === 'video' && (
                        <VideoSection
                            videoUrl={config.videoUrl}
                            onChangeVideoUrl={(url) => updateConfig({ ...config, videoUrl: url })}
                            loop={config.videoLoop}
                            onChangeLoop={(l) => updateConfig({ ...config, videoLoop: l })}
                            autoplay={config.videoAutoplay}
                            onChangeAutoplay={(a) => updateConfig({ ...config, videoAutoplay: a })}
                            mute={config.videoMute}
                            onChangeMute={(m) => updateConfig({ ...config, videoMute: m })}
                            speed={config.videoSpeed}
                            onChangeSpeed={(s) => updateConfig({ ...config, videoSpeed: s })}
                            overlay={config.videoOverlay}
                            onChangeOverlay={(o) => updateConfig({ ...config, videoOverlay: o })}
                        />
                    )}

                    {config.type === 'pattern' && (
                        <PatternSection
                            type={config.patternType}
                            onChangeType={(pt) => updateConfig({ ...config, patternType: pt })}
                            color={config.patternColor}
                            onChangeColor={(c) => updateConfig({ ...config, patternColor: c })}
                            size={config.patternSize}
                            onChangeSize={(s) => updateConfig({ ...config, patternSize: s })}
                            opacity={config.patternOpacity}
                            onChangeOpacity={(o) => updateConfig({ ...config, patternOpacity: o })}
                        />
                    )}
                </div>

                {/* Section 2: Visual Effects */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingRight: '24px'
                }}>
                    <EffectsSection
                        effects={config.effects}
                        onChangeEffects={(eff) => updateConfig({ ...config, effects: eff })}
                    />
                </div>

                {/* Section 3: Presets & Favorites */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <RecentFavoritesSection
                        onSelectPreset={(p) => {
                            if (p.type === 'gradient') {
                                const hexMatches = p.color.match(/#(?:[0-9a-fA-F]{3}){1,2}/g);
                                if (hexMatches && hexMatches.length >= 2) {
                                    const step = 100 / (hexMatches.length - 1);
                                    const stops = hexMatches.map((hex, idx) => ({
                                        id: String(idx + 1),
                                        color: hex,
                                        position: Math.round(idx * step)
                                    }));
                                    updateConfig({
                                        ...config,
                                        type: 'gradient',
                                        gradientType: 'linear',
                                        gradientAngle: 135,
                                        gradientStops: stops
                                    });
                                    return;
                                }
                            }
                            updateConfig({ ...config, type: 'solid', solidColor: p.color });
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
