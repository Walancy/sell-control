"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import {
    Plus,
    Search,
    Download,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Wallet,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Trash2,
    Edit,
    Filter,
    RefreshCw,
    List,
    CheckSquare,
    Square,
    X,
    Check
} from 'lucide-react';
import { expenseService } from '@/lib/services/expenseService';
import { orderService } from '@/lib/services/orderService';
import { paymentService } from '@/lib/services/paymentService';
import { Expense, Order, CustomerPayment } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Switch } from '@/components/ui/Switch';
import { supabase } from '@/lib/supabase';
import { productService } from '@/lib/services/productService';

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [payments, setPayments] = useState<CustomerPayment[]>([]);
    const [monthlyCOGS, setMonthlyCOGS] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
    const [repurchaseItems, setRepurchaseItems] = useState<{ name: string, quantity: number, unitCost: number, totalCost: number }[]>([]);
    const [isRepurchaseModalOpen, setIsRepurchaseModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Todos');
    const [isInstallment, setIsInstallment] = useState(false);
    const [installmentsCount, setInstallmentsCount] = useState(2);
    const [installmentFrequency, setInstallmentFrequency] = useState<'Mensal' | 'Quinzenal'>('Mensal');

    // Installments Modal State
    const [isInstallmentsModalOpen, setIsInstallmentsModalOpen] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<Expense[] | null>(null);

    // Batch Actions State
    const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);
    const [isBatchEditModalOpen, setIsBatchEditModalOpen] = useState(false);
    const [batchEditType, setBatchEditType] = useState<'category' | 'type' | 'date' | null>(null);
    const [batchEditValue, setBatchEditValue] = useState('');




    // Form State
    const [formData, setFormData] = useState<Partial<Expense>>({
        description: '',
        amount: 0,
        category: 'Outros',
        type: 'Operacional',
        status: 'Pago',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);

            // Get all payments from all customers
            const { data: paymentsData, error } = await supabase
                .from('customer_payments')
                .select('*');

            if (error) {
                console.error('Error loading payments:', error);
            }

            const [expensesData, ordersData] = await Promise.all([
                expenseService.getAll(),
                orderService.getAll()
            ]);
            setExpenses(expensesData);
            setOrders(ordersData);
            setPayments(paymentsData || []);

            // Calculate COGS for current month
            await calculateMonthlyCOGS(ordersData);

        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (orders.length > 0) {
            calculateMonthlyCOGS(orders);
        }
    }, [orders]);

    const calculateMonthlyCOGS = async (allOrders: Order[]) => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlyOrders = allOrders.filter(o => {
            const d = new Date(o.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });

        if (monthlyOrders.length === 0) {
            setMonthlyCOGS(0);
            setRepurchaseItems([]);
            return;
        }

        const { data: items, error } = await supabase
            .from('order_items')
            .select('quantity, product:products(name, cost_price)')
            .in('order_id', monthlyOrders.map(o => o.id));

        if (error) {
            console.error('Error calculating COGS:', error);
            return;
        }

        const itemsMap = new Map<string, { name: string, quantity: number, unitCost: number, totalCost: number }>();

        let totalCost = 0;
        items?.forEach((item: any) => {
            const cost = Number(item.product?.cost_price || 0);
            const quantity = item.quantity || 0;
            const itemTotal = quantity * cost;
            const name = item.product?.name || 'Produto desconhecido';

            totalCost += itemTotal;

            if (itemsMap.has(name)) {
                const existing = itemsMap.get(name)!;
                existing.quantity += quantity;
                existing.totalCost += itemTotal;
            } else {
                itemsMap.set(name, {
                    name,
                    quantity,
                    unitCost: cost,
                    totalCost: itemTotal
                });
            }
        });

        setMonthlyCOGS(totalCost);
        setRepurchaseItems(Array.from(itemsMap.values()));
    };

    const handleOpenInstallments = (expense: any) => {
        if (expense.group_id) {
            const group = expenses.filter(e => e.group_id === expense.group_id);
            setSelectedGroup(group);
            setIsInstallmentsModalOpen(true);
        }
    };

    const handleToggleInstallmentStatus = async (installment: Expense, newStatus: 'Pago' | 'Pendente') => {
        try {
            await expenseService.update(installment.id, { status: newStatus });

            // Update local state
            const updatedExpenses = expenses.map(e =>
                e.id === installment.id ? { ...e, status: newStatus } : e
            );
            setExpenses(updatedExpenses as Expense[]);

            // Update selected group
            if (selectedGroup) {
                const updatedGroup = selectedGroup.map(e =>
                    e.id === installment.id ? { ...e, status: newStatus } : e
                );
                setSelectedGroup(updatedGroup as Expense[]);
            }
        } catch (error) {
            console.error('Error updating installment status:', error);
            alert('Erro ao atualizar status da parcela.');
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Common logic for installment calculation
            const baseDate = new Date(formData.date!);
            const baseDescription = formData.description!;
            const totalAmount = formData.amount!;
            let installmentValue = 0;
            let firstInstallmentValue = 0;

            if (isInstallment && installmentsCount > 1) {
                installmentValue = Math.floor((totalAmount / installmentsCount) * 100) / 100;
                firstInstallmentValue = Number((totalAmount - (installmentValue * (installmentsCount - 1))).toFixed(2));
            }

            if (editingExpense) {
                if (editingExpense.group_id) {
                    // EDITING AN EXISTING GROUP: Delete old group and recreate
                    const groupExpenses = expenses.filter(e => e.group_id === editingExpense.group_id);
                    await Promise.all(groupExpenses.map(e => expenseService.delete(e.id)));

                    // Recreate as new group
                    const groupId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                        return v.toString(16);
                    });

                    const promises = [];
                    for (let i = 0; i < installmentsCount; i++) {
                        const newDate = new Date(baseDate);
                        if (installmentFrequency === 'Mensal') {
                            newDate.setMonth(baseDate.getMonth() + i);
                        } else {
                            newDate.setDate(baseDate.getDate() + (i * 15));
                        }

                        const expenseData: Omit<Expense, 'id'> = {
                            ...formData as Omit<Expense, 'id'>,
                            amount: i === 0 ? firstInstallmentValue : installmentValue,
                            description: `${baseDescription} (${i + 1}/${installmentsCount})`,
                            date: newDate.toISOString().split('T')[0],
                            installments_total: installmentsCount,
                            installment_number: i + 1,
                            group_id: groupId,
                            installment_frequency: installmentFrequency
                        };
                        promises.push(expenseService.create(expenseData));
                    }
                    await Promise.all(promises);

                } else if (isInstallment && installmentsCount > 1) {
                    // CONVERTING SINGLE TO INSTALLMENT
                    const groupId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                        return v.toString(16);
                    });

                    // Update the current one to be #1
                    await expenseService.update(editingExpense.id, {
                        ...formData,
                        amount: firstInstallmentValue,
                        description: `${baseDescription} (1/${installmentsCount})`,
                        installments_total: installmentsCount,
                        installment_number: 1,
                        group_id: groupId,
                        installment_frequency: installmentFrequency
                    });

                    // Create the rest
                    const promises = [];
                    for (let i = 1; i < installmentsCount; i++) {
                        const newDate = new Date(baseDate);
                        if (installmentFrequency === 'Mensal') {
                            newDate.setMonth(baseDate.getMonth() + i);
                        } else {
                            newDate.setDate(baseDate.getDate() + (i * 15));
                        }

                        const expenseData: Omit<Expense, 'id'> = {
                            ...formData as Omit<Expense, 'id'>,
                            amount: installmentValue,
                            description: `${baseDescription} (${i + 1}/${installmentsCount})`,
                            date: newDate.toISOString().split('T')[0],
                            installments_total: installmentsCount,
                            installment_number: i + 1,
                            group_id: groupId,
                            installment_frequency: installmentFrequency
                        };
                        promises.push(expenseService.create(expenseData));
                    }
                    await Promise.all(promises);
                } else {
                    // SIMPLE UPDATE
                    await expenseService.update(editingExpense.id, formData);
                }
            } else {
                if (isInstallment && installmentsCount > 1) {
                    // Simple UUID generator fallback
                    const groupId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                        return v.toString(16);
                    });
                    const baseDate = new Date(formData.date!);
                    const baseDescription = formData.description!;
                    const totalAmount = formData.amount!;

                    // Calculate installment values
                    const installmentValue = Math.floor((totalAmount / installmentsCount) * 100) / 100;
                    const firstInstallmentValue = Number((totalAmount - (installmentValue * (installmentsCount - 1))).toFixed(2));

                    const promises = [];
                    for (let i = 0; i < installmentsCount; i++) {
                        const newDate = new Date(baseDate);
                        if (installmentFrequency === 'Mensal') {
                            newDate.setMonth(baseDate.getMonth() + i);
                        } else {
                            newDate.setDate(baseDate.getDate() + (i * 15));
                        }

                        const expenseData: Omit<Expense, 'id'> = {
                            ...formData as Omit<Expense, 'id'>,
                            amount: i === 0 ? firstInstallmentValue : installmentValue,
                            description: `${baseDescription} (${i + 1}/${installmentsCount})`,
                            date: newDate.toISOString().split('T')[0],
                            installments_total: installmentsCount,
                            installment_number: i + 1,
                            group_id: groupId,
                            installment_frequency: installmentFrequency
                        };
                        promises.push(expenseService.create(expenseData));
                    }
                    await Promise.all(promises);
                } else {
                    await expenseService.create(formData as Omit<Expense, 'id'>);
                }
            }
            await loadData();
            setIsModalOpen(false);
            setEditingExpense(null);
            resetForm();
        } catch (error) {
            console.error('Error saving expense:', error);
            alert('Erro ao salvar despesa.');
        }
    };

    const handleDelete = async () => {
        if (expenseToDelete) {
            try {
                const expense = expenses.find(e => e.id === expenseToDelete);
                if (expense && expense.group_id) {
                    const groupExpenses = expenses.filter(e => e.group_id === expense.group_id);
                    await Promise.all(groupExpenses.map(e => expenseService.delete(e.id)));
                } else {
                    await expenseService.delete(expenseToDelete);
                }
                await loadData();
                setIsConfirmOpen(false);
                setExpenseToDelete(null);
            } catch (error) {
                console.error('Error deleting expense:', error);
                alert('Erro ao excluir despesa.');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            description: '',
            amount: 0,
            category: 'Outros',
            type: 'Operacional',
            status: 'Pago',
            date: new Date().toISOString().split('T')[0]
        });
        setIsInstallment(false);
        setInstallmentsCount(2);
        setInstallmentFrequency('Mensal');
    };

    const openEditModal = (expense: Expense) => {
        setEditingExpense(expense);
        setFormData({
            description: expense.description,
            amount: expense.amount,
            category: expense.category,
            type: expense.type,
            status: expense.status,
            date: expense.date.split('T')[0]
        });
        setIsInstallment(!!expense.group_id || (expense.installments_total || 0) > 1);
        setInstallmentsCount(expense.installments_total || 2);
        setInstallmentFrequency(expense.installment_frequency || 'Mensal');
        setIsModalOpen(true);
    };

    // Calculations
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyExpenses = useMemo(() => {
        // 1. Despesas únicas pendentes
        const singleExpenses = expenses.filter(e => !e.group_id && e.status !== 'Pago');
        const singleTotal = singleExpenses.reduce((sum, e) => sum + e.amount, 0);

        // 2. Despesas parceladas (agrupadas)
        const groupedExpenses = expenses.filter(e => e.group_id);
        const groups = new Map<string, Expense[]>();

        groupedExpenses.forEach(e => {
            if (!groups.has(e.group_id!)) {
                groups.set(e.group_id!, []);
            }
            groups.get(e.group_id!)!.push(e);
        });

        let installmentsTotal = 0;
        groups.forEach(group => {
            // Verifica se tem alguma pendente
            const nextPending = group.sort((a, b) => (a.installment_number || 0) - (b.installment_number || 0))
                .find(e => e.status !== 'Pago');

            if (nextPending) {
                installmentsTotal += nextPending.amount;
            }
        });

        return singleTotal + installmentsTotal;
    }, [expenses]);

    const monthlyRevenue = orders
        .filter(o => {
            if (!o.date) return false;
            const dateStr = o.date.split('T')[0];
            const [year, month] = dateStr.split('-').map(Number);
            return (month - 1) === currentMonth && year === currentYear;
        })
        .reduce((sum, o) => sum + o.total, 0);

    const monthlyReceived = payments
        .filter(p => {
            if (!p.payment_date) return false;
            // Handle both YYYY-MM-DD and ISO strings
            const dateStr = p.payment_date.split('T')[0];
            const [year, month] = dateStr.split('-').map(Number);
            // month is 1-indexed in date string, but 0-indexed in getMonth()
            return (month - 1) === currentMonth && year === currentYear;
        })
        .reduce((sum, p) => sum + p.amount, 0);

    // Logic: Expenses first, then Recompra, then Prolabore
    const operationalBalance = monthlyReceived - monthlyExpenses;
    let availableForProlabore = 0;
    let availableForRecompra = monthlyCOGS;

    if (operationalBalance >= monthlyCOGS) {
        // Enough money for Expenses and Recompra, remainder is Prolabore
        availableForProlabore = operationalBalance - monthlyCOGS;
    } else {
        // Not enough for Recompra (or even Expenses)
        availableForProlabore = 0;
        // Recompra gets whatever is left after expenses (if any)
        availableForRecompra = Math.max(0, operationalBalance);
    }

    const processedExpenses = useMemo(() => {
        const filtered = expenses.filter(e => {
            const matchesSearch = e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.category.toLowerCase().includes(searchTerm.toLowerCase());

            if (activeTab === 'Todos') return matchesSearch;
            if (activeTab === 'Operacional') return matchesSearch && e.type === 'Operacional';
            if (activeTab === 'Custos Fixos') return matchesSearch && e.type === 'Fixo';
            if (activeTab === 'Pessoal') return matchesSearch && e.type === 'Pessoal';

            return matchesSearch;
        });

        const groups = new Map<string, Expense[]>();
        const result: any[] = [];

        filtered.forEach(e => {
            if (e.group_id) {
                if (!groups.has(e.group_id)) {
                    groups.set(e.group_id, []);
                }
                groups.get(e.group_id)!.push(e);
            } else {
                result.push(e);
            }
        });

        groups.forEach(group => {
            group.sort((a, b) => (a.installment_number || 0) - (b.installment_number || 0));
            const nextPending = group.find(e => e.status === 'Pendente');
            const displayItem = nextPending || group[group.length - 1];

            result.push({
                ...displayItem,
                isGrouped: true,
                displayDescription: displayItem.description.replace(/\s*\(\d+\/\d+\)$/, ''),
                currentInstallment: displayItem.installment_number,
                totalInstallments: group[0].installments_total || group.length,
                nextDueDate: nextPending ? nextPending.date : null
            });
        });

        return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [expenses, searchTerm, activeTab]);

    const toggleSelectAll = () => {
        if (selectedExpenses.length === processedExpenses.length) {
            setSelectedExpenses([]);
        } else {
            setSelectedExpenses(processedExpenses.map(e => e.id));
        }
    };

    const toggleSelectExpense = (id: string) => {
        if (selectedExpenses.includes(id)) {
            setSelectedExpenses(prev => prev.filter(e => e !== id));
        } else {
            setSelectedExpenses(prev => [...prev, id]);
        }
    };

    const handleBatchAction = async (action: 'delete' | 'status' | 'edit', value?: any) => {
        if (selectedExpenses.length === 0) return;

        if (action === 'delete') {
            if (!confirm(`Tem certeza que deseja excluir ${selectedExpenses.length} despesas?`)) return;
            try {
                await Promise.all(selectedExpenses.map(id => expenseService.delete(id)));
                await loadData();
                setSelectedExpenses([]);
            } catch (error) {
                console.error(error);
                alert('Erro ao excluir despesas.');
            }
        } else if (action === 'status') {
            try {
                await Promise.all(selectedExpenses.map(id => expenseService.update(id, { status: value })));
                await loadData();
                setSelectedExpenses([]);
            } catch (error) {
                console.error(error);
                alert('Erro ao atualizar status.');
            }
        } else if (action === 'edit') {
            try {
                const updateData: any = {};
                if (value.type === 'category') updateData.category = value.val;
                if (value.type === 'type') updateData.type = value.val;
                if (value.type === 'date') updateData.date = value.val;

                await Promise.all(selectedExpenses.map(id => expenseService.update(id, updateData)));
                await loadData();
                setIsBatchEditModalOpen(false);
                setSelectedExpenses([]);
            } catch (error) {
                console.error(error);
                alert('Erro ao editar despesas.');
            }
        }
    };

    if (isLoading) return <AppLayout><LoadingBar /></AppLayout>;

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '4px' }}>Gestão de Gastos</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Controle suas despesas e visualize seu prolabore</p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            className="btn-add-product"
                            onClick={() => {
                                resetForm();
                                setEditingExpense(null);
                                setIsModalOpen(true);
                            }}
                        >
                            <Plus size={18} /> Nova Despesa
                        </button>
                    </div>
                </div>


                {selectedExpenses.length > 0 && (
                    <div className="animate-slide-down" style={{
                        display: 'none', // Ocultar barra flutuante antiga
                        // position: 'fixed',
                        bottom: '2rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'var(--card-bg)',
                        padding: '1rem 2rem',
                        borderRadius: '16px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        border: '1px solid var(--border)',
                        // display: 'flex',
                        alignItems: 'center',
                        gap: '1.5rem',
                        zIndex: 100
                    }}>


                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn-secondary" onClick={() => handleBatchAction('status', 'Pago')} title="Marcar como Pago">
                                <Check size={16} /> Pago
                            </button>
                            <button className="btn-secondary" onClick={() => handleBatchAction('status', 'Pendente')} title="Marcar como Pendente">
                                <Wallet size={16} /> Pendente
                            </button>
                            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)', margin: '0 0.5rem' }} />
                            <button className="btn-secondary" onClick={() => { setBatchEditType('category'); setIsBatchEditModalOpen(true); }} title="Alterar Categoria">
                                <Filter size={16} /> Categoria
                            </button>
                            <button className="btn-secondary" onClick={() => { setBatchEditType('type'); setIsBatchEditModalOpen(true); }} title="Alterar Tipo">
                                <List size={16} /> Tipo
                            </button>
                            <button className="btn-secondary" onClick={() => { setBatchEditType('date'); setIsBatchEditModalOpen(true); }} title="Alterar Data">
                                <Calendar size={16} /> Data
                            </button>
                            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)', margin: '0 0.5rem' }} />
                            <button className="btn-danger" onClick={() => handleBatchAction('delete')} title="Excluir">
                                <Trash2 size={16} />
                            </button>
                        </div>

                        <button onClick={() => setSelectedExpenses([])} style={{ marginLeft: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                            <X size={20} />
                        </button>
                    </div>
                )}

                {/* Financial Overview Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
                    {/* Revenue Card */}
                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>FATURAMENTO (MÊS)</p>
                            <TrendingUp size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>
                                R$ {monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                    </div>

                    {/* Received Payments Card */}
                    <div className="card stat-card-premium" style={{
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
                        borderColor: 'rgba(16, 185, 129, 0.2)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em', color: 'var(--accent-green)' }}>RECEBIMENTOS (MÊS)</p>
                            <DollarSign size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: 'var(--accent-green)' }}>
                                R$ {monthlyReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                    </div>

                    {/* Expenses Card */}
                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>A PAGAR (TOTAL)</p>
                            <TrendingDown size={14} color="var(--accent-red)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>
                                R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                    </div>

                    {/* Repurchase Card */}
                    <div
                        className="card stat-card-premium"
                        style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                        onClick={() => setIsRepurchaseModalOpen(true)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>RECOMPRA DE PRODUTOS</p>
                            <RefreshCw size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: availableForRecompra < monthlyCOGS ? 'var(--accent-red)' : '#f59e0b' }}>
                                R$ {availableForRecompra.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {availableForRecompra < monthlyCOGS ? `Meta: R$ ${monthlyCOGS.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'Ver detalhes'}
                            </span>
                        </div>
                    </div>

                    {/* Prolabore Card */}
                    <div className="card stat-card-premium" style={{
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
                        borderColor: 'rgba(59, 130, 246, 0.2)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em', color: 'var(--accent-blue)' }}>PROLABORE DISPONÍVEL</p>
                            <Wallet size={14} color="var(--accent-blue)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: 'var(--accent-blue)' }}>
                                R$ {availableForProlabore.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="filters-container">
                    <div className="search-wrapper" style={{ maxWidth: '400px' }}>
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Buscar despesas..."
                            className="search-input-field"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    {['Todos', 'Operacional', 'Custos Fixos', 'Pessoal'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'transparent',
                                border: 'none',
                                borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                                color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                                fontWeight: activeTab === tab ? 600 : 400,
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Batch Actions Bar - Static */}
                {selectedExpenses.length > 0 && (
                    <div className="card stat-card-premium animate-fade-in" style={{
                        marginBottom: '1rem',
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>
                                {selectedExpenses.length} despesas selecionadas
                            </span>
                            <div style={{ height: '20px', width: '1px', background: 'var(--border)' }} />
                            <button className="btn-action-outline" onClick={() => handleBatchAction('status', 'Pago')}>
                                <Check size={16} /> Pago
                            </button>
                            <button className="btn-action-outline" onClick={() => handleBatchAction('status', 'Pendente')}>
                                <Wallet size={16} /> Pendente
                            </button>
                            <button className="btn-action-outline" onClick={() => { setBatchEditType('category'); setIsBatchEditModalOpen(true); }}>
                                <Filter size={16} /> Categoria
                            </button>
                            <button className="btn-action-outline" onClick={() => { setBatchEditType('type'); setIsBatchEditModalOpen(true); }}>
                                <List size={16} /> Tipo
                            </button>
                            <button className="btn-action-outline" onClick={() => { setBatchEditType('date'); setIsBatchEditModalOpen(true); }}>
                                <Calendar size={16} /> Data
                            </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button
                                className="btn-action-outline"
                                style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                onClick={() => handleBatchAction('delete')}
                            >
                                <Trash2 size={16} /> Excluir Selecionadas
                            </button>
                        </div>
                    </div>
                )}

                {/* Expenses Table */}
                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th className="col-check">
                                    <label className="checkbox-container">
                                        <input
                                            type="checkbox"
                                            onChange={toggleSelectAll}
                                            checked={processedExpenses.length > 0 && selectedExpenses.length === processedExpenses.length}
                                        />
                                        <span className="checkmark"></span>
                                    </label>
                                </th>
                                <th>DESCRIÇÃO</th>
                                <th>TIPO</th>
                                <th>CATEGORIA</th>
                                <th>PARCELAS</th>
                                <th>VENCIMENTO</th>
                                <th>DATA</th>
                                <th>VALOR</th>
                                <th>STATUS</th>
                                <th className="text-right-header">AÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {processedExpenses.map(expense => (
                                <tr key={expense.id} className={selectedExpenses.includes(expense.id) ? 'row-selected' : ''}>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <label className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                checked={selectedExpenses.includes(expense.id)}
                                                onChange={() => toggleSelectExpense(expense.id)}
                                            />
                                            <span className="checkmark"></span>
                                        </label>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {expense.isGrouped ? expense.displayDescription : expense.description}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="cat-sub" style={{
                                            background: expense.type === 'Operacional' ? 'rgba(59, 130, 246, 0.1)' :
                                                expense.type === 'Fixo' ? 'rgba(245, 158, 11, 0.1)' :
                                                    'rgba(16, 185, 129, 0.1)',
                                            color: expense.type === 'Operacional' ? '#3b82f6' :
                                                expense.type === 'Fixo' ? '#f59e0b' :
                                                    '#10b981'
                                        }}>
                                            {expense.type === 'Fixo' ? 'Custo Fixo' : expense.type}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="cat-sub">{expense.category}</span>
                                    </td>
                                    <td>
                                        {expense.isGrouped ? (
                                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                                {expense.currentInstallment}/{expense.totalInstallments}
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)' }}>-</span>
                                        )}
                                    </td>
                                    <td>
                                        {expense.isGrouped && expense.nextDueDate ? (
                                            <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                                                {new Date(expense.nextDueDate).toLocaleDateString('pt-BR')}
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)' }}>-</span>
                                        )}
                                    </td>
                                    <td>
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                            {new Date(expense.date).toLocaleDateString('pt-BR')}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                            R$ {expense.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${expense.status === 'Pago' ? 'status-active' : 'status-draft'}`}>
                                            {expense.status}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="actions-cell">
                                            {expense.isGrouped && (
                                                <button
                                                    className="icon-btn"
                                                    title="Ver Parcelas"
                                                    onClick={() => handleOpenInstallments(expense)}
                                                >
                                                    <List size={16} />
                                                </button>
                                            )}
                                            <button className="icon-btn" onClick={() => openEditModal(expense)}>
                                                <Edit size={16} />
                                            </button>
                                            <button className="icon-btn" onClick={() => {
                                                setExpenseToDelete(expense.id);
                                                setIsConfirmOpen(true);
                                            }}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {processedExpenses.length === 0 && (
                                <tr>
                                    <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                        Nenhuma despesa encontrada.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Add/Edit Modal */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title={editingExpense ? "Editar Despesa" : "Nova Despesa"}
                >
                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Descrição</label>
                            <input
                                type="text"
                                required
                                className="search-input-field"
                                style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--background)' }}
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Valor (R$)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    className="search-input-field"
                                    style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--background)' }}
                                    value={formData.amount || ''}
                                    onChange={e => {
                                        const val = parseFloat(e.target.value);
                                        setFormData({ ...formData, amount: isNaN(val) ? 0 : val });
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Data</label>
                                <input
                                    type="date"
                                    required
                                    className="search-input-field"
                                    style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--background)' }}
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Status</label>
                                <CustomDropdown
                                    options={[
                                        { label: 'Pago', value: 'Pago' },
                                        { label: 'Pendente', value: 'Pendente' }
                                    ]}
                                    value={formData.status || 'Pago'}
                                    onChange={(val) => setFormData({ ...formData, status: val as 'Pago' | 'Pendente' })}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Tipo de Despesa</label>
                                <CustomDropdown
                                    options={[
                                        { label: 'Operacional', value: 'Operacional' },
                                        { label: 'Custo Fixo', value: 'Fixo' },
                                        { label: 'Pessoal', value: 'Pessoal' }
                                    ]}
                                    value={formData.type || 'Operacional'}
                                    onChange={(val) => setFormData({ ...formData, type: val as any })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Categoria</label>
                                <CustomDropdown
                                    options={[
                                        { label: 'Marketing', value: 'Marketing' },
                                        { label: 'Transporte', value: 'Transporte' },
                                        { label: 'Alimentação', value: 'Alimentação' },
                                        { label: 'Manutenção', value: 'Manutenção' },
                                        { label: 'Taxas', value: 'Taxas' },
                                        { label: 'Serviços', value: 'Serviços' },
                                        { label: 'Impostos', value: 'Impostos' },
                                        { label: 'Outros', value: 'Outros' }
                                    ]}
                                    value={formData.category || 'Outros'}
                                    onChange={(val) => setFormData({ ...formData, category: val })}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <label className="checkbox-container" style={{ marginBottom: 0 }}>
                                <input
                                    type="checkbox"
                                    checked={isInstallment}
                                    onChange={(e) => setIsInstallment(e.target.checked)}
                                    disabled={!!editingExpense?.group_id} // Prevent unchecking for existing groups for safety
                                />
                                <span className="checkmark"></span>
                            </label>
                            <span
                                style={{ fontSize: '14px', cursor: 'pointer', userSelect: 'none', color: 'var(--text-primary)' }}
                                onClick={() => !editingExpense?.group_id && setIsInstallment(!isInstallment)}
                            >
                                É uma despesa parcelada?
                            </span>
                        </div>

                        {isInstallment && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Número de Parcelas</label>
                                    <input
                                        type="number"
                                        min="2"
                                        max="120"
                                        required
                                        className="search-input-field"
                                        style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--background)' }}
                                        value={installmentsCount || ''}
                                        onChange={e => {
                                            const val = parseInt(e.target.value);
                                            setInstallmentsCount(isNaN(val) ? 0 : val);
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', color: 'var(--text-muted)' }}>Frequência</label>
                                    <CustomDropdown
                                        options={[
                                            { label: 'Mensal', value: 'Mensal' },
                                            { label: 'Quinzenal', value: 'Quinzenal' }
                                        ]}
                                        value={installmentFrequency}
                                        onChange={(val) => setInstallmentFrequency(val as 'Mensal' | 'Quinzenal')}
                                    />
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                            <button
                                type="button"
                                className="btn-action-outline"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn-add-product"
                            >
                                Salvar
                            </button>
                        </div>
                    </form>
                </Modal>

                {/* Repurchase Details Modal */}
                <Modal
                    isOpen={isRepurchaseModalOpen}
                    onClose={() => setIsRepurchaseModalOpen(false)}
                    title="Detalhes da Recompra"
                    maxWidth="800px"
                >
                    <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>PRODUTO</th>
                                    <th>QTD VENDIDA</th>
                                    <th>CUSTO UN.</th>
                                    <th className="text-right-header">TOTAL</th>
                                </tr>
                            </thead>
                            <tbody>
                                {repurchaseItems.map((item, index) => (
                                    <tr key={index}>
                                        <td><span className="product-name-text">{item.name}</span></td>
                                        <td><span className="stock-count">{item.quantity}</span></td>
                                        <td><span className="stock-count">R$ {item.unitCost.toFixed(2)}</span></td>
                                        <td className="text-right-header">
                                            <span style={{ fontWeight: 700, color: '#f59e0b' }}>
                                                R$ {item.totalCost.toFixed(2)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {repurchaseItems.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>
                                            Nenhum item vendido este mês.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot>
                                <tr style={{ borderTop: '2px solid var(--border)' }}>
                                    <td colSpan={3} style={{ textAlign: 'right', padding: '1rem', fontWeight: 700 }}>TOTAL NECESSÁRIO:</td>
                                    <td className="text-right-header" style={{ padding: '1rem', fontWeight: 800, fontSize: '16px', color: '#f59e0b' }}>
                                        R$ {monthlyCOGS.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </Modal>

                {/* Installments Management Modal */}
                <Modal
                    isOpen={isInstallmentsModalOpen}
                    onClose={() => setIsInstallmentsModalOpen(false)}
                    title="Gerenciar Parcelas"
                    maxWidth="800px"
                >
                    <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '0.5rem' }}>
                                {selectedGroup?.[0]?.description.split('(')[0].trim()}
                            </h3>
                            <div style={{ display: 'flex', gap: '2rem', fontSize: '14px', color: 'var(--text-muted)' }}>
                                <span>Total: <strong>R$ {selectedGroup?.reduce((sum, e) => sum + e.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                                <span>Restante: <strong>R$ {selectedGroup?.filter(e => e.status === 'Pendente').reduce((sum, e) => sum + e.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                            </div>
                        </div>

                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>PARCELA</th>
                                    <th>VENCIMENTO</th>
                                    <th>VALOR</th>
                                    <th>STATUS</th>
                                    <th className="text-right-header">AÇÕES</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedGroup?.sort((a, b) => (a.installment_number || 0) - (b.installment_number || 0)).map((installment) => (
                                    <tr key={installment.id}>
                                        <td>
                                            <span style={{ fontWeight: 600 }}>{installment.installment_number}/{installment.installments_total}</span>
                                        </td>
                                        <td>
                                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                                {new Date(installment.date).toLocaleDateString('pt-BR')}
                                            </span>
                                        </td>
                                        <td>
                                            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                                R$ {installment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-pill ${installment.status === 'Pago' ? 'status-active' : 'status-draft'}`}>
                                                {installment.status}
                                            </span>
                                        </td>
                                        <td className="text-right-header">
                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <Switch
                                                    checked={installment.status === 'Pago'}
                                                    onChange={(checked) => handleToggleInstallmentStatus(installment, checked ? 'Pago' : 'Pendente')}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal>

                {/* Batch Edit Modal */}
                <Modal
                    isOpen={isBatchEditModalOpen}
                    onClose={() => setIsBatchEditModalOpen(false)}
                    title={`Edição em Lote: ${batchEditType === 'category' ? 'Categoria' : batchEditType === 'type' ? 'Tipo' : 'Data'}`}
                >
                    <div style={{ padding: '1rem 0' }}>
                        {batchEditType === 'category' && (
                            <CustomDropdown
                                options={[
                                    { label: 'Marketing', value: 'Marketing' },
                                    { label: 'Transporte', value: 'Transporte' },
                                    { label: 'Alimentação', value: 'Alimentação' },
                                    { label: 'Manutenção', value: 'Manutenção' },
                                    { label: 'Taxas', value: 'Taxas' },
                                    { label: 'Serviços', value: 'Serviços' },
                                    { label: 'Impostos', value: 'Impostos' },
                                    { label: 'Outros', value: 'Outros' }
                                ]}
                                value={batchEditValue}
                                onChange={setBatchEditValue}
                                placeholder="Selecione a nova categoria"
                            />
                        )}
                        {batchEditType === 'type' && (
                            <CustomDropdown
                                options={[
                                    { label: 'Operacional', value: 'Operacional' },
                                    { label: 'Custo Fixo', value: 'Fixo' },
                                    { label: 'Pessoal', value: 'Pessoal' }
                                ]}
                                value={batchEditValue}
                                onChange={setBatchEditValue}
                                placeholder="Selecione o novo tipo"
                            />
                        )}
                        {batchEditType === 'date' && (
                            <input
                                type="date"
                                className="input"
                                value={batchEditValue}
                                onChange={(e) => setBatchEditValue(e.target.value)}
                                style={{ width: '100%' }}
                            />
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                            <button className="btn-secondary" onClick={() => setIsBatchEditModalOpen(false)}>Cancelar</button>
                            <button
                                className="btn-primary"
                                onClick={() => handleBatchAction('edit', { type: batchEditType, val: batchEditValue })}
                                disabled={!batchEditValue}
                            >
                                Salvar Alterações
                            </button>
                        </div>
                    </div>
                </Modal>

                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={handleDelete}
                    title="Excluir Despesa"
                    message="Tem certeza que deseja excluir esta despesa?"
                />
            </div>
        </AppLayout >
    );
}
