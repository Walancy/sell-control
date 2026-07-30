export interface Recommendation {
    id?: number;
    title: string;
    description: string;
    image: string;
    procedures: string[];
    product_indexes?: number[];
    is_active: boolean;
    display_order: number;
}

export interface CatalogProduct {
    id: string | number;
    name: string;
    price: number | string;
    image?: string;
}
