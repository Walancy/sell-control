import { supabase } from '../supabase';
import { Product } from '../types';
import { cache } from '../cache';

export const productService = {
    async getAll() {
        const cached = cache.get<Product[]>('products-all');
        if (cached) return cached;

        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('name');

        if (error) {
            console.error('Supabase error in getAll:', error);
            throw error;
        }

        // Mapear snake_case para camelCase
        const products = data.map(item => ({
            ...item,
            costPrice: item.cost_price,
            originalPrice: item.original_price,
            minStock: item.min_stock,
            sales30d: item.sales_30d,
            kitItems: item.kit_items,
            lineType: item.line_type || 'Profissional',
            showInEcommerce: item.show_in_ecommerce ?? true
        })) as Product[];

        cache.set('products-all', products);
        return products;
    },

    async getLastUnit() {
        if (typeof window !== 'undefined') {
            const cachedLastUnit = localStorage.getItem('sell_control_last_created_unit');
            if (cachedLastUnit) return cachedLastUnit;
        }

        try {
            const { data, error } = await supabase
                .from('products')
                .select('unit')
                .order('created_at', { ascending: false })
                .limit(1);

            if (!error && data && data.length > 0 && data[0].unit) {
                if (typeof window !== 'undefined') {
                    localStorage.setItem('sell_control_last_created_unit', data[0].unit);
                }
                return data[0].unit;
            }
        } catch (e) {
            console.error('Error fetching last unit:', e);
        }
        return 'ML';
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return {
            ...data,
            costPrice: data.cost_price,
            originalPrice: data.original_price,
            minStock: data.min_stock,
            sales30d: data.sales_30d,
            kitItems: data.kit_items,
            lineType: data.line_type || 'Profissional',
            showInEcommerce: data.show_in_ecommerce ?? true
        } as Product;
    },

    async getByBrand(brandName: string) {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .ilike('brand', `%${brandName}%`)
            .order('name');

        if (error) throw error;

        return data.map(item => ({
            ...item,
            costPrice: item.cost_price,
            originalPrice: item.original_price,
            minStock: item.min_stock,
            sales30d: item.sales_30d,
            kitItems: item.kit_items,
            lineType: item.line_type || 'Profissional',
            showInEcommerce: item.show_in_ecommerce ?? true
        })) as Product[];
    },

    async create(product: Omit<Product, 'id'>) {
        // Mapear camelCase para snake_case de forma explícita
        const dbProduct: any = {
            name: product.name,
            brand: product.brand,
            sku: product.sku,
            category: product.category,
            subcategory: product.subcategory,
            price: product.price,
            description: product.description,
            image: product.image,
            stock: product.stock,
            status: product.status,
            active: product.active,
            line_type: product.lineType || 'Profissional',
            show_in_ecommerce: product.showInEcommerce ?? true
        };

        // Adicionar campos opcionais apenas se existirem
        if (product.costPrice !== undefined) dbProduct.cost_price = product.costPrice;
        if (product.originalPrice !== undefined) dbProduct.original_price = product.originalPrice;
        if (product.minStock !== undefined) dbProduct.min_stock = product.minStock;
        if (product.sales30d !== undefined) dbProduct.sales_30d = product.sales30d;
        if (product.ncm) dbProduct.ncm = product.ncm;
        if (product.cfop) dbProduct.cfop = product.cfop;
        if (product.unit) dbProduct.unit = product.unit;
        if (product.weight !== undefined) dbProduct.weight = product.weight;
        if (product.coloration) dbProduct.coloration = product.coloration;
        if (product.kitItems) dbProduct.kit_items = product.kitItems;

        const { data, error } = await supabase
            .from('products')
            .insert([dbProduct])
            .select()
            .single();

        if (error) throw error;
        cache.invalidate('products-all');

        // Mapear snake_case de volta para camelCase
        return {
            ...data,
            costPrice: data.cost_price,
            originalPrice: data.original_price,
            minStock: data.min_stock,
            sales30d: data.sales_30d,
            kitItems: data.kit_items,
            lineType: data.line_type || 'Profissional',
            showInEcommerce: data.show_in_ecommerce ?? true
        } as Product;
    },

    async update(id: string, product: Partial<Product>) {
        console.log('Updating product:', id, product);
        // Mapear camelCase para snake_case
        const dbProduct: any = {};

        // Copiar campos que não precisam de mapeamento
        if (product.name !== undefined) dbProduct.name = product.name;
        if (product.brand !== undefined) dbProduct.brand = product.brand;
        if (product.sku !== undefined) dbProduct.sku = product.sku;
        if (product.category !== undefined) dbProduct.category = product.category;
        if (product.subcategory !== undefined) dbProduct.subcategory = product.subcategory;
        if (product.price !== undefined) dbProduct.price = product.price;
        if (product.description !== undefined) dbProduct.description = product.description;
        if (product.image !== undefined) dbProduct.image = product.image;
        if (product.stock !== undefined) dbProduct.stock = product.stock;
        if (product.status !== undefined) dbProduct.status = product.status;
        if (product.active !== undefined) dbProduct.active = product.active;
        if (product.ncm !== undefined) dbProduct.ncm = product.ncm;
        if (product.cfop !== undefined) dbProduct.cfop = product.cfop;
        if (product.unit !== undefined) dbProduct.unit = product.unit;
        if (product.weight !== undefined) dbProduct.weight = product.weight;
        if (product.coloration !== undefined) dbProduct.coloration = product.coloration;
        if (product.kitItems !== undefined) dbProduct.kit_items = product.kitItems;
        if (product.lineType !== undefined) dbProduct.line_type = product.lineType;
        if (product.showInEcommerce !== undefined) dbProduct.show_in_ecommerce = product.showInEcommerce;

        // Mapear campos camelCase para snake_case
        if (product.costPrice !== undefined) dbProduct.cost_price = product.costPrice;
        if (product.originalPrice !== undefined) dbProduct.original_price = product.originalPrice;
        if (product.minStock !== undefined) dbProduct.min_stock = product.minStock;
        if (product.sales30d !== undefined) dbProduct.sales_30d = product.sales30d;

        console.log('DB Product payload:', dbProduct);

        const { data, error } = await supabase
            .from('products')
            .update(dbProduct)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        cache.invalidate('products-all');

        return {
            ...data,
            costPrice: data.cost_price,
            originalPrice: data.original_price,
            minStock: data.min_stock,
            sales30d: data.sales_30d,
            kitItems: data.kit_items,
            lineType: data.line_type || 'Profissional',
            showInEcommerce: data.show_in_ecommerce ?? true
        } as Product;
    },

    async delete(id: string) {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

        if (error) throw error;
        cache.invalidate('products-all');
    }
};
