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
    imageTools: string;
    buttonTools: string;
    hotspotTools: string;
    saveBanner: string;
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
        imageTools: 'Imagem e Posição',
        buttonTools: 'Botões Visíveis',
        hotspotTools: 'Botão Invisível / Região de Clique',
        saveBanner: 'Salvar Banner'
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
        imageTools: 'Image & Position',
        buttonTools: 'Visible Buttons',
        hotspotTools: 'Invisible Button / Hotspot',
        saveBanner: 'Save Banner'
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
        imageTools: 'Imagen y Posición',
        buttonTools: 'Botones Visibles',
        hotspotTools: 'Botón Invisible / Zona de Clic',
        saveBanner: 'Guardar Banner'
    }
};

export const getTranslation = (lang: Language = 'pt'): TranslationDictionary => {
    return translations[lang] || translations.pt;
};
