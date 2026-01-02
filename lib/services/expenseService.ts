import { supabase } from '../supabase';
import { Expense } from '../types';

export const expenseService = {
    async getAll() {
        const { data, error } = await supabase
            .from('expenses')
            .select('*')
            .order('date', { ascending: false });

        if (error) throw error;
        return data as Expense[];
    },

    async create(expense: Omit<Expense, 'id'>) {
        const { data, error } = await supabase
            .from('expenses')
            .insert([expense])
            .select()
            .single();

        if (error) throw error;
        return data as Expense;
    },

    async update(id: string, expense: Partial<Expense>) {
        const { data, error } = await supabase
            .from('expenses')
            .update(expense)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as Expense;
    },

    async delete(id: string) {
        const { error } = await supabase
            .from('expenses')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
