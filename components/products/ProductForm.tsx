"use client";

import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Layout, DollarSign, Image as ImageIcon, Box } from 'lucide-react';
import { Product } from '@/lib/types';
import { Input } from '@/components/ui/Input';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ImageCropper } from '@/components/products/ImageCropper';

interface ProductFormProps {
    initialData?: Product | null;
    onSubmit: (data: Omit<Product, 'id'> | Omit<Product, 'id'>[]) => void;
    onCancel: () => void;
}



export function ProductForm({ initialData, onSubmit, onCancel }: ProductFormProps) {
    console.log('ProductForm rendered', { initialData });
    const [activeTab, setActiveTab] = useState<'general' | 'pricing' | 'media'>('general');

    const [formData, setFormData] = useState<any>({
        name: '',
        brand: '',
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
        status: 'Disponível',
        active: true,
        coloration: ''
    });

    // Coloration State
    const [colorations, setColorations] = useState<string[]>([]);
    const [currentColoration, setCurrentColoration] = useState('');

    // Crop State
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    useEffect(() => {
        if (initialData) {
            const { id, ...rest } = initialData;
            setFormData(rest);
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const isNumericField = ['price', 'stock', 'originalPrice', 'costPrice', 'minStock'].includes(name);

        setFormData((prev: any) => ({
            ...prev,
            [name]: isNumericField ? value : value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const baseData = {
            ...formData,
            price: parseFloat(formData.price) || 0,
            costPrice: parseFloat(formData.costPrice) || 0,
            originalPrice: parseFloat(formData.originalPrice) || 0,
            stock: parseFloat(formData.stock) || 0,
            minStock: parseFloat(formData.minStock) || 0,
        };

        if (colorations.length > 0 && formData.category === 'Cabelos' && (formData.subcategory === 'Coloração' || formData.subcategory === 'Tonalizante')) {
            const productsToCreate = colorations.map(color => ({
                ...baseData,
                coloration: color,
                name: baseData.name // Keep original name, coloration is only in the tag
            }));
            onSubmit(productsToCreate);
        } else {
            onSubmit(baseData);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setIsCropModalOpen(true);
            e.target.value = ''; // Allow selecting same file
        }
    };

    const handleCropComplete = (croppedImage: string) => {
        setFormData((prev: any) => ({ ...prev, image: croppedImage }));
        setIsCropModalOpen(false);
        setSelectedFile(null);
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="product-form" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Tabs Navigation */}
                <div style={{
                    display: 'flex',
                    gap: '2rem',
                    borderBottom: '1px solid var(--border)',
                    marginBottom: '2rem',
                    padding: '0 0.5rem'
                }}>
                    <button
                        type="button"
                        onClick={() => setActiveTab('general')}
                        style={{
                            padding: '1rem 0',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'general' ? '2px solid var(--foreground)' : '2px solid transparent',
                            color: activeTab === 'general' ? 'var(--foreground)' : 'var(--text-muted)',
                            fontWeight: activeTab === 'general' ? 600 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '14px',
                            transition: 'all 0.2s',
                            opacity: activeTab === 'general' ? 1 : 0.7
                        }}
                    >
                        <Layout size={18} />
                        Dados Gerais
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('pricing')}
                        style={{
                            padding: '1rem 0',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'pricing' ? '2px solid var(--foreground)' : '2px solid transparent',
                            color: activeTab === 'pricing' ? 'var(--foreground)' : 'var(--text-muted)',
                            fontWeight: activeTab === 'pricing' ? 600 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '14px',
                            transition: 'all 0.2s',
                            opacity: activeTab === 'pricing' ? 1 : 0.7
                        }}
                    >
                        <DollarSign size={18} />
                        Preços e Estoque
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('media')}
                        style={{
                            padding: '1rem 0',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'media' ? '2px solid var(--foreground)' : '2px solid transparent',
                            color: activeTab === 'media' ? 'var(--foreground)' : 'var(--text-muted)',
                            fontWeight: activeTab === 'media' ? 600 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '14px',
                            transition: 'all 0.2s',
                            opacity: activeTab === 'media' ? 1 : 0.7
                        }}
                    >
                        <ImageIcon size={18} />
                        Mídia
                    </button>
                </div>

                <div className="form-content" style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {activeTab === 'general' && (
                        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                            {/* Section: Basic Info */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <Input
                                    label="NOME DO PRODUTO"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: Máscara de Hidratação Profunda"
                                    style={{ fontWeight: 600 }}
                                />

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <Input
                                        label="MARCA"
                                        id="brand"
                                        name="brand"
                                        value={formData.brand}
                                        onChange={handleChange}
                                        required
                                        placeholder="Ex: L'Oréal"
                                    />
                                    <Input
                                        label="SKU"
                                        id="sku"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleChange}
                                        required
                                        placeholder="Ex: LOR-MSK-001"
                                    />
                                </div>
                            </div>

                            {/* Section: Categorization */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <CustomDropdown
                                    label="CATEGORIA"
                                    value={formData.category}
                                    onChange={(val) => setFormData((prev: any) => ({ ...prev, category: val as any }))}
                                    options={[
                                        { label: 'Cabelos', value: 'Cabelos' },
                                        { label: 'Elétricos', value: 'Elétricos' },
                                        { label: 'Móveis', value: 'Móveis' },
                                        { label: 'Linhas', value: 'Linhas' }
                                    ]}
                                />
                                <CustomDropdown
                                    label="SUBCATEGORIA"
                                    value={formData.subcategory}
                                    onChange={(val) => setFormData((prev: any) => ({ ...prev, subcategory: val }))}
                                    searchable={true}
                                    options={[
                                        // Cabelos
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
                                        { label: 'Óleos Capilares', value: 'Óleos Capilares' },
                                        // Elétricos
                                        { label: 'Secadores', value: 'Secadores' },
                                        { label: 'Pranchas', value: 'Pranchas' },
                                        { label: 'Babyliss', value: 'Babyliss' },
                                        { label: 'Modeladores', value: 'Modeladores' },
                                        { label: 'Chapinhas', value: 'Chapinhas' },
                                        { label: 'Escovas Rotativas', value: 'Escovas Rotativas' },
                                        { label: 'Difusores', value: 'Difusores' },
                                        // Móveis
                                        { label: 'Cadeiras', value: 'Cadeiras' },
                                        { label: 'Lavatórios', value: 'Lavatórios' },
                                        { label: 'Espelhos', value: 'Espelhos' },
                                        { label: 'Carrinhos', value: 'Carrinhos' },
                                        { label: 'Bancadas', value: 'Bancadas' },
                                        { label: 'Poltronas', value: 'Poltronas' },
                                        { label: 'Armários', value: 'Armários' },
                                        // Linhas
                                        { label: 'Esmaltes', value: 'Esmaltes' },
                                        { label: 'Bases', value: 'Bases' },
                                        { label: 'Removedores', value: 'Removedores' },
                                        { label: 'Alicates', value: 'Alicates' },
                                        { label: 'Lixas', value: 'Lixas' },
                                        { label: 'Palitos', value: 'Palitos' },
                                        { label: 'Adesivos', value: 'Adesivos' },
                                        { label: 'Gel', value: 'Gel' },
                                        { label: 'Acrílico', value: 'Acrílico' }
                                    ]}
                                />
                            </div>

                            {formData.category === 'Cabelos' && (formData.subcategory === 'Coloração' || formData.subcategory === 'Tonalizante') && (
                                <div className="animate-fade-in">
                                    <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>NUMERAÇÃO DA COLORAÇÃO</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <Input
                                            id="coloration-input"
                                            name="coloration-input"
                                            value={currentColoration}
                                            onChange={(e) => setCurrentColoration(e.target.value)}
                                            placeholder="Ex: 7.1"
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
                                    {colorations.length === 0 && (
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            Digite a numeração e pressione Enter ou clique no + para adicionar.
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="input-group">
                                <label className="label" style={{ marginBottom: '0.75rem', display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-muted)' }}>DESCRIÇÃO</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="input"
                                    style={{
                                        height: '140px',
                                        padding: '1rem',
                                        resize: 'vertical',
                                        width: '100%',
                                        lineHeight: '1.5',
                                        borderRadius: 'var(--radius)'
                                    }}
                                    placeholder="Descreva os detalhes do produto, modo de uso, benefícios..."
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'pricing' && (
                        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                            <div className="card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                    <DollarSign size={18} className="text-accent-green" />
                                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Precificação</h4>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <Input
                                        label="PREÇO DE VENDA (R$)"
                                        id="price"
                                        name="price"
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                        style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent-green)' }}
                                    />
                                    <Input
                                        label="PREÇO DE CUSTO (R$)"
                                        id="costPrice"
                                        name="costPrice"
                                        type="number"
                                        step="0.01"
                                        value={formData.costPrice || 0}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                    <Box size={18} className="text-accent-blue" />
                                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Controle de Estoque</h4>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <Input
                                        label="ESTOQUE ATUAL"
                                        id="stock"
                                        name="stock"
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => {
                                            const newStock = parseFloat(e.target.value) || 0;
                                            const minStock = formData.minStock || 10;
                                            let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                            if (newStock === 0) newStatus = 'Esgotado';
                                            else if (newStock < minStock) newStatus = 'Baixo estoque';

                                            setFormData((prev: any) => ({
                                                ...prev,
                                                stock: e.target.value,
                                                status: newStatus
                                            }));
                                        }}
                                        required
                                    />
                                    <Input
                                        label="ESTOQUE MÍNIMO"
                                        id="minStock"
                                        name="minStock"
                                        type="number"
                                        value={formData.minStock || 10}
                                        onChange={(e) => {
                                            const newMinStock = parseFloat(e.target.value) || 0;
                                            const currentStock = parseFloat(formData.stock) || 0;
                                            let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                            if (currentStock === 0) newStatus = 'Esgotado';
                                            else if (currentStock < newMinStock) newStatus = 'Baixo estoque';

                                            setFormData((prev: any) => ({
                                                ...prev,
                                                minStock: e.target.value,
                                                status: newStatus
                                            }));
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'media' && (
                        <div className="animate-fade-in">
                            <div className="input-group">
                                <label className="label" style={{ marginBottom: '1rem', display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em' }}>IMAGEM DO PRODUTO</label>
                                <div className="file-upload-wrapper" style={{
                                    border: '2px dashed var(--border)',
                                    borderRadius: 'var(--radius)',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                    height: '300px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }} onClick={() => document.getElementById('image-upload')?.click()}>
                                    {formData.image ? (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}>
                                            <img
                                                src={formData.image}
                                                alt="Preview"
                                                style={{
                                                    maxWidth: '100%',
                                                    maxHeight: '100%',
                                                    objectFit: 'contain',
                                                    borderRadius: '4px'
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setFormData((prev: any) => ({ ...prev, image: '' })); }}
                                                style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    right: '10px',
                                                    background: '#ef4444',
                                                    color: '#fff',
                                                    border: 'none',
                                                    borderRadius: '50%',
                                                    padding: '6px',
                                                    cursor: 'pointer',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                    zIndex: 10
                                                }}
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ padding: '2rem', color: 'var(--text-muted)', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
                                            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}>
                                                <Upload size={40} style={{ opacity: 0.7 }} />
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Clique para enviar imagem</p>
                                                <p style={{ fontSize: '12px', opacity: 0.7 }}>PNG, JPG ou WEBP (Max. 5MB)</p>
                                            </div>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        id="image-upload"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="form-actions" style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button
                        type="button"
                        className="btn-action-outline"
                        onClick={onCancel}
                        style={{ padding: '0.75rem 1.5rem' }}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="btn-add-product"
                        style={{ padding: '0.75rem 2rem', fontWeight: 600 }}
                    >
                        Salvar Alterações
                    </button>
                </div>
            </form>

            {/* Crop Modal */}
            <ImageCropper
                isOpen={isCropModalOpen}
                onClose={() => { setIsCropModalOpen(false); setSelectedFile(null); }}
                onComplete={handleCropComplete}
                imageFile={selectedFile}
            />
        </>
    );
}
