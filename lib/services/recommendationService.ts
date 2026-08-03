import { supabase } from '../supabase';
import { Recommendation, CatalogProduct } from '@/components/recommendations/types';

export const recommendationService = {
    async getAll(): Promise<Recommendation[]> {
        const { data, error } = await supabase
            .from('recommendations')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) {
            console.error('Erro no Supabase ao buscar recomendações:', error);
            throw error;
        }

        return (data || []) as Recommendation[];
    },

    async getCatalogProducts(): Promise<CatalogProduct[]> {
        const { data, error } = await supabase
            .from('products')
            .select('id, name, price, images, main_image, image_url');

        if (error) {
            console.error('Erro no Supabase ao buscar produtos do catálogo:', error);
            throw error;
        }

        interface RawProduct {
            id: string | number;
            name?: string;
            price?: number | string;
            images?: string[];
            main_image?: string;
            image_url?: string;
        }

        return (data || []).map((p: RawProduct) => {
            const rawPrice = p.price;
            const numericPrice = typeof rawPrice === 'number' ? rawPrice : parseFloat(rawPrice || '0');
            const mainImg = p.main_image || p.image_url || (Array.isArray(p.images) && p.images[0] ? p.images[0] : '');

            return {
                id: p.id,
                name: p.name || 'Produto sem nome',
                price: isNaN(numericPrice) ? 0 : numericPrice,
                image: mainImg
            };
        });
    },

    async create(recommendation: Omit<Recommendation, 'id'>): Promise<Recommendation> {
        const { data, error } = await supabase
            .from('recommendations')
            .insert([recommendation])
            .select()
            .single();

        if (error) {
            console.error('Erro ao criar recomendação no Supabase:', error);
            throw error;
        }

        return data as Recommendation;
    },

    async update(id: number, recommendation: Partial<Recommendation>): Promise<Recommendation> {
        const { data, error } = await supabase
            .from('recommendations')
            .update(recommendation)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Erro ao atualizar recomendação no Supabase:', error);
            throw error;
        }

        return data as Recommendation;
    },

    async toggleStatus(id: number, nextStatus: boolean): Promise<void> {
        const { error } = await supabase
            .from('recommendations')
            .update({ is_active: nextStatus })
            .eq('id', id);

        if (error) {
            console.error('Erro ao alterar status da recomendação no Supabase:', error);
            throw error;
        }
    },

    async delete(id: number): Promise<void> {
        const { error } = await supabase
            .from('recommendations')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Erro ao deletar recomendação no Supabase:', error);
            throw error;
        }
    }
};
