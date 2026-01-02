import React from 'react';
import { Product } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface ProductCardProps {
    product: Product;
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
}

export function ProductCard({ product, onEdit, onDelete }: ProductCardProps) {
    return (
        <Card className="product-card group">
            <div className="product-image-container">
                <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                />
                <div className="category-badge-container">
                    <span className="category-badge">
                        {product.category}
                    </span>
                </div>
            </div>
            <CardHeader className="product-header">
                <div className="product-title-row">
                    <h3 className="product-title" title={product.name}>{product.name}</h3>
                    <span className="product-price">${product.price.toFixed(2)}</span>
                </div>
            </CardHeader>
            <CardContent className="product-content">
                <p className="product-description">{product.description}</p>
                <div className="stock-indicator">
                    <div className={`stock-dot ${product.stock > 10 ? 'stock-high' : 'stock-low'}`}></div>
                    <p className="stock-text">Stock: {product.stock}</p>
                </div>
            </CardContent>
            <CardFooter className="product-footer">
                <Button variant="outline" size="sm" className="edit-btn" onClick={() => onEdit(product)}>
                    Edit
                </Button>
                <Button variant="destructive" size="sm" className="delete-btn" onClick={() => onDelete(product.id)}>
                    🗑️
                </Button>
            </CardFooter>
        </Card>
    );
}
