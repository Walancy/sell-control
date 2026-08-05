"use client";

import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ImageCropper } from '@/components/products/ImageCropper';
import { NcmSearchModal } from '@/components/products/NcmSearchModal';
import { CreateBrandModal } from '@/components/products/CreateBrandModal';
import { ToastContainer, ToastMessage, ToastType } from '@/components/ui/Toast';
import { productService } from '@/lib/services/productService';
import { Product } from '@/lib/types';
import { generateSuggestedSku } from '@/lib/utils/skuGenerator';
import { ncmService } from '@/lib/services/ncmService';
import { calculatePriceFromMargin, calculateMarginFromPrice } from '@/lib/utils/pricingCalculator';
import {
    ChevronLeft,
    DollarSign,
    Image as ImageIcon,
    Save,
    Settings,
    Plus,
    Check,
    Pencil,
    FileText,
    Wallet,
    TrendingUp,
    Receipt,
    X
} from 'lucide-react';

const STATE_ICMS_RATES: Record<string, number> = {
    'PR': 19.5,
    'SP': 18.0,
    'RJ': 20.0,
    'SC': 17.0,
    'RS': 17.0,
    'MG': 18.0,
    'DF': 18.0,
    'BA': 19.0,
    'PE': 18.0,
    'CE': 18.0,
    'GO': 17.0,
    'MA': 20.0,
    'PA': 19.0,
    'MT': 17.0,
    'MS': 17.0,
    'ES': 17.0,
    'PB': 18.0,
    'RN': 18.0,
    'AL': 19.0,
    'SE': 19.0,
    'PI': 18.0,
    'AM': 18.0,
    'RO': 17.5,
    'AC': 17.0,
    'AP': 18.0,
    'RR': 17.0,
    'TO': 18.0
};

function EditProductContent() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;

    const [product, setProduct] = useState<Product | null>(null);
    const [originalProduct, setOriginalProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'config' | 'precos' | 'fiscal'>('config');

    // Indicator Animation Refs
    const configTabRef = useRef<HTMLButtonElement>(null);
    const precosTabRef = useRef<HTMLButtonElement>(null);
    const fiscalTabRef = useRef<HTMLButtonElement>(null);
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
    }, [activeTab, isLoading]);

    // Crop State
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setIsCropModalOpen(true);
            e.target.value = '';
        }
    };

    const handleCropComplete = (croppedImage: string) => {
        if (product) {
            setProduct({ ...product, image: croppedImage });
        }
        setIsCropModalOpen(false);
        setSelectedFile(null);
    };

    const [colorations, setColorations] = useState<string[]>([]);
    const [currentColoration, setCurrentColoration] = useState('');
    const [selectedState, setSelectedState] = useState('PR');

    const [taxes, setTaxes] = useState({
        icms: 19.5,
        pis: 0.65,
        cofins: 3.0,
        others: 0
    });
    const [desiredMarginPct, setDesiredMarginPct] = useState<number | ''>('');
    const [isSkuUserModified, setIsSkuUserModified] = useState(false);
    const [isNcmModalOpen, setIsNcmModalOpen] = useState(false);
    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

    // Toast Notification State
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastType = 'success') => {
        const toastId = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev, { id: toastId, message, type }]);
    };
    const removeToast = (toastId: string) => {
        setToasts(prev => prev.filter(t => t.id !== toastId));
    };

    // Load Product Data
    useEffect(() => {
        async function loadProduct() {
            if (!id) return;
            try {
                setIsLoading(true);
                const data = await productService.getById(id);
                setProduct(data);
                setOriginalProduct(data);
                if (data.coloration) {
                    setColorations(data.coloration.split(', ').filter(Boolean));
                }
                // Pre-calculate margin
                if (data.price > 0 && (data.costPrice || 0) > 0) {
                    const currentTaxes = { icms: 19.5, pis: 0.65, cofins: 3.0, others: 0 };
                    const calculatedMargin = calculateMarginFromPrice(data.price, data.costPrice || 0, currentTaxes);
                    setDesiredMarginPct(calculatedMargin);
                }
            } catch (error) {
                console.error('Error loading product:', error);
                showToast('Erro ao carregar produto.', 'error');
            } finally {
                setIsLoading(false);
            }
        }
        loadProduct();
    }, [id]);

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
            if (product) {
                setProduct({ ...product, brand: newBrand.name });
            }
        } catch (error) {
            console.error('Erro ao criar marca:', error);
            showToast('Erro ao criar marca.', 'error');
        }
    };

    const handleMarginChange = (valStr: string) => {
        if (valStr === '') {
            setDesiredMarginPct('');
            return;
        }
        const marginVal = parseFloat(valStr);
        setDesiredMarginPct(isNaN(marginVal) ? '' : marginVal);

        if (!isNaN(marginVal) && product) {
            const newPrice = calculatePriceFromMargin(product.costPrice || 0, marginVal, taxes);
            setProduct(prev => prev ? { ...prev, price: newPrice } : null);
        }
    };

    const handlePriceChange = (valStr: string) => {
        const priceVal = parseFloat(valStr) || 0;
        if (product) {
            setProduct(prev => prev ? { ...prev, price: priceVal } : null);
            if (priceVal > 0) {
                const newMargin = calculateMarginFromPrice(priceVal, product.costPrice || 0, taxes);
                setDesiredMarginPct(newMargin);
            } else {
                setDesiredMarginPct(0);
            }
        }
    };

    const handleCostPriceChange = (valStr: string) => {
        const costVal = parseFloat(valStr) || 0;
        if (product) {
            setProduct(prev => prev ? { ...prev, costPrice: costVal } : null);
            if (desiredMarginPct !== '' && typeof desiredMarginPct === 'number' && desiredMarginPct > 0) {
                const newPrice = calculatePriceFromMargin(costVal, desiredMarginPct, taxes);
                setProduct(prev => prev ? { ...prev, price: newPrice } : null);
            }
        }
    };

    const handleStateChange = (state: string) => {
        setSelectedState(state);
        const newIcms = STATE_ICMS_RATES[state] ?? 18;
        setTaxes(prev => ({ ...prev, icms: newIcms }));
        if (product && (product.cfop === '5102' || product.cfop === '6102')) {
            setProduct(prev => prev ? { ...prev, cfop: state === 'PR' ? '5102' : '6102' } : null);
        }
    };

    // Subcategories by category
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

    const handleCategoryChange = (category: string) => {
        if (!product) return;
        const validCategory = category as any;
        const defaultSubcategory = subcategoriesByCategory[category]?.[0]?.value || '';
        setProduct(prev => prev ? {
            ...prev,
            category: validCategory,
            subcategory: defaultSubcategory
        } : null);

        if (category !== 'Cabelos' || (product.subcategory !== 'Coloração' && product.subcategory !== 'Tonalizante')) {
            setColorations([]);
        }
    };

    const getFilteredSubcategories = () => {
        if (!product?.category) return [];
        return subcategoriesByCategory[product.category] || [];
    };

    const suggestedSku = product ? generateSuggestedSku(product.name, product.weight, product.unit) : '';

    // Auto-suggest SKU if not user modified
    useEffect(() => {
        if (product && !isSkuUserModified && (product.name || product.weight)) {
            const sku = generateSuggestedSku(product.name, product.weight, product.unit);
            if (sku) {
                setProduct(prev => prev ? { ...prev, sku } : null);
            }
        }
    }, [product?.name, product?.weight, product?.unit, isSkuUserModified]);

    // Validation & Change Detection
    const isNameValid = !!product?.name?.trim();
    const isBrandValid = !!product?.brand?.trim();
    const isPriceValid = product?.price !== undefined && product?.price > 0;
    const isFormValid = isNameValid && isBrandValid && isPriceValid;

    const hasChanges = useMemo(() => {
        if (!originalProduct || !product) return false;
        const currentColoration = colorations.length > 0 ? colorations.join(', ') : (product.coloration || '');
        const origColoration = originalProduct.coloration || '';

        return (
            product.name !== originalProduct.name ||
            product.brand !== originalProduct.brand ||
            product.sku !== originalProduct.sku ||
            product.category !== originalProduct.category ||
            product.subcategory !== originalProduct.subcategory ||
            product.price !== originalProduct.price ||
            (product.costPrice || 0) !== (originalProduct.costPrice || 0) ||
            product.stock !== originalProduct.stock ||
            (product.minStock || 0) !== (originalProduct.minStock || 0) ||
            (product.description || '') !== (originalProduct.description || '') ||
            (product.image || '') !== (originalProduct.image || '') ||
            (product.ncm || '') !== (originalProduct.ncm || '') ||
            (product.cfop || '') !== (originalProduct.cfop || '') ||
            (product.unit || 'ML') !== (originalProduct.unit || 'ML') ||
            (product.weight || 0) !== (originalProduct.weight || 0) ||
            (product.lineType || 'Profissional') !== (originalProduct.lineType || 'Profissional') ||
            (product.showInEcommerce ?? true) !== (originalProduct.showInEcommerce ?? true) ||
            currentColoration !== origColoration
        );
    }, [originalProduct, product, colorations]);

    const isSaveEnabled = isFormValid && hasChanges;

    const configTabHasErrors = hasAttemptedSubmit && (!isNameValid || !isBrandValid);
    const precosTabHasErrors = hasAttemptedSubmit && !isPriceValid;

    const handleSave = async () => {
        if (!product || !isSaveEnabled) return;

        if (!isFormValid) {
            setHasAttemptedSubmit(true);
            showToast('Preencha todos os campos obrigatórios (*)', 'error');
            return;
        }

        try {
            await productService.update(product.id, {
                ...product,
                coloration: colorations.length > 0 ? colorations.join(', ') : product.coloration
            });
            showToast('Produto atualizado com sucesso!', 'success');
            setTimeout(() => {
                router.push('/products');
            }, 500);
        } catch (error: any) {
            console.error('Erro ao atualizar produto:', error);
            showToast(`Erro ao atualizar produto: ${error.message || 'Erro de comunicação'}`, 'error');
        }
    };

    // Send product name to system top header bar
    useEffect(() => {
        if (product?.name) {
            window.dispatchEvent(new CustomEvent('set-header-title', { detail: product.name }));
        }
    }, [product?.name]);

    if (isLoading || !product) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <LoadingBar />
            </div>
        );
    }

    const totalImpostosPct = (taxes.icms || 0) + (taxes.pis || 0) + (taxes.cofins || 0);
    const valorTotalImpostos = ((product.price || 0) * totalImpostosPct / 100) + (taxes.others || 0);
    const lucroEstimado = (product.price || 0) - ((product.costPrice || 0) + valorTotalImpostos);
    const margemLucro = (product.price || 0) > 0 ? (lucroEstimado / (product.price || 0) * 100) : 0;

    return (
        <div className="product-details-page" style={{ padding: '1.25rem 1.75rem' }}>
            {/* Top Fixed Financial & Tax KPI Strip */}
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
                    <DollarSign size={16} /> Preços e Lucro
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
                    <FileText size={16} /> Dados Fiscais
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
                                {/* Row 1: Image Thumbnail + Nome do Produto + Marca + Tipo de Linha */}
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
                                                border: product.image ? 'none' : '1px dashed rgba(255, 255, 255, 0.15)',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                backgroundColor: product.image ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '3px' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                                                    <ImageIcon size={22} />
                                                    <span style={{ fontSize: '9px' }}>Foto</span>
                                                </div>
                                            )}
                                            <div style={{
                                                position: 'absolute',
                                                inset: 0,
                                                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                opacity: isHovered ? 1 : 0,
                                                transition: 'opacity 0.2s',
                                                color: '#ffffff'
                                            }}>
                                                <Pencil size={18} />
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
                                            onChange={(e) => setProduct(prev => prev ? { ...prev, name: e.target.value } : null)}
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
                                            onChange={(val) => setProduct(prev => prev ? { ...prev, brand: val } : null)}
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
                                                    onChange={() => setProduct(prev => prev ? { ...prev, lineType: 'Home Care' } : null)}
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
                                                    onChange={() => setProduct(prev => prev ? { ...prev, lineType: 'Profissional' } : null)}
                                                    style={{ accentColor: '#3b82f6', cursor: 'pointer', width: '15px', height: '15px' }}
                                                />
                                                Profissional
                                            </label>
                                        </div>
                                    </div>

                                    {/* E-commerce Display Toggle Switch */}
                                    <div style={{ flex: '0 0 150px' }}>
                                        <label className="label">E-commerce</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '40px' }}>
                                            <button
                                                type="button"
                                                onClick={() => setProduct(prev => prev ? { ...prev, showInEcommerce: !(prev.showInEcommerce ?? true) } : null)}
                                                style={{
                                                    width: '42px',
                                                    height: '24px',
                                                    borderRadius: '12px',
                                                    backgroundColor: (product.showInEcommerce !== false) ? '#f97316' : 'rgba(255, 255, 255, 0.15)',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    position: 'relative',
                                                    transition: 'background-color 0.2s',
                                                    padding: '2px',
                                                    display: 'flex',
                                                    alignItems: 'center'
                                                }}
                                            >
                                                <div style={{
                                                    width: '20px',
                                                    height: '20px',
                                                    borderRadius: '50%',
                                                    backgroundColor: '#ffffff',
                                                    transform: (product.showInEcommerce !== false) ? 'translateX(18px)' : 'translateX(0px)',
                                                    transition: 'transform 0.2s ease',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                                                }} />
                                            </button>
                                            <span style={{ fontSize: '13px', color: (product.showInEcommerce !== false) ? '#ffffff' : 'var(--text-muted)', fontWeight: 500 }}>
                                                {product.showInEcommerce !== false ? 'Exibir' : 'Ocultar'}
                                            </span>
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
                                                setProduct(prev => prev ? { ...prev, sku: e.target.value } : null);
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
                                                        setProduct(prev => prev ? { ...prev, sku: suggestedSku } : null);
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
                                        <label className="label">Estoque Atual</label>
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

                                                setProduct(prev => prev ? { ...prev, stock: newStock, status: newStatus } : null);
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

                                                setProduct(prev => prev ? { ...prev, minStock: newMinStock, status: newStatus } : null);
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
                                            onChange={(val) => setProduct(prev => prev ? { ...prev, subcategory: val } : null)}
                                            options={getFilteredSubcategories()}
                                            placeholder={product.category ? 'Selecione...' : 'Selecione categoria'}
                                            searchable={true}
                                        />
                                    </div>
                                    <div>
                                        <CustomDropdown
                                            label="Unidade"
                                            value={product.unit || 'ML'}
                                            onChange={(val) => setProduct(prev => prev ? { ...prev, unit: val } : null)}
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
                                                        onChange={(e) => setProduct(prev => prev ? { ...prev, weight: parseFloat(e.target.value) || 0 } : null)}
                                                        placeholder={placeholder}
                                                        style={{ width: '100%' }}
                                                    />
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>

                                {/* Se a subcategoria for Coloração ou Tonalizante, exibe o seletor de numerações */}
                                {(product.subcategory === 'Coloração' || product.subcategory === 'Tonalizante') && (
                                    <div>
                                        <label className="label">Numerações de Coloração / Tonalizante</label>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <input
                                                className="input"
                                                value={currentColoration}
                                                onChange={(e) => setCurrentColoration(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        if (currentColoration.trim() && !colorations.includes(currentColoration.trim())) {
                                                            setColorations([...colorations, currentColoration.trim()]);
                                                            setCurrentColoration('');
                                                        }
                                                    }
                                                }}
                                                placeholder="Digite a cor/tom (ex: 8.0, 9.1) e pressione Enter..."
                                                style={{ flex: 1 }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (currentColoration.trim() && !colorations.includes(currentColoration.trim())) {
                                                        setColorations([...colorations, currentColoration.trim()]);
                                                        setCurrentColoration('');
                                                    }
                                                }}
                                                className="btn-add-product"
                                                style={{ padding: '0 1rem', height: '38px', borderRadius: 'var(--radius)' }}
                                            >
                                                <Plus size={16} /> Adicionar
                                            </button>
                                        </div>
                                        {colorations.length > 0 && (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                                                {colorations.map((color, idx) => (
                                                    <span
                                                        key={idx}
                                                        style={{
                                                            fontSize: '12px',
                                                            backgroundColor: 'rgba(255, 255, 255, 0.08)',
                                                            color: 'var(--foreground)',
                                                            padding: '4px 10px',
                                                            borderRadius: '20px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '6px'
                                                        }}
                                                    >
                                                        {color}
                                                        <button
                                                            type="button"
                                                            onClick={() => setColorations(colorations.filter((_, i) => i !== idx))}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Descrição do Produto */}
                                <div>
                                    <label className="label">Descrição do Produto</label>
                                    <textarea
                                        className="input"
                                        rows={3}
                                        value={product.description || ''}
                                        onChange={(e) => setProduct(prev => prev ? { ...prev, description: e.target.value } : null)}
                                        placeholder="Digite uma descrição detalhada do produto..."
                                        style={{ width: '100%', resize: 'vertical', minHeight: '80px', borderRadius: 'var(--radius)' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'precos' && (
                    <div className="animate-fade-in">
                        <div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', alignItems: 'flex-start' }}>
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
                                    <label className="label">Outros Custos Fixos (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            type="number"
                                            step="0.01"
                                            value={taxes.others || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, others: parseFloat(e.target.value) || 0 }))}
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
                    </div>
                )}

                {activeTab === 'fiscal' && (
                    <div className="animate-fade-in">
                        <div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', alignItems: 'flex-start' }}>
                                    <div>
                                        <CustomDropdown
                                            label="Estado de Operação Fiscal"
                                            value={selectedState}
                                            onChange={handleStateChange}
                                            options={[
                                                { label: 'Paraná (PR) - 19,5%', value: 'PR' },
                                                { label: 'São Paulo (SP) - 18,0%', value: 'SP' },
                                                { label: 'Rio de Janeiro (RJ) - 20,0%', value: 'RJ' },
                                                { label: 'Santa Catarina (SC) - 17,0%', value: 'SC' },
                                                { label: 'Rio Grande do Sul (RS) - 17,0%', value: 'RS' },
                                                { label: 'Minas Gerais (MG) - 18,0%', value: 'MG' },
                                                { label: 'Distrito Federal (DF) - 18,0%', value: 'DF' },
                                                { label: 'Bahia (BA) - 19,0%', value: 'BA' }
                                            ]}
                                        />
                                        <p style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span>ICMS {taxes.icms}%</span>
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
                                                setProduct(prev => prev ? { ...prev, ncm: value } : null);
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
                                                                    onClick={() => setProduct(prev => prev ? { ...prev, ncm: suggestion.code } : null)}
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
                                        <label className="label">CFOP (Operação Fiscal)</label>
                                        <input
                                            className="input"
                                            value={product.cfop || '5102'}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                                setProduct(prev => prev ? { ...prev, cfop: value } : null);
                                            }}
                                            placeholder="Ex: 5102"
                                            maxLength={4}
                                            style={{ width: '100%', fontSize: '14px', fontFamily: 'monospace' }}
                                        />
                                        <p style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                            {product.cfop === '5102' ? '5102 - Venda dentro do estado' :
                                                product.cfop === '6102' ? '6102 - Venda fora do estado' :
                                                    'Código Fiscal de Operações'}
                                        </p>
                                    </div>
                                </div>

                                <div style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                    borderRadius: '12px',
                                    padding: '1.25rem',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    marginTop: '0.5rem'
                                }}>
                                    <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                                        Sobre os Dados Fiscais
                                    </h4>
                                    <ul style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '1.25rem', margin: 0 }}>
                                        <li style={{ marginBottom: '4px' }}><strong>NCM:</strong> Identifica a classificação fiscal da mercadoria no Mercosul.</li>
                                        <li style={{ marginBottom: '4px' }}><strong>CFOP:</strong> Define se a operação é interna (5102) ou interestadual (6102).</li>
                                        <li><strong>Impostos:</strong> As alíquotas são aplicadas automaticamente no cálculo de margem e custo final.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Fixed Bottom Action Bar */}
            {typeof document !== 'undefined' && document.getElementById('app-footer-container') ? createPortal(
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            Modo Edição • ID: {product.id}
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button
                            type="button"
                            onClick={() => router.back()}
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
                            Cancelar
                        </button>
                        <button
                            onClick={isSaveEnabled ? handleSave : undefined}
                            className="btn-add-product"
                            disabled={!isSaveEnabled}
                            style={{
                                height: '40px',
                                padding: '0 1.5rem',
                                opacity: isSaveEnabled ? 1 : 0.45,
                                cursor: isSaveEnabled ? 'pointer' : 'not-allowed',
                                transition: 'all 0.2s ease'
                            }}
                            title={!hasChanges ? 'Nenhuma alteração foi realizada' : (!isFormValid ? 'Preencha todos os campos obrigatórios (*)' : 'Salvar Alterações')}
                        >
                            <Save size={18} /> Salvar Alterações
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
                onSelectNcm={(ncmCode) => setProduct(prev => prev ? { ...prev, ncm: ncmCode } : null)}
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

export default function EditProductPage() {
    return (
        <AppLayout>
            <Suspense fallback={<LoadingBar />}>
                <EditProductContent />
            </Suspense>
        </AppLayout>
    );
}
