export type Category = 'Cabelos' | 'Elétricos' | 'Móveis' | 'Linhas' | 'Kits';
export type Status = 'Disponível' | 'Esgotado' | 'Baixo estoque';

export interface Product {
    id: string;
    name: string;
    brand: string;
    sku: string;
    category: Category;
    subcategory: string;
    price: number;
    costPrice?: number; // Preço de custo
    originalPrice?: number;
    description: string;
    image: string;
    stock: number;
    minStock: number;
    sales30d: number;
    status: Status;
    active: boolean; // For the toggle switch
    // Dados fiscais
    ncm?: string; // Nomenclatura Comum do Mercosul
    cfop?: string; // Código Fiscal de Operações e Prestações
    unit?: string; // Unidade de medida (UN, KG, M, etc)
    weight?: number; // Peso em kg ou gramas
    coloration?: string; // Numeração da coloração
    lineType?: 'Home Care' | 'Profissional'; // Tipo de linha do produto
    showInEcommerce?: boolean; // Exibição no e-commerce
    kitItems?: { productId: string; quantity: number; }[]; // Itens do kit
}
export interface Brand {
    id: string;
    name: string;
    logo?: string;
    productCount: number;
    totalSales: number;
    revenue: number;
    growth: number;
    status: 'Ativo' | 'Inativo';
    description?: string;
    website?: string;
    contactEmail?: string;
}
export interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    document: string; // CPF or CNPJ
    type: 'PF' | 'PJ';
    status: 'Ativo' | 'Inativo';
    totalOrders: number;
    totalSpent: number;
    totalDebt?: number;
    totalOverdue?: number;
    standalone_debt?: number; // Dívida avulsa (sem pedido vinculado)
    lastOrderDate?: string;
    address: {
        street: string;
        number: string;
        complement?: string;
        neighborhood: string;
        city: string;
        state: string;
        zipCode: string;
    };
    avatar?: string;
    createdAt?: string;
    active: boolean;
}
export interface OrderItem {
    id?: string;
    order_id?: string;
    product_id: string;
    quantity: number;
    price: number;
    product?: Product;
}

export interface Order {
    id: string;
    customer_id: string;
    date: string;
    status: string;
    payment_method: string;
    payment_status: string;
    channel?: 'Física' | 'E-commerce';
    subtotal: number;
    total: number;
    installments: number;
    amount_paid: number;
    installments_paid: number;
    next_due_date?: string | null;
    notes?: string;
    customer?: Customer;
    items?: OrderItem[];
}

export interface Expense {
    id: string;
    description: string;
    amount: number;
    date: string;
    category: string;
    type: 'Operacional' | 'Fixo' | 'Pessoal';
    status: 'Pago' | 'Pendente';
    installments_total?: number;
    installment_number?: number;
    group_id?: string;
    installment_frequency?: 'Mensal' | 'Quinzenal';
    created_at?: string;
}

export interface CustomerPayment {
    id: string;
    customer_id: string;
    order_id?: string | null;
    installment_number?: number | null;
    amount: number;
    payment_date: string;
    payment_method: string;
    notes?: string;
    created_at?: string;
    updated_at?: string;
    order?: Order; // Para incluir dados do pedido quando necessário
}
