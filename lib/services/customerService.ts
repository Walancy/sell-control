import { supabase } from '../supabase';
import { Customer } from '../types';
import { cache } from '../cache';

export const customerService = {
    async getAll() {
        const cached = cache.get<Customer[]>('customers-all');
        if (cached) return cached;

        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .order('name');

        if (error) throw error;

        const mappedData = data.map((c: any) => ({
            ...c,
            totalOrders: c.totalOrders || c.total_orders || 0,
            totalSpent: c.totalSpent || c.total_spent || 0,
            totalDebt: c.totalDebt || c.total_debt || 0,
            totalOverdue: c.totalOverdue || c.total_overdue || 0
        }));

        cache.set('customers-all', mappedData);
        return mappedData as Customer[];
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Customer;
    },

    async create(customer: Omit<Customer, 'id'>) {
        const { data, error } = await supabase
            .from('customers')
            .insert([customer])
            .select()
            .single();

        if (error) throw error;
        cache.invalidate('customers-all');
        return data as Customer;
    },

    async update(id: string, customer: Partial<Customer>) {
        // Convert camelCase to snake_case for database
        const dbCustomer: any = {};
        Object.keys(customer).forEach(key => {
            const value = customer[key as keyof Customer];
            if (key === 'totalOrders') dbCustomer.total_orders = value;
            else if (key === 'totalSpent') dbCustomer.total_spent = value;
            else if (key === 'totalDebt') dbCustomer.total_debt = value;
            else if (key === 'totalOverdue') dbCustomer.total_overdue = value;
            else dbCustomer[key] = value;
        });

        const { data, error } = await supabase
            .from('customers')
            .update(dbCustomer)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        cache.invalidate('customers-all');
        return data as Customer;
    },

    async delete(id: string) {
        const { error } = await supabase
            .from('customers')
            .delete()
            .eq('id', id);

        if (error) throw error;
        cache.invalidate('customers-all');
    }
};
