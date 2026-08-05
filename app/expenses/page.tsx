"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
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
    Check,
    MoreVertical,
    Zap,
    ChevronDown
} from 'lucide-react';
import { expenseService } from '@/lib/services/expenseService';
import { orderService } from '@/lib/services/orderService';
import { paymentService } from '@/lib/services/paymentService';
import { Expense, Order, CustomerPayment } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { Input } from '@/components/ui/Input';
import { DatePicker } from '@/components/ui/DatePicker';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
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

    // Ref & Animation state for Toolbar Actions & Tabs
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const todosTabRef = useRef<HTMLButtonElement>(null);
    const operacionalTabRef = useRef<HTMLButtonElement>(null);
    const fixosTabRef = useRef<HTMLButtonElement>(null);
    const pessoalTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        let targetBtn = todosTabRef.current;
        if (activeTab === 'Operacional') targetBtn = operacionalTabRef.current;
        if (activeTab === 'Custos Fixos') targetBtn = fixosTabRef.current;
        if (activeTab === 'Pessoal') targetBtn = pessoalTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab, expenses.length]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Row Menu Portal State
    const [rowMenu, setRowMenu] = useState<{ expense: any; top: number; left: number } | null>(null);

    useEffect(() => {
        if (!rowMenu) return;
        const handleCloseMenu = () => setRowMenu(null);
        window.addEventListener('click', handleCloseMenu);
        window.addEventListener('scroll', handleCloseMenu, true);
        return () => {
            window.removeEventListener('click', handleCloseMenu);
            window.removeEventListener('scroll', handleCloseMenu, true);
        };
    }, [rowMenu]);

    const handleOpenRowMenu = (expense: any, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setRowMenu({
            expense,
            top: rect.bottom + 4,
            left: Math.max(10, rect.right - 160)
        });
    };

    // Installments Modal State
    const [isInstallmentsModalOpen, setIsInstallmentsModalOpen] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<Expense[] | null>(null);

    // Batch Actions State
    const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);
    const [isBatchEditModalOpen, setIsBatchEditModalOpen] = useState(false);
    const [batchEditType, setBatchEditType] = useState<'category' | 'type' | 'date' | null>(null);
    const [batchEditValue, setBatchEditValue] = useState('');

    // Toasts & Confirm Modal (substitui alert()/confirm() nativos)
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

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
            showToast('Erro ao atualizar status da parcela.', 'error');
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
            showToast('Erro ao salvar despesa.', 'error');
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
                showToast('Erro ao excluir despesa.', 'error');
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
            setConfirmState({
                isOpen: true,
                title: 'Excluir Despesas',
                message: `Tem certeza que deseja excluir ${selectedExpenses.length} despesas?`,
                onConfirm: async () => {
                    try {
                        await Promise.all(selectedExpenses.map(id => expenseService.delete(id)));
                        await loadData();
                        setSelectedExpenses([]);
                    } catch (error) {
                        console.error(error);
                        showToast('Erro ao excluir despesas.', 'error');
                    }
                }
            });
        } else if (action === 'status') {
            try {
                await Promise.all(selectedExpenses.map(id => expenseService.update(id, { status: value })));
                await loadData();
                setSelectedExpenses([]);
            } catch (error) {
                console.error(error);
                showToast('Erro ao atualizar status.', 'error');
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
                showToast('Erro ao editar despesas.', 'error');
            }
        }
    };

    if (isLoading) return <AppLayout><LoadingBar /></AppLayout>;

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* KPI Metric Strip */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '16px',
                    padding: '1.1rem 1.5rem',
                    marginBottom: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: '1.25rem',
                    alignItems: 'center'
                }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>FATURAMENTO (MÊS)</span>
                            <TrendingUp size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                R$ {monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>RECEBIMENTOS (MÊS)</span>
                            <DollarSign size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-green)' }}>
                                R$ {monthlyReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>A PAGAR (TOTAL)</span>
                            <TrendingDown size={14} color="var(--accent-red)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-red)' }}>
                                R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div
                        style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }}
                        onClick={() => setIsRepurchaseModalOpen(true)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>RECOMPRA PRODUTOS</span>
                            <RefreshCw size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: availableForRecompra < monthlyCOGS ? 'var(--accent-red)' : '#f59e0b' }}>
                                R$ {availableForRecompra.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => setActiveTab('Pessoal')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>PROLABORE DISPONÍVEL</span>
                            <Wallet size={14} color="var(--accent-blue)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-blue)' }}>
                                R$ {availableForProlabore.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Unified Toolbar Row */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1.25rem'
                }}>
                    {/* Left: Tab Selector with Animated Orange Indicator */}
                    <div style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        backgroundColor: 'transparent',
                        paddingBottom: '2px'
                    }}>
                        <button
                            ref={todosTabRef}
                            onClick={() => setActiveTab('Todos')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'Todos' ? 500 : 400,
                                color: activeTab === 'Todos' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Todos ({expenses.length})
                        </button>
                        <button
                            ref={operacionalTabRef}
                            onClick={() => setActiveTab('Operacional')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'Operacional' ? 500 : 400,
                                color: activeTab === 'Operacional' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Operacional
                        </button>
                        <button
                            ref={fixosTabRef}
                            onClick={() => setActiveTab('Custos Fixos')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'Custos Fixos' ? 500 : 400,
                                color: activeTab === 'Custos Fixos' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Custos Fixos
                        </button>
                        <button
                            ref={pessoalTabRef}
                            onClick={() => setActiveTab('Pessoal')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'Pessoal' ? 500 : 400,
                                color: activeTab === 'Pessoal' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Pessoal
                        </button>

                        {/* Animated Orange Tab Indicator */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                left: `${indicatorStyle.left}px`,
                                width: `${indicatorStyle.width}px`,
                                height: '2px',
                                backgroundColor: '#f97316',
                                borderRadius: '2px',
                                transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                        />
                    </div>

                    {/* Center: Search Field */}
                    <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar despesas por descrição ou categoria..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-field"
                        />
                    </div>

                    {/* Right: Actions Dropdown + New Expense Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                        {/* Orange Actions Dropdown */}
                        <div ref={actionsRef} style={{ position: 'relative' }}>
                            <button
                                onClick={() => setIsActionsOpen(!isActionsOpen)}
                                style={{
                                    backgroundColor: 'transparent',
                                    color: '#ffffff',
                                    border: '1px solid #f97316',
                                    borderRadius: '10px',
                                    height: '42px',
                                    padding: '0 1.1rem',
                                    fontSize: '13.5px',
                                    fontWeight: 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.08)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <Zap size={16} color="#f97316" />
                                <span>Ações</span>
                                <ChevronDown size={14} color="#ffffff" style={{ transform: isActionsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                            </button>

                            {isActionsOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: 'calc(100% + 6px)',
                                    right: 0,
                                    backgroundColor: '#18181b',
                                    borderRadius: '12px',
                                    padding: '6px',
                                    minWidth: '160px',
                                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                                    zIndex: 100,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '2px'
                                }}>
                                    <button
                                        onClick={() => setIsActionsOpen(false)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            width: '100%',
                                            padding: '8px 12px',
                                            background: 'none',
                                            border: 'none',
                                            borderRadius: '8px',
                                            color: 'var(--text-primary)',
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Download size={15} color="var(--text-muted)" />
                                        <span>Exportar</span>
                                    </button>
                                </div>
                            )}
                        </div>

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
                                        <div className="actions-cell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.65rem' }}>
                                            <div title={expense.status === 'Pago' ? 'Marcar como Pendente' : 'Marcar como Pago'}>
                                                <Switch
                                                    checked={expense.status === 'Pago'}
                                                    onChange={(checked) => handleToggleInstallmentStatus(expense, checked ? 'Pago' : 'Pendente')}
                                                />
                                            </div>
                                            <button
                                                className="icon-btn"
                                                title="Mais opções"
                                                onClick={(e) => handleOpenRowMenu(expense, e)}
                                            >
                                                <MoreVertical size={16} color="var(--text-muted)" />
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

                {/* Row Actions Portal Menu */}
                {rowMenu && typeof document !== 'undefined' && createPortal(
                    <div
                        className="modal-backdrop-animate-in"
                        style={{
                            position: 'fixed',
                            top: `${rowMenu.top}px`,
                            left: `${rowMenu.left}px`,
                            backgroundColor: '#18181b',
                            borderRadius: '12px',
                            padding: '6px',
                            minWidth: '160px',
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                            border: 'none',
                            zIndex: 99999,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {rowMenu.expense.isGrouped && (
                            <button
                                onClick={() => {
                                    const exp = rowMenu.expense;
                                    setRowMenu(null);
                                    handleOpenInstallments(exp);
                                }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    width: '100%',
                                    padding: '8px 12px',
                                    background: 'none',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: 'var(--text-primary)',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    textAlign: 'left'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <List size={15} color="#f97316" />
                                <span>Ver Parcelas</span>
                            </button>
                        )}

                        <button
                            onClick={() => {
                                const exp = rowMenu.expense;
                                setRowMenu(null);
                                openEditModal(exp);
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                width: '100%',
                                padding: '8px 12px',
                                background: 'none',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                cursor: 'pointer',
                                textAlign: 'left'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <Edit size={15} color="#f97316" />
                            <span>Editar Despesa</span>
                        </button>

                        <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />

                        <button
                            onClick={() => {
                                const exp = rowMenu.expense;
                                setRowMenu(null);
                                setExpenseToDelete(exp.id);
                                setIsConfirmOpen(true);
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                width: '100%',
                                padding: '8px 12px',
                                background: 'none',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#ef4444',
                                fontSize: '13px',
                                cursor: 'pointer',
                                textAlign: 'left'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <Trash2 size={15} color="#ef4444" />
                            <span>Excluir</span>
                        </button>
                    </div>,
                    document.body
                )}

                {/* Add/Edit Modal */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title={editingExpense ? "Editar Despesa" : "Nova Despesa"}
                >
                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <Input
                            label="Descrição"
                            type="text"
                            required
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <Input
                                label="Valor (R$)"
                                type="number"
                                step="0.01"
                                required
                                value={formData.amount || ''}
                                onChange={e => {
                                    const val = parseFloat(e.target.value);
                                    setFormData({ ...formData, amount: isNaN(val) ? 0 : val });
                                }}
                            />
                            <DatePicker
                                label="Data"
                                required
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                            />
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
                                <Input
                                    label="Número de Parcelas"
                                    type="number"
                                    min="2"
                                    max="120"
                                    required
                                    value={installmentsCount || ''}
                                    onChange={e => {
                                        const val = parseInt(e.target.value);
                                        setInstallmentsCount(isNaN(val) ? 0 : val);
                                    }}
                                />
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

                <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={confirmState.onConfirm}
                    title={confirmState.title}
                    message={confirmState.message}
                />
            </div>
        </AppLayout >
    );
}
