import { supabase } from '../supabase';
import { Brand } from '../types';
import { cache } from '../cache';

export const brandService = {
    async getAll() {
        const cached = cache.get<Brand[]>('brands-all');
        if (cached) return cached;

        const { data: brands, error: brandsError } = await supabase
            .from('brands')
            .select('*')
            .order('name');

        if (brandsError) throw brandsError;

        const { data: products, error: productsError } = await supabase
            .from('products')
            .select('id, brand');

        if (productsError) throw productsError;

        const { data: orderItems, error: itemsError } = await supabase
            .from('order_items')
            .select('product_id, quantity, price, created_at');

        if (itemsError) throw itemsError;

        // Map Product ID to Brand
        const productBrandMap: Record<string, string> = {};
        (products || []).forEach((p: any) => {
            productBrandMap[p.id] = p.brand;
        });

        // Initialize stats
        const brandStats: Record<string, {
            count: number,
            sales: number,
            revenue: number,
            currentRevenue: number,
            previousRevenue: number
        }> = {};

        brands.forEach(b => {
            brandStats[b.name] = { count: 0, sales: 0, revenue: 0, currentRevenue: 0, previousRevenue: 0 };
        });

        // Calculate Product Counts
        (products || []).forEach((p: any) => {
            if (brandStats[p.brand]) {
                brandStats[p.brand].count++;
            }
        });

        // Calculate Sales, Revenue, and Growth
        const now = new Date();
        const date30DaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
        const date60DaysAgo = new Date(now.getTime() - (60 * 24 * 60 * 60 * 1000));

        (orderItems || []).forEach((item: any) => {
            const brandName = productBrandMap[item.product_id];
            if (brandName && brandStats[brandName]) {
                const totalItemValue = item.quantity * item.price;

                brandStats[brandName].sales += item.quantity;
                brandStats[brandName].revenue += totalItemValue;

                const itemDate = new Date(item.created_at);
                if (itemDate >= date30DaysAgo) {
                    brandStats[brandName].currentRevenue += totalItemValue;
                } else if (itemDate >= date60DaysAgo) {
                    brandStats[brandName].previousRevenue += totalItemValue;
                }
            }
        });

        const result = brands.map(brand => {
            const stats = brandStats[brand.name] || { count: 0, sales: 0, revenue: 0, currentRevenue: 0, previousRevenue: 0 };

            let growth = 0;
            if (stats.previousRevenue > 0) {
                growth = ((stats.currentRevenue - stats.previousRevenue) / stats.previousRevenue) * 100;
            } else if (stats.currentRevenue > 0) {
                growth = 100; // 100% growth if starting from 0
            }

            return {
                ...brand,
                productCount: stats.count,
                totalSales: stats.sales,
                revenue: stats.revenue,
                growth: Math.round(growth)
            };
        }) as Brand[];

        cache.set('brands-all', result);
        return result;
    },

    async getById(id: string) {
        const { data: brand, error } = await supabase
            .from('brands')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        // Fetch products for this brand
        const { data: products, error: productsError } = await supabase
            .from('products')
            .select('id')
            .eq('brand', brand.name);

        if (productsError) throw productsError;

        const productIds = products?.map(p => p.id) || [];

        // If no products, return basic stats
        if (productIds.length === 0) {
            return {
                ...brand,
                productCount: 0,
                totalSales: 0,
                revenue: 0,
                growth: 0
            } as Brand;
        }

        // Fetch order items for these products
        const { data: orderItems, error: itemsError } = await supabase
            .from('order_items')
            .select('quantity, price, created_at')
            .in('product_id', productIds);

        if (itemsError) throw itemsError;

        // Calculate stats
        let sales = 0;
        let revenue = 0;
        let currentRevenue = 0;
        let previousRevenue = 0;

        const now = new Date();
        const date30DaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
        const date60DaysAgo = new Date(now.getTime() - (60 * 24 * 60 * 60 * 1000));

        (orderItems || []).forEach((item: any) => {
            const totalItemValue = item.quantity * item.price;
            sales += item.quantity;
            revenue += totalItemValue;

            const itemDate = new Date(item.created_at);
            if (itemDate >= date30DaysAgo) {
                currentRevenue += totalItemValue;
            } else if (itemDate >= date60DaysAgo) {
                previousRevenue += totalItemValue;
            }
        });

        let growth = 0;
        if (previousRevenue > 0) {
            growth = ((currentRevenue - previousRevenue) / previousRevenue) * 100;
        } else if (currentRevenue > 0) {
            growth = 100;
        }

        return {
            ...brand,
            productCount: productIds.length,
            totalSales: sales,
            revenue: revenue,
            growth: Math.round(growth)
        } as Brand;
    },

    async create(brand: Omit<Brand, 'id'>) {
        const { data, error } = await supabase
            .from('brands')
            .insert([brand])
            .select()
            .single();

        if (error) throw error;
        cache.invalidatePattern('brands');
        return data as Brand;
    },

    async update(id: string, brand: Partial<Brand>) {
        const { data, error } = await supabase
            .from('brands')
            .update(brand)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        cache.invalidatePattern('brands');
        return data as Brand;
    },

    async toggleStatus(brandId: string, newStatus: 'Ativo' | 'Inativo') {
        const { data: brand, error: fetchError } = await supabase
            .from('brands')
            .select('id, name, status')
            .eq('id', brandId)
            .single();

        if (fetchError || !brand) throw fetchError;

        // Update brand status
        const { error: updateError } = await supabase
            .from('brands')
            .update({ status: newStatus })
            .eq('id', brandId);

        if (updateError) throw updateError;

        // Cascade to products
        const isActive = newStatus === 'Ativo';
        const { error: productsError } = await supabase
            .from('products')
            .update({
                active: isActive,
                show_in_ecommerce: isActive
            })
            .eq('brand', brand.name);

        if (productsError) {
            console.error('Error updating brand products status:', productsError);
        }

        cache.invalidatePattern('brands');
        cache.invalidatePattern('products');
    },

    async bulkUpdateStatus(brandIds: string[], newStatus: 'Ativo' | 'Inativo') {
        if (brandIds.length === 0) return;

        const { data: brands, error: fetchError } = await supabase
            .from('brands')
            .select('id, name')
            .in('id', brandIds);

        if (fetchError || !brands) throw fetchError;

        const brandNames = brands.map(b => b.name);

        const { error: updateError } = await supabase
            .from('brands')
            .update({ status: newStatus })
            .in('id', brandIds);

        if (updateError) throw updateError;

        const isActive = newStatus === 'Ativo';
        if (brandNames.length > 0) {
            const { error: productsError } = await supabase
                .from('products')
                .update({
                    active: isActive,
                    show_in_ecommerce: isActive
                })
                .in('brand', brandNames);

            if (productsError) {
                console.error('Error updating products for bulk brands:', productsError);
            }
        }

        cache.invalidatePattern('brands');
        cache.invalidatePattern('products');
    },

    async delete(id: string) {
        const { error } = await supabase
            .from('brands')
            .delete()
            .eq('id', id);

        if (error) throw error;
        cache.invalidatePattern('brands');
    }
};
