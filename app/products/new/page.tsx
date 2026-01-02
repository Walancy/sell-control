"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { Product } from '@/lib/types';
import {
    ChevronLeft,
    DollarSign,
    Image as ImageIcon,
    Save,
    Settings,
    Layout,
    Plus,
    Check,
    Pencil,
    FileText,
    X
} from 'lucide-react';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ImageCropper } from '@/components/products/ImageCropper';
import { LoadingBar } from '@/components/ui/LoadingBar';

function NewProductContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialBrand = searchParams.get('brand') || '';

    const [activeTab, setActiveTab] = useState<'config' | 'precos' | 'fiscal'>('config');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Crop State
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setIsCropModalOpen(true);
            e.target.value = ''; // Allow selecting same file
        }
    };

    const handleCropComplete = (croppedImage: string) => {
        setProduct(prev => ({ ...prev, image: croppedImage }));
        setIsCropModalOpen(false);
        setSelectedFile(null);
    };

    const [product, setProduct] = useState<Omit<Product, 'id'>>({
        name: '',
        brand: initialBrand,
        sku: '',
        category: 'Cabelos',
        subcategory: '',
        price: 0,
        costPrice: 0,
        originalPrice: 0,
        description: '',
        image: '',
        stock: 0,
        minStock: 10,
        sales30d: 0,
        status: 'Baixo estoque',
        active: true,
        // Dados fiscais - Padrão para Paraná
        ncm: '',
        cfop: '5102', // Venda dentro do estado (Paraná)
        unit: 'UN', // Unidade padrão
        coloration: ''
    });



    // Coloration State
    const [colorations, setColorations] = useState<string[]>([]);
    const [currentColoration, setCurrentColoration] = useState('');

    const [selectedState, setSelectedState] = useState('PR'); // Estado padrão: Paraná

    // Atualizar CFOP quando o estado mudar
    const handleStateChange = (state: string) => {
        setSelectedState(state);
        // Manter o CFOP atual se já foi customizado, senão usar o padrão do estado
        if (product.cfop === '5102' || product.cfop === '6102') {
            setProduct(prev => ({ ...prev, cfop: state === 'PR' ? '5102' : '6102' }));
        }
    };

    const [isHovered, setIsHovered] = useState(false);
    const [costPrice, setCostPrice] = useState(0);
    const [taxes, setTaxes] = useState({
        icms: 0,
        ipi: 0,
        pis: 0,
        cofins: 0,
        others: 0
    });

    const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);

    useEffect(() => {
        async function loadBrands() {
            try {
                const { brandService } = await import('@/lib/services/brandService');
                const data = await brandService.getAll();
                setBrands(data);
            } catch (error) {
                console.error('Erro ao carregar marcas:', error);
            }
        }
        loadBrands();
    }, []);

    const handleCreateBrand = async () => {
        const name = prompt('Nome da nova marca:');
        if (name) {
            try {
                const { brandService } = await import('@/lib/services/brandService');
                const newBrand = await brandService.create({
                    name,
                    status: 'Ativo',
                    productCount: 0,
                    totalSales: 0,
                    revenue: 0,
                    growth: 0
                });
                setBrands(prev => [...prev, newBrand]);
                setProduct(prev => ({ ...prev, brand: newBrand.name }));
            } catch (error) {
                console.error('Erro ao criar marca:', error);
                alert('Erro ao criar marca.');
            }
        }
    };

    // Mapeamento de subcategorias por categoria
    const subcategoriesByCategory: Record<string, { label: string; value: string }[]> = {
        'Cabelos': [
            { label: 'Matizadores', value: 'Matizadores' },
            { label: 'Progressivas', value: 'Progressivas' },
            { label: 'Tratamentos', value: 'Tratamentos' },
            { label: 'Lavatório', value: 'Lavatório' },
            { label: 'Home Care', value: 'Home Care' },
            { label: 'Finalizadores', value: 'Finalizadores' },
            { label: 'Shampoos', value: 'Shampoos' },
            { label: 'Condicionadores', value: 'Condicionadores' },
            { label: 'Máscaras', value: 'Máscaras' },
            { label: 'Coloração', value: 'Coloração' },
            { label: 'Tonalizante', value: 'Tonalizante' },
            { label: 'Descolorantes', value: 'Descolorantes' },
            { label: 'Tônicos', value: 'Tônicos' },
            { label: 'Ampolas', value: 'Ampolas' },
            { label: 'Óleos Capilares', value: 'Óleos Capilares' }
        ],
        'Elétricos': [
            { label: 'Secadores', value: 'Secadores' },
            { label: 'Pranchas', value: 'Pranchas' },
            { label: 'Babyliss', value: 'Babyliss' },
            { label: 'Modeladores', value: 'Modeladores' },
            { label: 'Chapinhas', value: 'Chapinhas' },
            { label: 'Escovas Rotativas', value: 'Escovas Rotativas' },
            { label: 'Difusores', value: 'Difusores' }
        ],
        'Móveis': [
            { label: 'Cadeiras', value: 'Cadeiras' },
            { label: 'Lavatórios', value: 'Lavatórios' },
            { label: 'Espelhos', value: 'Espelhos' },
            { label: 'Carrinhos', value: 'Carrinhos' },
            { label: 'Bancadas', value: 'Bancadas' },
            { label: 'Poltronas', value: 'Poltronas' },
            { label: 'Armários', value: 'Armários' }
        ],
        'Linhas': [
            { label: 'Esmaltes', value: 'Esmaltes' },
            { label: 'Bases', value: 'Bases' },
            { label: 'Removedores', value: 'Removedores' },
            { label: 'Alicates', value: 'Alicates' },
            { label: 'Lixas', value: 'Lixas' },
            { label: 'Palitos', value: 'Palitos' },
            { label: 'Adesivos', value: 'Adesivos' },
            { label: 'Gel', value: 'Gel' },
            { label: 'Acrílico', value: 'Acrílico' }
        ]
    };

    // Obter subcategorias filtradas pela categoria selecionada
    const getFilteredSubcategories = () => {
        return subcategoriesByCategory[product.category] || [];
    };

    // Resetar subcategoria quando a categoria mudar
    const handleCategoryChange = (newCategory: string) => {
        setProduct(prev => ({
            ...prev,
            category: newCategory as any,
            subcategory: '' // Limpar subcategoria ao trocar categoria
        }));
    };

    const handleSave = async () => {
        try {
            if (!product.name || !product.brand || !product.price) {
                alert('Por favor, preencha os campos obrigatórios (Nome, Marca, Preço).');
                return;
            }

            // Import dynamically to avoid circular dependencies if any, or just standard import
            const { productService } = await import('@/lib/services/productService');

            if (colorations.length > 0 && product.category === 'Cabelos' && (product.subcategory === 'Coloração' || product.subcategory === 'Tonalizante')) {
                const productsToCreate = colorations.map(color => ({
                    ...product,
                    coloration: color,
                    name: product.name // Keep original name
                }));
                await Promise.all(productsToCreate.map(p => productService.create(p)));
            } else {
                await productService.create(product);
            }

            alert('Produto(s) criado(s) com sucesso!');
            router.push('/products');
        } catch (error: any) {
            console.error('Erro ao criar produto:', error);
            console.error('Detalhes do erro:', JSON.stringify(error, null, 2));
            if (error.message) console.error('Mensagem:', error.message);
            if (error.details) console.error('Detalhes:', error.details);
            if (error.hint) console.error('Dica:', error.hint);
            alert(`Erro ao criar produto: ${error.message || 'Erro desconhecido'}`);
        }
    };

    return (
        <div className="product-details-page">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <button
                        onClick={() => router.back()}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '4px'
                        }}
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                            <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                                {product.name || 'Novo Produto'}
                            </h1>
                            <span style={{
                                backgroundColor: product.status === 'Disponível' ? 'rgba(34, 197, 94, 0.1)' :
                                    product.status === 'Baixo estoque' ? 'rgba(245, 158, 11, 0.1)' :
                                        product.status === 'Esgotado' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(102, 102, 102, 0.1)',
                                color: product.status === 'Disponível' ? 'var(--accent-green)' :
                                    product.status === 'Baixo estoque' ? '#f59e0b' :
                                        product.status === 'Esgotado' ? 'var(--accent-red)' : 'var(--text-muted)',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 700
                            }}>
                                {product.status}
                            </span>
                        </div>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                            {product.sku ? `SKU: ${product.sku}` : 'Preencha as informações básicas'}
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        border: '1px solid var(--border)',
                        marginRight: '0.5rem'
                    }}>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: product.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                            {product.active ? 'Habilitado' : 'Desabilitado'}
                        </span>
                        <button
                            onClick={() => setProduct(prev => ({ ...prev, active: !prev.active }))}
                            style={{
                                width: '36px',
                                height: '20px',
                                borderRadius: '10px',
                                background: product.active ? 'var(--accent-green)' : 'var(--border)',
                                border: 'none',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                        >
                            <div style={{
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%',
                                background: 'white',
                                position: 'absolute',
                                top: '3px',
                                left: product.active ? '19px' : '3px',
                                transition: 'all 0.3s ease'
                            }} />
                        </button>
                    </div>
                    <button onClick={handleSave} className="btn-add-product" style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}>
                        <Save size={18} /> Criar Produto
                    </button>
                </div>
            </div>

            {/* Status Bar Card */}
            <div className="card" style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '1rem 1.5rem',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '2rem'
            }}>
                <div style={{ position: 'relative', flex: '0 0 64px', height: '64px' }}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        style={{ display: 'none' }}
                    />
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                        style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: '1px solid var(--border)',
                            cursor: 'pointer',
                            position: 'relative',
                            backgroundColor: 'rgba(255,255,255,0.02)'
                        }}
                    >
                        {product.image ? (
                            <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                <ImageIcon size={24} />
                            </div>
                        )}
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: 'rgba(0,0,0,0.4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: isHovered ? 1 : 0,
                            transition: 'opacity 0.2s',
                            color: 'white'
                        }} className="image-hover-overlay">
                            <Pencil size={16} />
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1, display: 'flex', gap: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                        <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>SKU</label>
                        <input
                            className="input"
                            value={product.sku}
                            onChange={(e) => setProduct(prev => ({ ...prev, sku: e.target.value }))}
                            placeholder="Ex: LIZ-EXT-001"
                            style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>Estoque Inicial</label>
                        <input
                            className="input"
                            type="number"
                            value={product.stock}
                            onChange={(e) => {
                                const newStock = parseInt(e.target.value) || 0;
                                const minStock = product.minStock || 10;
                                let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                if (newStock === 0) newStatus = 'Esgotado';
                                else if (newStock < minStock) newStatus = 'Baixo estoque';

                                setProduct(prev => ({ ...prev, stock: newStock, status: newStatus }));
                            }}
                            style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>Mínimo</label>
                        <input
                            className="input"
                            type="number"
                            value={product.minStock}
                            onChange={(e) => {
                                const newMinStock = parseInt(e.target.value) || 0;
                                const stock = product.stock;
                                let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                if (stock === 0) newStatus = 'Esgotado';
                                else if (stock < newMinStock) newStatus = 'Baixo estoque';

                                setProduct(prev => ({ ...prev, minStock: newMinStock, status: newStatus }));
                            }}
                            style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                        />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ display: 'flex', gap: '2.5rem', borderBottom: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                <button onClick={() => setActiveTab('config')} className={`tab-button ${activeTab === 'config' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Settings size={18} /> Informações Básicas
                </button>
                <button onClick={() => setActiveTab('precos')} className={`tab-button ${activeTab === 'precos' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <DollarSign size={18} /> Preços e Custos
                </button>
                <button onClick={() => setActiveTab('fiscal')} className={`tab-button ${activeTab === 'fiscal' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={18} /> Dados Fiscais
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'config' && (
                    <div className="animate-fade-in">
                        <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <div style={{ color: 'var(--text-muted)' }}><Settings size={20} /></div>
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Configuração Geral</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <div>
                                    <label className="label">Nome do Produto</label>
                                    <input
                                        className="input"
                                        value={product.name}
                                        onChange={(e) => setProduct(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="Digite o nome do produto..."
                                        style={{ width: '100%' }}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <CustomDropdown
                                            label="Marca"
                                            value={product.brand}
                                            onChange={(val) => setProduct(prev => ({ ...prev, brand: val }))}
                                            options={brands.map(b => ({ label: b.name, value: b.name }))}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label className="label">SKU</label>
                                        <input
                                            className="input"
                                            value={product.sku}
                                            onChange={(e) => setProduct(prev => ({ ...prev, sku: e.target.value }))}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <CustomDropdown
                                            label="Categoria"
                                            value={product.category}
                                            onChange={handleCategoryChange}
                                            options={[
                                                { label: 'Cabelos', value: 'Cabelos' },
                                                { label: 'Elétricos', value: 'Elétricos' },
                                                { label: 'Móveis', value: 'Móveis' },
                                                { label: 'Linhas', value: 'Linhas' }
                                            ]}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <CustomDropdown
                                            label="Subcategoria"
                                            value={product.subcategory}
                                            onChange={(val) => setProduct(prev => ({ ...prev, subcategory: val }))}
                                            options={getFilteredSubcategories()}
                                            placeholder={product.category ? 'Selecione uma subcategoria...' : 'Selecione uma categoria primeiro'}
                                            searchable={true}
                                        />
                                    </div>
                                    {product.category === 'Cabelos' && (product.subcategory === 'Coloração' || product.subcategory === 'Tonalizante') && (
                                        <div className="animate-fade-in" style={{ width: '200px' }}>
                                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>Numeração</label>
                                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                                <input
                                                    className="input"
                                                    value={currentColoration}
                                                    onChange={(e) => setCurrentColoration(e.target.value)}
                                                    placeholder="Ex: 7.1"
                                                    style={{ width: '100%' }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            if (currentColoration.trim()) {
                                                                setColorations(prev => [...prev, currentColoration.trim()]);
                                                                setCurrentColoration('');
                                                            }
                                                        }
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (currentColoration.trim()) {
                                                            setColorations(prev => [...prev, currentColoration.trim()]);
                                                            setCurrentColoration('');
                                                        }
                                                    }}
                                                    className="btn-secondary"
                                                    style={{ padding: '0 1rem' }}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {colorations.map((color, index) => (
                                                    <div key={index} style={{
                                                        background: 'rgba(255,255,255,0.1)',
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        fontSize: '12px'
                                                    }}>
                                                        <span>{color}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setColorations(prev => prev.filter((_, i) => i !== index))}
                                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, display: 'flex' }}
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="label">Descrição</label>
                                    <textarea
                                        className="input"
                                        value={product.description}
                                        onChange={(e) => setProduct(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Descreva as principais características do produto..."
                                        style={{ width: '100%', minHeight: '120px', resize: 'vertical' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'precos' && (
                    <div className="animate-fade-in">
                        <div className="card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Definição de Preços</h3>

                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lucro Estimado:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700, color: (product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)) > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                                            R$ {(product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Margem:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#3b82f6' }}>
                                            {product.price > 0 ? ((product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)) / product.price * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '0'}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                                <div>
                                    <label className="label">Preço de Venda (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            value={product.price || ''}
                                            onChange={(e) => setProduct(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">Custo do Produto</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            value={product.costPrice || ''}
                                            onChange={(e) => setProduct(prev => ({ ...prev, costPrice: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0,00"
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginTop: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Custos Adicionais & Taxas</h3>

                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Impostos:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700 }}>
                                            {(taxes.icms + taxes.ipi + taxes.pis + taxes.cofins).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%
                                        </span>
                                    </div>
                                    <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Valor Total:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700 }}>
                                            R$ {(product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100 + taxes.others).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.5rem' }}>
                                <div>
                                    <label className="label">ICMS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        value={taxes.icms || ''}
                                        onChange={(e) => setTaxes(prev => ({ ...prev, icms: parseFloat(e.target.value) || 0 }))}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">IPI (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        value={taxes.ipi || ''}
                                        onChange={(e) => setTaxes(prev => ({ ...prev, ipi: parseFloat(e.target.value) || 0 }))}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">PIS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        value={taxes.pis || ''}
                                        onChange={(e) => setTaxes(prev => ({ ...prev, pis: parseFloat(e.target.value) || 0 }))}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">COFINS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        value={taxes.cofins || ''}
                                        onChange={(e) => setTaxes(prev => ({ ...prev, cofins: parseFloat(e.target.value) || 0 }))}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">Outros (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '12px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            value={taxes.others || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, others: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0"
                                            style={{ width: '100%', paddingLeft: '30px', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'fiscal' && (
                    <div className="animate-fade-in">
                        <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <div style={{ color: 'var(--text-muted)' }}><FileText size={20} /></div>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações Fiscais</h3>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Dados necessários para emissão de Nota Fiscal Eletrônica (NF-e)</p>
                                </div>
                                <div style={{ minWidth: '140px' }}>
                                    <CustomDropdown
                                        label="Estado"
                                        value={selectedState}
                                        onChange={handleStateChange}
                                        searchable={true}
                                        options={[
                                            { label: 'Acre (AC)', value: 'AC' },
                                            { label: 'Alagoas (AL)', value: 'AL' },
                                            { label: 'Amapá (AP)', value: 'AP' },
                                            { label: 'Amazonas (AM)', value: 'AM' },
                                            { label: 'Bahia (BA)', value: 'BA' },
                                            { label: 'Ceará (CE)', value: 'CE' },
                                            { label: 'Distrito Federal (DF)', value: 'DF' },
                                            { label: 'Espírito Santo (ES)', value: 'ES' },
                                            { label: 'Goiás (GO)', value: 'GO' },
                                            { label: 'Maranhão (MA)', value: 'MA' },
                                            { label: 'Mato Grosso (MT)', value: 'MT' },
                                            { label: 'Mato Grosso do Sul (MS)', value: 'MS' },
                                            { label: 'Minas Gerais (MG)', value: 'MG' },
                                            { label: 'Pará (PA)', value: 'PA' },
                                            { label: 'Paraíba (PB)', value: 'PB' },
                                            { label: 'Paraná (PR)', value: 'PR' },
                                            { label: 'Pernambuco (PE)', value: 'PE' },
                                            { label: 'Piauí (PI)', value: 'PI' },
                                            { label: 'Rio de Janeiro (RJ)', value: 'RJ' },
                                            { label: 'Rio Grande do Norte (RN)', value: 'RN' },
                                            { label: 'Rio Grande do Sul (RS)', value: 'RS' },
                                            { label: 'Rondônia (RO)', value: 'RO' },
                                            { label: 'Roraima (RR)', value: 'RR' },
                                            { label: 'Santa Catarina (SC)', value: 'SC' },
                                            { label: 'São Paulo (SP)', value: 'SP' },
                                            { label: 'Sergipe (SE)', value: 'SE' },
                                            { label: 'Tocantins (TO)', value: 'TO' }
                                        ]}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                                <div>
                                    <label className="label">NCM (Nomenclatura Comum do Mercosul)</label>
                                    <input
                                        className="input"
                                        value={product.ncm || ''}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                                            setProduct(prev => ({ ...prev, ncm: value }));
                                        }}
                                        placeholder="00000000"
                                        maxLength={8}
                                        style={{ width: '100%', fontSize: '14px', fontFamily: 'monospace' }}
                                    />
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
                                        Código de 8 dígitos numéricos
                                    </p>
                                </div>

                                <div>
                                    <label className="label">CFOP (Código Fiscal de Operações)</label>
                                    <CustomDropdown
                                        value={product.cfop || '5102'}
                                        onChange={(val) => setProduct(prev => ({ ...prev, cfop: val }))}
                                        options={[
                                            { label: `5102 - Venda dentro do estado (${selectedState})`, value: '5102' },
                                            { label: '6102 - Venda fora do estado', value: '6102' },
                                            { label: `5405 - Venda de bem do ativo (${selectedState})`, value: '5405' },
                                            { label: '6404 - Venda de bem do ativo (fora)', value: '6404' }
                                        ]}
                                    />
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-blue)' }}></span>
                                        Padrão: 5102 (venda dentro do {selectedState})
                                    </p>
                                </div>

                                <div>
                                    <label className="label">Unidade de Medida</label>
                                    <CustomDropdown
                                        value={product.unit || 'UN'}
                                        onChange={(val) => setProduct(prev => ({ ...prev, unit: val }))}
                                        options={[
                                            { label: 'UN - Unidade', value: 'UN' },
                                            { label: 'KG - Quilograma', value: 'KG' },
                                            { label: 'G - Grama', value: 'G' },
                                            { label: 'L - Litro', value: 'L' },
                                            { label: 'ML - Mililitro', value: 'ML' },
                                            { label: 'M - Metro', value: 'M' },
                                            { label: 'CM - Centímetro', value: 'CM' },
                                            { label: 'CX - Caixa', value: 'CX' },
                                            { label: 'PC - Peça', value: 'PC' }
                                        ]}
                                    />
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
                                        Como o produto é comercializado
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Card informativo */}
                        <div className="card" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)', background: 'rgba(59, 130, 246, 0.05)', marginTop: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div style={{ color: 'var(--accent-blue)', paddingTop: '2px' }}>
                                    <FileText size={18} />
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: '6px' }}>Sobre os dados fiscais</h4>
                                    <ul style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '1.25rem', margin: 0 }}>
                                        <li style={{ marginBottom: '4px' }}><strong>NCM:</strong> Consulte a tabela NCM oficial da Receita Federal para encontrar o código correto do seu produto</li>
                                        <li style={{ marginBottom: '4px' }}><strong>CFOP:</strong> O código 5102 é usado para vendas dentro do {selectedState}. Para vendas interestaduais, use 6102</li>
                                        <li><strong>Unidade:</strong> Defina como o produto é vendido (unidade, kg, litro, etc.)</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
            {/* Crop Modal */}
            <ImageCropper
                isOpen={isCropModalOpen}
                onClose={() => { setIsCropModalOpen(false); setSelectedFile(null); }}
                onComplete={handleCropComplete}
                imageFile={selectedFile}
            />
        </div>
    );
}

export default function NewProductPage() {
    return (
        <AppLayout>
            <Suspense fallback={<LoadingBar />}>
                <NewProductContent />
            </Suspense>
        </AppLayout>
    );
}
