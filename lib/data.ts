import { Product, Brand, Customer } from './types';

export const initialCustomers: Customer[] = [
    {
        id: '1',
        name: 'Ana Silva',
        email: 'ana.silva@email.com',
        phone: '(11) 98765-4321',
        document: '123.456.789-00',
        type: 'PF',
        status: 'Ativo',
        totalOrders: 12,
        totalSpent: 2450.80,
        lastOrderDate: '2025-12-20',
        address: {
            street: 'Rua das Flores',
            number: '123',
            neighborhood: 'Jardim Paulista',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567'
        },
        avatar: 'https://i.pravatar.cc/150?u=ana',
        createdAt: '2025-01-15',
        active: true
    },
    {
        id: '2',
        name: 'Beleza Pura Ltda',
        email: 'contato@belezapura.com.br',
        phone: '(11) 3344-5566',
        document: '12.345.678/0001-99',
        type: 'PJ',
        status: 'Ativo',
        totalOrders: 45,
        totalSpent: 15780.50,
        lastOrderDate: '2025-12-25',
        address: {
            street: 'Av. Brasil',
            number: '1500',
            complement: 'Sala 201',
            neighborhood: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01000-000'
        },
        avatar: 'https://i.pravatar.cc/150?u=beleza',
        createdAt: '2024-11-10',
        active: true
    },
    {
        id: '3',
        name: 'Carlos Oliveira',
        email: 'carlos.o@gmail.com',
        phone: '(21) 99887-7665',
        document: '987.654.321-11',
        type: 'PF',
        status: 'Inativo',
        totalOrders: 2,
        totalSpent: 350.00,
        lastOrderDate: '2025-05-12',
        address: {
            street: 'Rua Copacabana',
            number: '45',
            neighborhood: 'Copacabana',
            city: 'Rio de Janeiro',
            state: 'RJ',
            zipCode: '22000-000'
        },
        avatar: 'https://i.pravatar.cc/150?u=carlos',
        createdAt: '2025-03-20',
        active: false
    }
];

export const initialProducts: Product[] = [
    {
        id: '1',
        name: 'Secador Lizze Extreme',
        brand: 'Lizze',
        sku: 'LIZ-EXT-001',
        category: 'Elétricos',
        subcategory: 'Secadores',
        price: 450.00,
        originalPrice: 499.90,
        description: 'Secador profissional de alta potência.',
        image: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?q=80&w=100&auto=format&fit=crop',
        stock: 45,
        minStock: 10,
        sales30d: 120,
        status: 'Disponível',
        active: true
    },
    {
        id: '2',
        name: 'Shampoo Hidratante',
        brand: 'Natylle',
        sku: 'NAT-SHA-001',
        category: 'Cabelos',
        subcategory: 'Shampoos',
        price: 89.90,
        description: 'Hidratação profunda para cabelos secos.',
        image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=100&auto=format&fit=crop',
        stock: 120,
        minStock: 10,
        sales30d: 85,
        status: 'Disponível',
        active: true
    },
    {
        id: '3',
        name: 'Máscara Reconstrutora',
        brand: 'Dejavu',
        sku: 'DEJ-MAS-001',
        category: 'Cabelos',
        subcategory: 'Máscaras',
        price: 129.90,
        description: 'Reconstrução total dos fios.',
        image: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=100&auto=format&fit=crop',
        stock: 30,
        minStock: 10,
        sales30d: 64,
        status: 'Disponível',
        active: true
    },
    {
        id: '4',
        name: 'Kit Esmaltes Gel',
        brand: 'Vyz',
        sku: 'VYZ-KIT-001',
        category: 'Linhas',
        subcategory: 'Esmaltes',
        price: 159.90,
        description: 'Cores vibrantes e duradouras.',
        image: 'https://images.unsplash.com/photo-1632515989448-6a7527625105?q=80&w=100&auto=format&fit=crop',
        stock: 0,
        minStock: 10,
        sales30d: 42,
        status: 'Esgotado',
        active: false
    },
    {
        id: '5',
        name: 'Prancha Nano Titanium',
        brand: 'Lizze',
        sku: 'LIZ-PRA-001',
        category: 'Elétricos',
        subcategory: 'Pranchas',
        price: 399.90,
        description: 'Alisamento perfeito em menos passadas.',
        image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=100&auto=format&fit=crop',
        stock: 15,
        minStock: 10,
        sales30d: 98,
        status: 'Disponível',
        active: true
    },
    {
        id: '6',
        name: 'Óleo Reparador',
        brand: 'Due',
        sku: 'DUE-OLE-001',
        category: 'Cabelos',
        subcategory: 'Finalizadores',
        price: 49.90,
        description: 'Brilho e maciez instantâneos.',
        image: 'https://images.unsplash.com/photo-1590159931297-c3699d474be1?q=80&w=100&auto=format&fit=crop',
        stock: 200,
        minStock: 10,
        sales30d: 156,
        status: 'Disponível',
        active: true
    },
    {
        id: '7',
        name: 'Produto Sem Imagem Teste',
        brand: 'ArtBelle',
        sku: 'ART-CAD-001',
        category: 'Móveis',
        subcategory: 'Cadeiras',
        price: 199.90,
        description: 'Cadeira confortável para salão.',
        image: '', // Intentionally empty to test placeholder
        stock: 5,
        minStock: 10,
        sales30d: 0,
        status: 'Baixo estoque',
        active: false
    }
];

export const initialBrands: Brand[] = [
    {
        id: '1',
        name: 'Lizze',
        logo: 'https://ui-avatars.com/api/?name=Lizze&background=0D8ABC&color=fff',
        productCount: 45,
        totalSales: 1250,
        revenue: 562500.00,
        growth: 12.5,
        status: 'Ativo'
    },
    {
        id: '2',
        name: 'Natylle',
        logo: 'https://ui-avatars.com/api/?name=Natylle&background=22c55e&color=fff',
        productCount: 28,
        totalSales: 840,
        revenue: 75516.00,
        growth: 8.2,
        status: 'Ativo'
    },
    {
        id: '3',
        name: 'Dejavu',
        logo: 'https://ui-avatars.com/api/?name=Dejavu&background=ef4444&color=fff',
        productCount: 15,
        totalSales: 420,
        revenue: 54558.00,
        growth: -2.4,
        status: 'Ativo'
    },
    {
        id: '4',
        name: 'Vyz',
        logo: 'https://ui-avatars.com/api/?name=Vyz&background=3b82f6&color=fff',
        productCount: 12,
        totalSales: 310,
        revenue: 49569.00,
        growth: 15.8,
        status: 'Ativo'
    },
    {
        id: '5',
        name: 'Due',
        logo: 'https://ui-avatars.com/api/?name=Due&background=a855f7&color=fff',
        productCount: 8,
        totalSales: 156,
        revenue: 7784.40,
        growth: 5.1,
        status: 'Ativo'
    }
];
