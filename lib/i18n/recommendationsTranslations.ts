export type RecLanguage = 'pt' | 'en' | 'es';

export interface RecTranslation {
    title: string;
    subtitle: string;
    totalCount: string;
    activeCount: string;
    inactiveCount: string;
    linkedProducts: string;
    allTab: string;
    activeTab: string;
    inactiveTab: string;
    searchPlaceholder: string;
    actions: string;
    export: string;
    newRecommendation: string;
    noRecommendationsFound: string;
    adjustSearchOrAdd: string;
    loading: string;
    deleteConfirm: string;
    cardEditDetails: string;
    cardActive: string;
    cardInactive: string;
}

export const recTranslations: Record<RecLanguage, RecTranslation> = {
    pt: {
        title: 'Nossas Recomendações',
        subtitle: 'Gerencie os cards e procedimentos recomendados exibidos na loja virtual',
        totalCount: 'TOTAL DE CARDS',
        activeCount: 'ATIVOS AGORA',
        inactiveCount: 'INATIVOS',
        linkedProducts: 'PRODUTOS VINCULADOS',
        allTab: 'Todas',
        activeTab: 'Ativas',
        inactiveTab: 'Inativas',
        searchPlaceholder: 'Buscar por título ou descrição da recomendação...',
        actions: 'Ações',
        export: 'Exportar',
        newRecommendation: 'Nova Recomendação',
        noRecommendationsFound: 'Nenhuma recomendação encontrada',
        adjustSearchOrAdd: 'Crie uma nova recomendação ou ajuste o filtro de busca.',
        loading: 'Carregando recomendações...',
        deleteConfirm: 'Deseja realmente excluir esta recomendação?',
        cardEditDetails: 'Editar Detalhes',
        cardActive: 'Ativo',
        cardInactive: 'Inativo'
    },
    en: {
        title: 'Our Recommendations',
        subtitle: 'Manage recommended cards and procedures displayed in the online store',
        totalCount: 'TOTAL CARDS',
        activeCount: 'ACTIVE NOW',
        inactiveCount: 'INACTIVE',
        linkedProducts: 'LINKED PRODUCTS',
        allTab: 'All',
        activeTab: 'Active',
        inactiveTab: 'Inactive',
        searchPlaceholder: 'Search by recommendation title or description...',
        actions: 'Actions',
        export: 'Export',
        newRecommendation: 'New Recommendation',
        noRecommendationsFound: 'No recommendations found',
        adjustSearchOrAdd: 'Create a new recommendation or adjust your search filter.',
        loading: 'Loading recommendations...',
        deleteConfirm: 'Are you sure you want to delete this recommendation?',
        cardEditDetails: 'Edit Details',
        cardActive: 'Active',
        cardInactive: 'Inactive'
    },
    es: {
        title: 'Nuestras Recomendaciones',
        subtitle: 'Gestione las tarjetas y procedimientos recomendados mostrados en la tienda virtual',
        totalCount: 'TOTAL DE TARJETAS',
        activeCount: 'ACTIVAS AHORA',
        inactiveCount: 'INACTIVAS',
        linkedProducts: 'PRODUCTOS VINCULADOS',
        allTab: 'Todas',
        activeTab: 'Activas',
        inactiveTab: 'Inactivas',
        searchPlaceholder: 'Buscar por título o descripción de recomendación...',
        actions: 'Acciones',
        export: 'Exportar',
        newRecommendation: 'Nueva Recomendación',
        noRecommendationsFound: 'No se encontraron recomendaciones',
        adjustSearchOrAdd: 'Cree una nueva recomendación o ajuste el filtro de búsqueda.',
        loading: 'Cargando recomendaciones...',
        deleteConfirm: '¿Realmente desea eliminar esta recomendación?',
        cardEditDetails: 'Editar Detalles',
        cardActive: 'Activa',
        cardInactive: 'Inactiva'
    }
};

export const getRecTranslation = (lang: RecLanguage = 'pt'): RecTranslation => {
    return recTranslations[lang] || recTranslations.pt;
};
