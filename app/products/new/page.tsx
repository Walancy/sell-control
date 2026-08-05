"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { generateSuggestedSku } from '@/lib/utils/skuGenerator';
import { calculatePriceFromMargin, calculateMarginFromPrice } from '@/lib/utils/pricingCalculator';
import { ncmService } from '@/lib/services/ncmService';
import { NcmSearchModal } from '@/components/products/NcmSearchModal';
import { CreateBrandModal } from '@/components/products/CreateBrandModal';
import { ToastContainer, ToastMessage, ToastType } from '@/components/ui/Toast';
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
    Wallet,
    TrendingUp,
    Receipt,
    X
} from 'lucide-react';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ImageCropper } from '@/components/products/ImageCropper';
import { LoadingBar } from '@/components/ui/LoadingBar';

function NewProductContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialBrand = searchParams.get('brand') || '';

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const [activeTab, setActiveTab] = useState<'config' | 'precos' | 'fiscal'>('config');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Tab refs for animated sliding indicator
    const configTabRef = React.useRef<HTMLButtonElement>(null);
    const precosTabRef = React.useRef<HTMLButtonElement>(null);
    const fiscalTabRef = React.useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        let targetBtn: HTMLButtonElement | null = null;
        if (activeTab === 'config') targetBtn = configTabRef.current;
        else if (activeTab === 'precos') targetBtn = precosTabRef.current;
        else if (activeTab === 'fiscal') targetBtn = fiscalTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab]);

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

    const initialProductState: Omit<Product, 'id'> = {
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
        minStock: 0,
        sales30d: 0,
        status: 'Baixo estoque',
        active: true,
        // Dados fiscais - Padrão para Paraná
        ncm: '',
        cfop: '5102', // Venda dentro do estado (Paraná)
        unit: 'ML', // Unidade padrão (ML)
        coloration: '',
        lineType: 'Profissional'
    };

    const [product, setProduct] = useState<Omit<Product, 'id'>>(initialProductState);
    const [colorations, setColorations] = useState<string[]>([]);
    const [currentColoration, setCurrentColoration] = useState('');
    const [selectedState, setSelectedState] = useState('PR');
    const [isHovered, setIsHovered] = useState(false);
    const [costPrice, setCostPrice] = useState(0);
    const [taxes, setTaxes] = useState({
        icms: 19.5,  // Alíquota padrão ICMS PR
        pis: 0.65,   // Alíquota padrão PIS (Simples / Presumido)
        cofins: 3.0, // Alíquota padrão COFINS (Simples / Presumido)
        others: 0
    });
    const [desiredMarginPct, setDesiredMarginPct] = useState<number | ''>('');
    const [draftRestored, setDraftRestored] = useState(false);
    const [isSkuUserModified, setIsSkuUserModified] = useState(false);
    const [isNcmModalOpen, setIsNcmModalOpen] = useState(false);

    // Toast Notification State
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastType = 'success') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev, { id, message, type }]);
    };
    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    const suggestedSku = generateSuggestedSku(product.name, product.weight, product.unit);

    // Auto-preencher SKU sugerido se o usuário ainda não tiver modificado manualmente
    useEffect(() => {
        if (!isSkuUserModified && (product.name || product.weight)) {
            const sku = generateSuggestedSku(product.name, product.weight, product.unit);
            if (sku) {
                setProduct(prev => ({ ...prev, sku }));
            }
        }
    }, [product.name, product.weight, product.unit, isSkuUserModified]);

    // Auto sugerir NCM quando categoria/subcategoria/nome mudar e NCM estiver vazio
    useEffect(() => {
        if (!product.ncm && (product.category || product.subcategory || product.name)) {
            const suggestion = ncmService.getSuggestedNcm(product.category, product.subcategory, product.name);
            if (suggestion) {
                setProduct(prev => ({ ...prev, ncm: suggestion.code }));
            }
        }
    }, [product.category, product.subcategory, product.name]);

    // Calculation helpers for 2-way dynamic pricing imported from @/lib/utils/pricingCalculator

    const handleMarginChange = (valStr: string) => {
        if (valStr === '') {
            setDesiredMarginPct('');
            return;
        }
        const marginVal = parseFloat(valStr);
        setDesiredMarginPct(isNaN(marginVal) ? '' : marginVal);

        if (!isNaN(marginVal)) {
            const newPrice = calculatePriceFromMargin(product.costPrice || 0, marginVal, taxes);
            setProduct(prev => ({ ...prev, price: newPrice }));
        }
    };

    const handlePriceChange = (valStr: string) => {
        const priceVal = parseFloat(valStr) || 0;
        setProduct(prev => ({ ...prev, price: priceVal }));

        if (priceVal > 0) {
            const newMargin = calculateMarginFromPrice(priceVal, product.costPrice || 0, taxes);
            setDesiredMarginPct(newMargin);
        } else {
            setDesiredMarginPct(0);
        }
    };

    const handleCostPriceChange = (valStr: string) => {
        const costVal = parseFloat(valStr) || 0;
        setProduct(prev => ({ ...prev, costPrice: costVal }));

        if (desiredMarginPct !== '' && typeof desiredMarginPct === 'number' && desiredMarginPct > 0) {
            const newPrice = calculatePriceFromMargin(costVal, desiredMarginPct, taxes);
            setProduct(prev => ({ ...prev, price: newPrice }));
        }
    };

    const handleTaxChange = (field: keyof typeof taxes, valStr: string) => {
        const numVal = parseFloat(valStr) || 0;
        const newTaxes = { ...taxes, [field]: numVal };
        setTaxes(newTaxes);

        if (desiredMarginPct !== '' && typeof desiredMarginPct === 'number' && desiredMarginPct > 0) {
            const newPrice = calculatePriceFromMargin(product.costPrice || 0, desiredMarginPct, newTaxes);
            setProduct(prev => ({ ...prev, price: newPrice }));
        } else if (product.price > 0) {
            const newMargin = calculateMarginFromPrice(product.price, product.costPrice || 0, newTaxes);
            setDesiredMarginPct(newMargin);
        }
    };

    // Carregar rascunho do localStorage na montagem ou buscar a unidade do último produto cadastrado
    useEffect(() => {
        async function initDraftOrLastUnit() {
            try {
                const saved = localStorage.getItem('sell_control_new_product_draft');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed.product) setProduct(parsed.product);
                    if (parsed.taxes) setTaxes(parsed.taxes);
                    if (parsed.colorations) setColorations(parsed.colorations);
                    if (parsed.selectedState) setSelectedState(parsed.selectedState);
                    setDraftRestored(true);
                } else {
                    const { productService } = await import('@/lib/services/productService');
                    const lastUnit = await productService.getLastUnit();
                    if (lastUnit) {
                        setProduct(prev => ({ ...prev, unit: lastUnit }));
                    }
                }
            } catch (e) {
                console.error('Erro ao carregar rascunho ou última unidade:', e);
            }
        }
        initDraftOrLastUnit();
    }, []);

    // Salvar alterações no rascunho automaticamente
    useEffect(() => {
        try {
            const draft = { product, taxes, colorations, selectedState };
            localStorage.setItem('sell_control_new_product_draft', JSON.stringify(draft));
        } catch (e) {
            console.error('Erro ao salvar rascunho:', e);
        }
    }, [product, taxes, colorations, selectedState]);

    const handleClearDraft = () => {
        localStorage.removeItem('sell_control_new_product_draft');
        setProduct(initialProductState);
        setTaxes({ icms: 19.5, pis: 0.65, cofins: 3.0, others: 0 });
        setColorations([]);
        setSelectedState('PR');
        setDraftRestored(false);
    };

    // Atualizar CFOP e ICMS quando o estado mudar
    const handleStateChange = (state: string) => {
        setSelectedState(state);
        const newIcms = STATE_ICMS_RATES[state] ?? 18;
        setTaxes(prev => ({ ...prev, icms: newIcms }));
        if (product.cfop === '5102' || product.cfop === '6102') {
            setProduct(prev => ({ ...prev, cfop: state === 'PR' ? '5102' : '6102' }));
        }
    };

    const [brands, setBrands] = useState<{ id: string; name: string; logo?: string }[]>([]);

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

    const [isCreateBrandModalOpen, setIsCreateBrandModalOpen] = useState(false);

    const handleCreateBrand = () => {
        setIsCreateBrandModalOpen(true);
    };

    const handleConfirmCreateBrand = async (name: string) => {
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
            showToast('Erro ao criar marca.', 'error');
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

    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

    const isNameValid = product.name.trim() !== '';
    const isBrandValid = product.brand.trim() !== '';
    const isPriceValid = (product.price || 0) > 0;
    const isFormValid = isNameValid && isBrandValid && isPriceValid;

    const configTabHasErrors = hasAttemptedSubmit && (!isNameValid || !isBrandValid);
    const precosTabHasErrors = hasAttemptedSubmit && !isPriceValid;

    const handleSave = async () => {
        setHasAttemptedSubmit(true);

        if (!isFormValid) {
            if (!isNameValid || !isBrandValid) {
                setActiveTab('config');
            } else if (!isPriceValid) {
                setActiveTab('precos');
            }
            return;
        }

        try {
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

            if (product.unit) {
                localStorage.setItem('sell_control_last_created_unit', product.unit);
            }
            localStorage.removeItem('sell_control_new_product_draft');
            showToast('Produto criado com sucesso!', 'success');
            setTimeout(() => {
                router.push('/products');
            }, 500);
        } catch (error: any) {
            console.error('Erro ao criar produto:', error);
            showToast(`Erro ao criar produto: ${error.message || 'Falha de comunicação'}`, 'error');
        }
    };

    const totalImpostosPct = (taxes.icms || 0) + (taxes.pis || 0) + (taxes.cofins || 0);
    const valorTotalImpostos = ((product.price || 0) * totalImpostosPct / 100) + (taxes.others || 0);
    const lucroEstimado = (product.price || 0) - ((product.costPrice || 0) + valorTotalImpostos);
    const margemLucro = (product.price || 0) > 0 ? (lucroEstimado / (product.price || 0) * 100) : 0;

    return (
        <div className="product-details-page" style={{ padding: '1.25rem 1.75rem' }}>
            {/* Top Fixed Financial & Tax KPI Strip (Igual na tela de produtos) */}
            <div style={{
                backgroundColor: 'var(--card-bg)',
                borderRadius: '16px',
                padding: '1.1rem 1.5rem',
                marginBottom: '1.25rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '1.25rem',
                alignItems: 'center'
            }}>
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>LUCRO ESTIMADO</span>
                        <Wallet size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: lucroEstimado > 0 ? 'var(--accent-green)' : (lucroEstimado < 0 ? 'var(--accent-red)' : 'var(--text-primary)') }}>
                            R$ {lucroEstimado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>

                <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>MARGEM DE LUCRO</span>
                        <TrendingUp size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#3b82f6' }}>
                            {margemLucro.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                        </span>
                    </div>
                </div>

                <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL IMPOSTOS</span>
                        <Receipt size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                            {totalImpostosPct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                        </span>
                    </div>
                </div>

                <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>VALOR TOTAL TAXAS</span>
                        <DollarSign size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                            R$ {valorTotalImpostos.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>
            </div>

            {/* Tab Selector with Animated Orange Indicator */}
            <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1.5rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                paddingBottom: '2px'
            }}>
                <button
                    ref={configTabRef}
                    onClick={() => setActiveTab('config')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.6rem 1rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'config' ? 500 : 400,
                        color: activeTab === 'config' ? '#ffffff' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'color 0.2s'
                    }}
                >
                    <Settings size={16} /> Informações Básicas
                    {configTabHasErrors && (
                        <span style={{ color: '#f97316', fontWeight: 700, fontSize: '15px' }}>*</span>
                    )}
                </button>
                <button
                    ref={precosTabRef}
                    onClick={() => setActiveTab('precos')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.6rem 1rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'precos' ? 500 : 400,
                        color: activeTab === 'precos' ? '#ffffff' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'color 0.2s'
                    }}
                >
                    <DollarSign size={16} /> Preços & Custos
                    {precosTabHasErrors && (
                        <span style={{ color: '#f97316', fontWeight: 700, fontSize: '15px' }}>*</span>
                    )}
                </button>
                <button
                    ref={fiscalTabRef}
                    onClick={() => setActiveTab('fiscal')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.6rem 1rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'fiscal' ? 500 : 400,
                        color: activeTab === 'fiscal' ? '#ffffff' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'color 0.2s'
                    }}
                >
                    <FileText size={16} /> Fiscal
                </button>

                {/* Sliding Indicator */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: `${indicatorStyle.left}px`,
                        width: `${indicatorStyle.width}px`,
                        height: '2px',
                        backgroundColor: 'var(--accent-orange, #f97316)',
                        transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                />
            </div>

            {/* Tab Content */}
            <div className="tab-content" style={{ marginTop: '1.25rem' }}>
                {activeTab === 'config' && (
                    <div className="animate-fade-in">
                        <div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {/* Row 1: Image Thumbnail + Nome do Produto + Marca */}
                                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                    <div style={{ position: 'relative', flex: '0 0 90px', height: '90px' }}>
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
                                                width: '90px',
                                                height: '90px',
                                                borderRadius: '14px',
                                                overflow: 'hidden',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                backgroundColor: product.image ? 'transparent' : 'rgba(255,255,255,0.04)',
                                                border: product.image ? 'none' : '1px dashed rgba(255,255,255,0.15)'
                                            }}
                                        >
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '3px' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                    <ImageIcon size={28} />
                                                </div>
                                            )}
                                            <div style={{
                                                position: 'absolute',
                                                inset: 0,
                                                backgroundColor: 'rgba(0,0,0,0.5)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                opacity: isHovered ? 1 : 0,
                                                transition: 'opacity 0.2s',
                                                color: 'white'
                                            }}>
                                                <Pencil size={16} />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ flex: 2 }}>
                                        <label className="label">
                                            Nome do Produto <span style={{ color: '#f97316', fontWeight: 600 }}>*</span>
                                        </label>
                                        <input
                                            className="input"
                                            value={product.name}
                                            onChange={(e) => setProduct(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="Digite o nome do produto..."
                                            style={{
                                                width: '100%',
                                                border: (hasAttemptedSubmit && !isNameValid) ? '1px solid #ef4444' : undefined,
                                                boxShadow: (hasAttemptedSubmit && !isNameValid) ? '0 0 0 1px #ef4444' : undefined
                                            }}
                                        />
                                    </div>

                                    <div style={{ flex: 1.2 }}>
                                        <CustomDropdown
                                            label={
                                                <span>
                                                    Marca <span style={{ color: '#f97316', fontWeight: 600 }}>*</span>
                                                </span>
                                            }
                                            value={product.brand}
                                            onChange={(val) => setProduct(prev => ({ ...prev, brand: val }))}
                                            options={brands.map(b => ({ label: b.name, value: b.name, icon: b.logo }))}
                                            searchable={true}
                                            error={hasAttemptedSubmit && !isBrandValid}
                                        />
                                    </div>

                                    {/* Tipo de Linha Radio Buttons */}
                                    <div style={{ flex: '0 0 240px' }}>
                                        <label className="label">Tipo de Linha</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', height: '40px' }}>
                                            <label style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                color: product.lineType === 'Home Care' ? '#ffffff' : 'var(--text-muted)',
                                                cursor: 'pointer',
                                                fontSize: '13px',
                                                fontWeight: 500,
                                                userSelect: 'none'
                                            }}>
                                                <input
                                                    type="radio"
                                                    name="lineType"
                                                    value="Home Care"
                                                    checked={product.lineType === 'Home Care'}
                                                    onChange={() => setProduct(prev => ({ ...prev, lineType: 'Home Care' }))}
                                                    style={{ accentColor: '#f97316', cursor: 'pointer', width: '15px', height: '15px' }}
                                                />
                                                Home Care
                                            </label>
                                            <label style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                color: (product.lineType === 'Profissional' || !product.lineType) ? '#ffffff' : 'var(--text-muted)',
                                                cursor: 'pointer',
                                                fontSize: '13px',
                                                fontWeight: 500,
                                                userSelect: 'none'
                                            }}>
                                                <input
                                                    type="radio"
                                                    name="lineType"
                                                    value="Profissional"
                                                    checked={product.lineType === 'Profissional' || !product.lineType}
                                                    onChange={() => setProduct(prev => ({ ...prev, lineType: 'Profissional' }))}
                                                    style={{ accentColor: '#3b82f6', cursor: 'pointer', width: '15px', height: '15px' }}
                                                />
                                                Profissional
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.06)', margin: '0.25rem 0' }} />

                                {/* Row 2: SKU + Estoque Inicial + Estoque Mínimo + Categoria + Subcategoria + Unidade + Peso */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem', alignItems: 'flex-start' }}>
                                    <div>
                                        <label className="label">SKU</label>
                                        <input
                                            className="input"
                                            value={product.sku}
                                            onChange={(e) => {
                                                setProduct(prev => ({ ...prev, sku: e.target.value }));
                                                setIsSkuUserModified(true);
                                            }}
                                            placeholder={suggestedSku || "Ex: BLD-MSC-1KG"}
                                            style={{ width: '100%' }}
                                        />
                                        {suggestedSku && product.sku !== suggestedSku && (
                                            <div style={{ marginTop: '4px', fontSize: '10.5px', color: 'var(--text-muted)' }}>
                                                Sugestão:{' '}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProduct(prev => ({ ...prev, sku: suggestedSku }));
                                                        setIsSkuUserModified(false);
                                                    }}
                                                    style={{ color: '#f97316', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontWeight: 500 }}
                                                >
                                                    {suggestedSku}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="label">Estoque Inicial</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={product.stock || ''}
                                            placeholder="Ex: 10"
                                            onChange={(e) => {
                                                const newStock = parseInt(e.target.value) || 0;
                                                const minStock = product.minStock || 10;
                                                let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                                if (newStock === 0) newStatus = 'Esgotado';
                                                else if (newStock < minStock) newStatus = 'Baixo estoque';

                                                setProduct(prev => ({ ...prev, stock: newStock, status: newStatus }));
                                            }}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Estoque Mínimo</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={product.minStock || ''}
                                            placeholder="Ex: 5"
                                            onChange={(e) => {
                                                const newMinStock = parseInt(e.target.value) || 0;
                                                const stock = product.stock;
                                                let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                                if (stock === 0) newStatus = 'Esgotado';
                                                else if (stock < newMinStock) newStatus = 'Baixo estoque';

                                                setProduct(prev => ({ ...prev, minStock: newMinStock, status: newStatus }));
                                            }}
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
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
                                    <div>
                                        <CustomDropdown
                                            label="Subcategoria"
                                            value={product.subcategory}
                                            onChange={(val) => setProduct(prev => ({ ...prev, subcategory: val }))}
                                            options={getFilteredSubcategories()}
                                            placeholder={product.category ? 'Selecione...' : 'Selecione categoria'}
                                            searchable={true}
                                        />
                                    </div>
                                    <div>
                                        <CustomDropdown
                                            label="Unidade"
                                            value={product.unit || 'ML'}
                                            onChange={(val) => setProduct(prev => ({ ...prev, unit: val }))}
                                            options={[
                                                { label: 'ML - Mililitro', value: 'ML' },
                                                { label: 'UN - Unidade', value: 'UN' },
                                                { label: 'KG - Quilograma', value: 'KG' },
                                                { label: 'G - Grama', value: 'G' },
                                                { label: 'L - Litro', value: 'L' },
                                                { label: 'CX - Caixa', value: 'CX' },
                                                { label: 'PCT - Pacote', value: 'PCT' },
                                                { label: 'PAR - Par', value: 'PAR' },
                                                { label: 'KIT - Kit', value: 'KIT' }
                                            ]}
                                        />
                                    </div>
                                    <div>
                                        {(() => {
                                            const unit = product.unit || 'ML';
                                            let label = 'Peso / Medida';
                                            let placeholder = 'Ex: 250';

                                            if (unit === 'G') { label = 'Peso (g)'; placeholder = 'Ex: 300'; }
                                            else if (unit === 'KG') { label = 'Peso (kg)'; placeholder = 'Ex: 1.5'; }
                                            else if (unit === 'ML') { label = 'Volume (ml)'; placeholder = 'Ex: 300'; }
                                            else if (unit === 'L') { label = 'Volume (l)'; placeholder = 'Ex: 1'; }
                                            else if (unit === 'CX' || unit === 'PCT') { label = 'Conteúdo (un)'; placeholder = 'Ex: 12'; }
                                            else if (unit === 'PAR') { label = 'Conteúdo (par)'; placeholder = 'Ex: 1'; }
                                            else if (unit === 'KIT') { label = 'Conteúdo (itens)'; placeholder = 'Ex: 3'; }

                                            return (
                                                <>
                                                    <label className="label">{label}</label>
                                                    <input
                                                        className="input"
                                                        type="number"
                                                        step="any"
                                                        min="0"
                                                        value={product.weight || ''}
                                                        onChange={(e) => setProduct(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                                                        placeholder={placeholder}
                                                        style={{ width: '100%' }}
                                                    />
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>

                                {product.category === 'Cabelos' && (product.subcategory === 'Coloração' || product.subcategory === 'Tonalizante') && (
                                    <div className="animate-fade-in" style={{ width: '100%', marginTop: '0.25rem' }}>
                                        <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>Numeração</label>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', maxWidth: '350px' }}>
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

                                <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.06)', margin: '0.25rem 0' }} />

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
                        <div style={{ marginBottom: '1.25rem' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '1rem' }}>Definição de Preços & Margem</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                                <div>
                                    <label className="label">Custo do Produto (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            step="0.01"
                                            value={product.costPrice || ''}
                                            onChange={(e) => handleCostPriceChange(e.target.value)}
                                            placeholder="0,00"
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">
                                        Margem de Lucro (%) <span style={{ fontSize: '11px', color: 'var(--accent-orange)', fontWeight: 500, marginLeft: '0.25rem' }}>(Gera Preço)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            className="input"
                                            type="number"
                                            step="0.1"
                                            value={desiredMarginPct}
                                            onChange={(e) => handleMarginChange(e.target.value)}
                                            placeholder="Ex: 30"
                                            style={{ width: '100%', paddingRight: '28px', borderRadius: 'var(--radius)' }}
                                        />
                                        <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '13px' }}>%</span>
                                    </div>
                                    {(() => {
                                        const currentMargin = typeof desiredMarginPct === 'number' ? desiredMarginPct : 0;
                                        if (currentMargin > 100) {
                                            return (
                                                <div style={{
                                                    marginTop: '6px',
                                                    fontSize: '11px',
                                                    color: '#f97316',
                                                    background: 'rgba(249, 115, 22, 0.12)',
                                                    border: '1px solid rgba(249, 115, 22, 0.25)',
                                                    padding: '5px 8px',
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '5px'
                                                }}>
                                                    <span>Atenção: Margem de lucro de <strong>{currentMargin}%</strong> sobre o custo</span>
                                                </div>
                                            );
                                        }
                                        return null;
                                    })()}
                                </div>
                                <div>
                                    <label className="label">
                                        Preço de Venda (R$) <span style={{ color: '#f97316', fontWeight: 600 }}>*</span> <span style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 500, marginLeft: '0.25rem' }}>(Gera Margem)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            step="0.01"
                                            value={product.price || ''}
                                            onChange={(e) => handlePriceChange(e.target.value)}
                                            placeholder="0,00"
                                            style={{
                                                width: '100%',
                                                paddingLeft: '36px',
                                                borderRadius: 'var(--radius)',
                                                border: (hasAttemptedSubmit && !isPriceValid) ? '1px solid #ef4444' : undefined,
                                                boxShadow: (hasAttemptedSubmit && !isPriceValid) ? '0 0 0 1px #ef4444' : undefined
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.06)', margin: '1.25rem 0' }} />

                        <div style={{ marginTop: '1.25rem' }}>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '1rem' }}>Custos Adicionais & Taxas</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                                <div>
                                    <label className="label">ICMS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        step="0.01"
                                        value={taxes.icms || ''}
                                        onChange={(e) => handleTaxChange('icms', e.target.value)}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">PIS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        step="0.01"
                                        value={taxes.pis || ''}
                                        onChange={(e) => handleTaxChange('pis', e.target.value)}
                                        placeholder="0"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                                <div>
                                    <label className="label">COFINS (%)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        step="0.01"
                                        value={taxes.cofins || ''}
                                        onChange={(e) => handleTaxChange('cofins', e.target.value)}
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
                                            step="0.01"
                                            value={taxes.others || ''}
                                            onChange={(e) => handleTaxChange('others', e.target.value)}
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
                        <div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
                                <div>
                                    <CustomDropdown
                                        label="Estado (UF)"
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
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
                                        Estado de operação
                                    </p>
                                </div>
                                <div>
                                    <label className="label">NCM (Nomenclatura Comum do Mercosul)</label>
                                    <input
                                        className="input"
                                        value={product.ncm || ''}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                                            setProduct(prev => ({ ...prev, ncm: value }));
                                        }}
                                        placeholder="Ex: 33059000"
                                        maxLength={8}
                                        style={{ width: '100%', fontSize: '14px', fontFamily: 'monospace' }}
                                    />
                                    <div style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                        <span>Código de 8 dígitos numéricos</span>
                                        <span>•</span>
                                        <button
                                            type="button"
                                            onClick={() => setIsNcmModalOpen(true)}
                                            style={{ color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                                        >
                                            Pesquisar NCM
                                        </button>
                                        {(() => {
                                            const suggestion = ncmService.getSuggestedNcm(product.category, product.subcategory, product.name);
                                            if (suggestion && product.ncm !== suggestion.code) {
                                                return (
                                                    <>
                                                        <span>•</span>
                                                        <span>
                                                            Sugestão:{' '}
                                                            <button
                                                                type="button"
                                                                onClick={() => setProduct(prev => ({ ...prev, ncm: suggestion.code }))}
                                                                style={{ color: '#f97316', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontWeight: 500 }}
                                                            >
                                                                {suggestion.label}
                                                            </button>
                                                        </span>
                                                    </>
                                                );
                                            }
                                            return null;
                                        })()}
                                    </div>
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

                        {/* Info box */}
                        <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.05)', marginTop: '1.5rem' }}>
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

            {/* Fixed App Footer Bar (Rendered Outside main-content into app-footer-container) */}
            {mounted && document.getElementById('app-footer-container') ? createPortal(
                <>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        style={{
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '10px',
                            height: '40px',
                            padding: '0 1.25rem',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        Cancelar
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            padding: '6px 14px',
                            borderRadius: '20px'
                        }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 500, color: product.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {product.active ? 'Habilitado' : 'Desabilitado'}
                            </span>
                            <button
                                type="button"
                                onClick={() => setProduct(prev => ({ ...prev, active: !prev.active }))}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: product.active ? 'var(--accent-green)' : 'rgba(255,255,255,0.1)',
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

                        {draftRestored && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>
                                    Rascunho salvo recuperado
                                </span>
                                <button
                                    type="button"
                                    onClick={handleClearDraft}
                                    style={{
                                        height: '40px',
                                        padding: '0 1.25rem',
                                        background: 'transparent',
                                        border: '1px solid var(--border, rgba(255, 255, 255, 0.15))',
                                        color: 'var(--text-muted)',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        borderRadius: 'var(--radius, 8px)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    Limpar Rascunho
                                </button>
                            </div>
                        )}
                        <button
                            onClick={handleSave}
                            className="btn-add-product"
                            style={{
                                height: '40px',
                                padding: '0 1.5rem',
                                opacity: isFormValid ? 1 : 0.45,
                                cursor: isFormValid ? 'pointer' : 'not-allowed',
                                transition: 'all 0.2s ease'
                            }}
                            title={!isFormValid ? 'Preencha todos os campos obrigatórios (*)' : 'Criar Produto'}
                        >
                            <Save size={18} /> Criar Produto
                        </button>
                    </div>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}

            {/* Crop Modal */}
            <ImageCropper
                isOpen={isCropModalOpen}
                onClose={() => { setIsCropModalOpen(false); setSelectedFile(null); }}
                onComplete={handleCropComplete}
                imageFile={selectedFile}
            />

            {/* Consulta Oficial NCM Governo */}
            <NcmSearchModal
                isOpen={isNcmModalOpen}
                onClose={() => setIsNcmModalOpen(false)}
                onSelectNcm={(ncmCode) => setProduct(prev => ({ ...prev, ncm: ncmCode }))}
                initialQuery={product.subcategory || product.name || ''}
                suggestedNcm={ncmService.getSuggestedNcm(product.category, product.subcategory, product.name)}
            />

            {/* Criar Nova Marca */}
            <CreateBrandModal
                isOpen={isCreateBrandModalOpen}
                onClose={() => setIsCreateBrandModalOpen(false)}
                onCreate={handleConfirmCreateBrand}
            />

            {/* Toast Notifications */}
            <ToastContainer toasts={toasts} onClose={removeToast} />
        </div>
    );
}

const STATE_ICMS_RATES: Record<string, number> = {
    PR: 19, SP: 18, RJ: 20, MG: 18, RS: 17, SC: 17, BA: 19, PE: 20.5, CE: 20, GO: 19
};

export default function NewProductPage() {
    return (
        <AppLayout>
            <Suspense fallback={<LoadingBar />}>
                <NewProductContent />
            </Suspense>
        </AppLayout>
    );
}
