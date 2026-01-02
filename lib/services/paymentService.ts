import { supabase } from '../supabase';
import { CustomerPayment } from '../types';

export const paymentService = {
    async getByCustomerId(customerId: string) {
        const { data, error } = await supabase
            .from('customer_payments')
            .select(`
                *,
                order:orders(*)
            `)
            .eq('customer_id', customerId)
            .order('payment_date', { ascending: false });

        if (error) throw error;
        return data as CustomerPayment[];
    },

    async create(payment: Omit<CustomerPayment, 'id' | 'created_at' | 'updated_at' | 'order'>) {
        console.log('Creating payment:', payment);

        const { data, error } = await supabase
            .from('customer_payments')
            .insert([payment])
            .select()
            .single();

        if (error) {
            console.error('Error creating payment:', error);
            throw error;
        }

        console.log('Payment created:', data);

        // Se o pagamento está associado a um pedido, atualizar amount_paid
        if (payment.order_id) {
            console.log('Updating order:', payment.order_id);

            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .select('amount_paid, installments_paid')
                .eq('id', payment.order_id)
                .single();

            if (orderError) {
                console.error('Error fetching order:', orderError);
            } else {
                console.log('Current order data:', orderData);

                const newAmountPaid = (orderData.amount_paid || 0) + payment.amount;
                console.log('New amount_paid:', newAmountPaid);

                const { error: updateError } = await supabase
                    .from('orders')
                    .update({
                        amount_paid: newAmountPaid,
                        installments_paid: payment.installment_number || orderData.installments_paid
                    })
                    .eq('id', payment.order_id);

                if (updateError) {
                    console.error('Error updating order:', updateError);
                } else {
                    console.log('Order updated successfully');
                }
            }
        } else {
            // Pagamento de dívida avulsa - abater do standalone_debt do cliente
            console.log('Updating standalone debt for customer:', payment.customer_id);

            const { data: customerData, error: customerError } = await supabase
                .from('customers')
                .select('standalone_debt')
                .eq('id', payment.customer_id)
                .single();

            if (customerError) {
                console.error('Error fetching customer:', customerError);
            } else {
                const currentDebt = customerData.standalone_debt || 0;
                const newDebt = Math.max(0, currentDebt - payment.amount);
                console.log('Standalone debt:', currentDebt, '-> New debt:', newDebt);

                const { error: updateError } = await supabase
                    .from('customers')
                    .update({ standalone_debt: newDebt })
                    .eq('id', payment.customer_id);

                if (updateError) {
                    console.error('Error updating customer standalone debt:', updateError);
                } else {
                    console.log('Customer standalone debt updated successfully');
                }
            }
        }

        return data as CustomerPayment;
    },

    async update(id: string, updates: Partial<Omit<CustomerPayment, 'id' | 'created_at' | 'updated_at' | 'order' | 'customer_id'>>) {
        // Get old payment data first
        const { data: oldPayment } = await supabase
            .from('customer_payments')
            .select('*')
            .eq('id', id)
            .single();

        const { data, error } = await supabase
            .from('customer_payments')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        // Handle order amount_paid updates
        if (oldPayment) {
            // If order changed or amount changed, update orders
            const oldOrderId = oldPayment.order_id;
            const newOrderId = updates.order_id !== undefined ? updates.order_id : oldOrderId;
            const oldAmount = oldPayment.amount;
            const newAmount = updates.amount !== undefined ? updates.amount : oldAmount;

            // Revert old order OR standalone debt
            if (oldOrderId) {
                const { data: orderData } = await supabase
                    .from('orders')
                    .select('amount_paid')
                    .eq('id', oldOrderId)
                    .single();

                if (orderData) {
                    await supabase
                        .from('orders')
                        .update({
                            amount_paid: Math.max(0, (orderData.amount_paid || 0) - oldAmount)
                        })
                        .eq('id', oldOrderId);
                }
            } else {
                // Revert standalone debt
                const { data: customerData } = await supabase
                    .from('customers')
                    .select('standalone_debt')
                    .eq('id', oldPayment.customer_id)
                    .single();

                if (customerData) {
                    await supabase
                        .from('customers')
                        .update({
                            standalone_debt: (customerData.standalone_debt || 0) + oldAmount
                        })
                        .eq('id', oldPayment.customer_id);
                }
            }

            // Update new order OR standalone debt
            if (newOrderId) {
                const { data: orderData } = await supabase
                    .from('orders')
                    .select('amount_paid, installments_paid')
                    .eq('id', newOrderId)
                    .single();

                if (orderData) {
                    await supabase
                        .from('orders')
                        .update({
                            amount_paid: (orderData.amount_paid || 0) + newAmount,
                            installments_paid: updates.installment_number || orderData.installments_paid
                        })
                        .eq('id', newOrderId);
                }
            } else {
                // Update standalone debt
                const { data: customerData } = await supabase
                    .from('customers')
                    .select('standalone_debt')
                    .eq('id', oldPayment.customer_id)
                    .single();

                if (customerData) {
                    await supabase
                        .from('customers')
                        .update({
                            standalone_debt: Math.max(0, (customerData.standalone_debt || 0) - newAmount)
                        })
                        .eq('id', oldPayment.customer_id);
                }
            }
        }

        return data as CustomerPayment;
    },

    async delete(id: string) {
        // Buscar o pagamento antes de deletar para reverter o amount_paid ou standalone_debt
        const { data: paymentData } = await supabase
            .from('customer_payments')
            .select('*')
            .eq('id', id)
            .single();

        if (paymentData) {
            if (paymentData.order_id) {
                // Reverter amount_paid do pedido
                const { data: orderData } = await supabase
                    .from('orders')
                    .select('amount_paid')
                    .eq('id', paymentData.order_id)
                    .single();

                if (orderData) {
                    await supabase
                        .from('orders')
                        .update({
                            amount_paid: Math.max(0, (orderData.amount_paid || 0) - paymentData.amount)
                        })
                        .eq('id', paymentData.order_id);
                }
            } else {
                // Reverter standalone_debt do cliente
                const { data: customerData } = await supabase
                    .from('customers')
                    .select('standalone_debt')
                    .eq('id', paymentData.customer_id)
                    .single();

                if (customerData) {
                    await supabase
                        .from('customers')
                        .update({
                            standalone_debt: (customerData.standalone_debt || 0) + paymentData.amount
                        })
                        .eq('id', paymentData.customer_id);
                }
            }
        }

        const { error } = await supabase
            .from('customer_payments')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
