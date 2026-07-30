export type Language = 'pt' | 'en' | 'es';

export interface TranslationDictionary {
    ordersTitle: string;
    physicalSale: string;
    ecommerceSale: string;
    channel: string;
    allChannels: string;
    filterByChannel: string;
    totalPhysical: string;
    totalEcommerce: string;
    saleChannel: string;
    bannerStudioTitle: string;
    carouselScheduleTitle: string;
    imageTools: string;
    buttonTools: string;
    hotspotTools: string;
    saveBanner: string;
    themeToggle: string;
    lightMode: string;
    darkMode: string;
    tabBackground: string;
    tabElements: string;
    tabButtons: string;
    tabCoupons: string;
    tabBenefits: string;
    position: string;
    layout: string;
    appearance: string;
    fill: string;
    stroke: string;
}

export const translations: Record<Language, TranslationDictionary> = {
    pt: {
        ordersTitle: 'Vendas',
        physicalSale: 'Física',
        ecommerceSale: 'E-commerce',
        channel: 'Canal',
        allChannels: 'Todos os canais',
        filterByChannel: 'Filtrar por canal',
        totalPhysical: 'Vendas Físicas',
        totalEcommerce: 'Vendas E-commerce',
        saleChannel: 'Canal de Venda',
        bannerStudioTitle: 'Studio Editor de Banner',
        carouselScheduleTitle: 'Carrossel Inicial & Agendamento',
        imageTools: 'Imagem e Posição',
        buttonTools: 'Botões Visíveis',
        hotspotTools: 'Botão Invisível / Região de Clique',
        saveBanner: 'Salvar Banner',
        themeToggle: 'Alternar Tema',
        lightMode: 'Modo Claro',
        darkMode: 'Modo Escuro',
        tabBackground: 'Fundo',
        tabElements: 'Elementos',
        tabButtons: 'Botões',
        tabCoupons: 'Cupons',
        tabBenefits: 'Benefícios',
        position: 'Posição',
        layout: 'Layout',
        appearance: 'Aparência',
        fill: 'Preenchimento',
        stroke: 'Traçado'
    },
    en: {
        ordersTitle: 'Orders',
        physicalSale: 'Physical',
        ecommerceSale: 'E-commerce',
        channel: 'Channel',
        allChannels: 'All channels',
        filterByChannel: 'Filter by channel',
        totalPhysical: 'Physical Sales',
        totalEcommerce: 'E-commerce Sales',
        saleChannel: 'Sales Channel',
        bannerStudioTitle: 'Banner Editor Studio',
        carouselScheduleTitle: 'Initial Carousel & Scheduling',
        imageTools: 'Image & Position',
        buttonTools: 'Visible Buttons',
        hotspotTools: 'Invisible Button / Hotspot',
        saveBanner: 'Save Banner',
        themeToggle: 'Toggle Theme',
        lightMode: 'Light Mode',
        darkMode: 'Dark Mode',
        tabBackground: 'Background',
        tabElements: 'Elements',
        tabButtons: 'Buttons',
        tabCoupons: 'Coupons',
        tabBenefits: 'Benefits',
        position: 'Position',
        layout: 'Layout',
        appearance: 'Appearance',
        fill: 'Fill',
        stroke: 'Stroke'
    },
    es: {
        ordersTitle: 'Ventas',
        physicalSale: 'Física',
        ecommerceSale: 'E-commerce',
        channel: 'Canal',
        allChannels: 'Todos los canales',
        filterByChannel: 'Filtrar por canal',
        totalPhysical: 'Ventas Físicas',
        totalEcommerce: 'Ventas E-commerce',
        saleChannel: 'Canal de Venta',
        bannerStudioTitle: 'Estudio Editor de Banners',
        carouselScheduleTitle: 'Carrusel Inicial y Programación',
        imageTools: 'Imagen y Posición',
        buttonTools: 'Botones Visibles',
        hotspotTools: 'Botón Invisible / Zona de Clic',
        saveBanner: 'Guardar Banner',
        themeToggle: 'Cambiar Tema',
        lightMode: 'Modo Claro',
        darkMode: 'Modo Oscuro',
        tabBackground: 'Fondo',
        tabElements: 'Elementos',
        tabButtons: 'Botones',
        tabCoupons: 'Cupones',
        tabBenefits: 'Beneficios',
        position: 'Posición',
        layout: 'Diseño',
        appearance: 'Apariencia',
        fill: 'Relleno',
        stroke: 'Trazo'
    }
};

export const getTranslation = (lang: Language = 'pt'): TranslationDictionary => {
    return translations[lang] || translations.pt;
};
