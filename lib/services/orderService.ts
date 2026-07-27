import { supabase } from '../supabase';
import { Order, OrderItem } from '../types';
import { cache } from '../cache';
import { offlineManager } from '../offlineManager';

export const orderService = {
    async getAll() {
        console.log('Fetching all orders...');
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .order('date', { ascending: false });

        if (error) {
            console.error('Error fetching orders:', error.message || JSON.stringify(error, null, 2));
            throw error;
        }
        console.log('Orders fetched:', data);
        return data as Order[];
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('orders')
            .select('*, customer:customers(*), items:order_items(*, product:products(*))')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Order;
    },

    async getByCustomerId(customerId: string) {
        const cacheKey = `orders-customer-${customerId}`;
        const cached = cache.get<Order[]>(cacheKey);
        if (cached) return cached;

        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('customer_id', customerId)
            .order('date', { ascending: false });

        if (error) throw error;
        cache.set(cacheKey, data);
        return data as Order[];
    },

    async create(order: Omit<Order, 'id' | 'items'>, items: Omit<OrderItem, 'id' | 'order_id'>[]) {
        console.log('orderService.create called with:', { order, items });

        // Check if offline
        /* 
        if (offlineManager.isOffline()) {
            console.log('App is offline, creating local order');
            offlineManager.addOperation({
                type: 'create',
                entity: 'order',
                data: { order, items }
            });

            // Return a mock order for UI purposes
            return {
                ...order,
                id: `offline-${Date.now()}`,
                items: items.map((item, index) => ({
                    ...item,
                    id: `offline-item-${index}`,
                    order_id: `offline-${Date.now()}`
                }))
            } as Order;
        }
        */

        console.log('App is online, sending to Supabase');

        // Start a transaction-like process (Supabase doesn't have multi-table transactions in a single call easily without RPC)
        // We'll use a single insert for the order and then insert items.

        let newOrder: any;
        let orderError: any;

        try {
            // Try inserting with all fields
            const result = await supabase
                .from('orders')
                .insert([order])
                .select()
                .single();
            newOrder = result.data;
            orderError = result.error;
        } catch (e) {
            console.error('Unexpected error during primary insert:', e);
            orderError = e;
        }

        // Fallback: If insert failed (likely due to missing columns), try without new fields
        if (orderError) {
            console.warn('Primary insert failed. Retrying without new tracking fields. Please run the database migration.', orderError);

            const fallbackOrder = { ...order };
            // Remove new fields that might not exist in DB yet
            delete (fallbackOrder as any).amount_paid;
            delete (fallbackOrder as any).installments_paid;
            delete (fallbackOrder as any).next_due_date;
            delete (fallbackOrder as any).channel;

            const fallbackResult = await supabase
                .from('orders')
                .insert([fallbackOrder])
                .select()
                .single();

            newOrder = fallbackResult.data;
            orderError = fallbackResult.error;
        }

        if (orderError) {
            console.error('Supabase order insert error (final):', (orderError as any).message || JSON.stringify(orderError, null, 2));
            throw orderError;
        }

        console.log('Order inserted successfully:', newOrder);

        if (items.length > 0) {
            const itemsWithOrderId = items.map(item => ({
                ...item,
                order_id: newOrder.id
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(itemsWithOrderId);

            if (itemsError) {
                console.error('Error inserting order items:', itemsError.message || JSON.stringify(itemsError, null, 2));
                // Rollback order if items fail (manual rollback)
                await supabase.from('orders').delete().eq('id', newOrder.id);
                throw itemsError;
            }
            console.log('Order items inserted successfully');
        } else {
            console.log('No items to insert.');
        }

        // Update product stock
        try {
            console.log('Updating product stock...');
            for (const item of items) {
                // Fetch current stock first to ensure accuracy
                const { data: product, error: fetchError } = await supabase
                    .from('products')
                    .select('stock')
                    .eq('id', item.product_id)
                    .single();

                if (fetchError) {
                    console.error(`Error fetching product ${item.product_id} for stock update:`, fetchError);
                    continue;
                }

                if (product) {
                    const newStock = Math.max(0, product.stock - item.quantity);
                    const { error: updateError } = await supabase
                        .from('products')
                        .update({ stock: newStock })
                        .eq('id', item.product_id);

                    if (updateError) {
                        console.error(`Error updating stock for product ${item.product_id}:`, updateError);
                    }
                }
            }
            console.log('Product stock updated successfully');
        } catch (stockError) {
            console.error('Error in stock update process:', stockError);
            // We don't throw here to avoid failing the order creation if just stock update fails
            // But ideally this should be part of a transaction
        }

        // Update product sales stats
        for (const item of items) {
            await this.updateProductSalesStats(item.product_id);
        }

        // Update customer stats
        if (newOrder.customer_id) {
            await this.updateCustomerStats(newOrder.customer_id);
        }

        cache.invalidatePattern('orders');
        cache.invalidatePattern('products'); // Invalidate products to show new stock
        cache.invalidatePattern('brands'); // Orders affect brand stats
        return newOrder as Order;
    },

    async update(id: string, order: Partial<Order>, items?: Omit<OrderItem, 'id' | 'order_id'>[]) {
        const { data: updatedOrder, error: orderError } = await supabase
            .from('orders')
            .update(order)
            .eq('id', id)
            .select()
            .single();

        if (orderError) throw orderError;

        if (items) {
            // Fetch old items to update their stats later
            const { data: oldItems } = await supabase
                .from('order_items')
                .select('product_id')
                .eq('order_id', id);

            // Delete old items and insert new ones
            const { error: deleteError } = await supabase
                .from('order_items')
                .delete()
                .eq('order_id', id);

            if (deleteError) throw deleteError;

            const itemsWithOrderId = items.map(item => ({
                ...item,
                order_id: id
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(itemsWithOrderId);

            if (itemsError) throw itemsError;

            // Update stats for all affected products (old and new)
            const affectedProductIds = new Set<string>();
            if (oldItems) oldItems.forEach(i => affectedProductIds.add(i.product_id));
            items.forEach(i => affectedProductIds.add(i.product_id));

            for (const productId of Array.from(affectedProductIds)) {
                await this.updateProductSalesStats(productId);
            }
        }

        // Update customer stats
        if (updatedOrder.customer_id) {
            await this.updateCustomerStats(updatedOrder.customer_id);
        }

        cache.invalidatePattern('orders');
        cache.invalidatePattern('brands'); // Orders affect brand stats
        return updatedOrder as Order;
    },

    async delete(id: string) {
        // 1. Fetch order items to know what to restore
        const { data: orderItems, error: fetchError } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', id);

        // Fetch order to get customer_id before deletion
        const { data: order } = await supabase
            .from('orders')
            .select('customer_id')
            .eq('id', id)
            .single();

        if (fetchError) {
            console.error('Error fetching items for deletion:', fetchError);
            throw fetchError;
        }

        // 2. Restore stock for each item
        if (orderItems && orderItems.length > 0) {
            try {
                for (const item of orderItems) {
                    // Fetch current stock
                    const { data: product, error: productError } = await supabase
                        .from('products')
                        .select('stock')
                        .eq('id', item.product_id)
                        .single();

                    if (productError || !product) continue;

                    // Update stock
                    await supabase
                        .from('products')
                        .update({ stock: product.stock + item.quantity })
                        .eq('id', item.product_id);
                }
            } catch (error) {
                console.error('Error restoring stock:', error);
            }
        }

        // 3. Delete the order
        const { error } = await supabase
            .from('orders')
            .delete()
            .eq('id', id);

        if (error) throw error;

        // Update sales stats for affected products
        if (orderItems) {
            for (const item of orderItems) {
                await this.updateProductSalesStats(item.product_id);
            }
        }

        // 4. Update customer stats
        if (order?.customer_id) {
            await this.updateCustomerStats(order.customer_id);
        }

        cache.invalidatePattern('orders');
        cache.invalidatePattern('products');
        cache.invalidatePattern('brands');
    },

    async updateCustomerStats(customerId: string) {
        console.log(`Updating stats for customer ${customerId}...`);

        // Fetch all orders for this customer
        const { data: orders, error } = await supabase
            .from('orders')
            .select('total, amount_paid, payment_status, next_due_date')
            .eq('customer_id', customerId);

        if (error) {
            console.error('Error fetching customer orders for stats:', error);
            return;
        }

        const totalOrders = orders.length;
        const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

        // Calculate debt and overdue
        const totalDebt = orders.reduce((sum, order) => {
            if (order.payment_status !== 'Pago') {
                return sum + (order.total - (order.amount_paid || 0));
            }
            return sum;
        }, 0);

        const now = new Date();
        const totalOverdue = orders.reduce((sum, order) => {
            if (order.payment_status !== 'Pago' && order.next_due_date && new Date(order.next_due_date) < now) {
                return sum + (order.total - (order.amount_paid || 0));
            }
            return sum;
        }, 0);

        console.log(`Calculated stats: ${totalOrders} orders, R$ ${totalSpent}, Debt: ${totalDebt}, Overdue: ${totalOverdue}`);

        // Update customer
        const { error: updateError } = await supabase
            .from('customers')
            .update({
                totalOrders: totalOrders,
                totalSpent: totalSpent,
                totalDebt: totalDebt,
                totalOverdue: totalOverdue
            } as any)
            .eq('id', customerId);

        if (updateError) {
            // Try snake_case if camelCase failed (common issue)
            console.warn('Failed to update with camelCase, trying snake_case...', updateError);
            const { error: retryError } = await supabase
                .from('customers')
                .update({
                    total_orders: totalOrders,
                    total_spent: totalSpent,
                    total_debt: totalDebt,
                    total_overdue: totalOverdue
                } as any)
                .eq('id', customerId);

            if (retryError) {
                console.error('Error updating customer stats:', retryError);
            }
        } else {
            console.log('Customer stats updated successfully');
        }

        cache.invalidatePattern('customers');
    },

    async updateProductSalesStats(productId: string) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: items, error } = await supabase
            .from('order_items')
            .select('quantity, orders!inner(date)')
            .eq('product_id', productId)
            .gte('orders.date', thirtyDaysAgo.toISOString());

        if (error) {
            console.error(`Error calculating sales stats for product ${productId}:`, error);
            return;
        }

        const totalSales = items.reduce((sum, item) => sum + item.quantity, 0);

        await supabase
            .from('products')
            .update({ sales_30d: totalSales } as any)
            .eq('id', productId);
    }
};
