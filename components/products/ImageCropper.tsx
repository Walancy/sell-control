import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface ImageCropperProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (croppedImage: string) => void;
    imageFile: File | null;
}

export function ImageCropper({ isOpen, onClose, onComplete, imageFile }: ImageCropperProps) {
    const [crop, setCrop] = useState<Crop>();
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
    const [imgSrc, setImgSrc] = useState<string | null>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    const blobUrlRef = useRef<string[]>([]);

    // Cleanup URLs when component unmounts or imageFile changes
    useEffect(() => {
        return () => {
            blobUrlRef.current.forEach(url => URL.revokeObjectURL(url));
            blobUrlRef.current = [];
        };
    }, [imageFile]);

    useEffect(() => {
        if (!imageFile) {
            setImgSrc(null);
            return;
        }

        const processImage = async () => {
            const originalUrl = URL.createObjectURL(imageFile);
            blobUrlRef.current.push(originalUrl);

            const img = new Image();
            img.src = originalUrl;

            await new Promise((resolve) => {
                img.onload = resolve;
            });

            const MAX_DIMENSION = 1200;
            let width = img.width;
            let height = img.height;

            // If image is small enough, use original
            if (width <= MAX_DIMENSION && height <= MAX_DIMENSION) {
                setImgSrc(originalUrl);
                return;
            }

            // Calculate new dimensions
            if (width > height) {
                if (width > MAX_DIMENSION) {
                    height *= MAX_DIMENSION / width;
                    width = MAX_DIMENSION;
                }
            } else {
                if (height > MAX_DIMENSION) {
                    width *= MAX_DIMENSION / height;
                    height = MAX_DIMENSION;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => {
                    if (blob) {
                        const resizedUrl = URL.createObjectURL(blob);
                        blobUrlRef.current.push(resizedUrl);
                        setImgSrc(resizedUrl);
                    } else {
                        setImgSrc(originalUrl);
                    }
                }, imageFile.type, 0.9);
            } else {
                setImgSrc(originalUrl);
            }
        };

        processImage();
    }, [imageFile]);

    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        const crop = {
            unit: '%',
            width: 100,
            height: 100,
            x: 0,
            y: 0
        };
        setCrop(crop as any);
        // Set initial completed crop to full image
        setCompletedCrop({
            unit: 'px',
            width: width,
            height: height,
            x: 0,
            y: 0
        });
    }

    const getCroppedImg = (image: HTMLImageElement, crop: PixelCrop): string => {
        const canvas = document.createElement('canvas');
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;
        canvas.width = crop.width;
        canvas.height = crop.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('No 2d context');
        }

        ctx.drawImage(
            image,
            crop.x * scaleX,
            crop.y * scaleY,
            crop.width * scaleX,
            crop.height * scaleY,
            0,
            0,
            crop.width,
            crop.height
        );

        return canvas.toDataURL('image/png');
    }

    const handleSave = () => {
        if (imgRef.current && completedCrop) {
            try {
                const croppedImage = getCroppedImg(imgRef.current, completedCrop);
                onComplete(croppedImage);
                onClose();
            } catch (e) {
                console.error('Error cropping image:', e);
            }
        } else if (imgRef.current && !completedCrop) {
            // If no crop interaction happened but image is loaded, save the whole image
            // Or just use the initial full crop
            // For now, let's assume onImageLoad sets the initial crop so completedCrop should be set if the user clicks save immediately?
            // Actually onImageLoad sets 'crop' state. 'completedCrop' is set via onComplete callback of ReactCrop.
            // ReactCrop calls onComplete on mount/change?
            // Let's ensure we handle the case where user just clicks save.
            // We can default to the full image if completedCrop is missing but that might be complex.
            // Better: The user sees the crop box (100%), so completedCrop should be populated by ReactCrop shortly after mount.
        }
    };

    if (!isOpen || !imgSrc) return null;

    // Ensure document body exists (client-side)
    if (typeof document === 'undefined') return null;

    return createPortal(
        <div className="overlay" style={{ zIndex: 10000 }}>
            <div className="modal-content" style={{ maxWidth: '900px', width: '90vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                <div className="modal-header">
                    <h3 className="modal-title">Ajustar Imagem</h3>
                    <button onClick={onClose} className="close-btn">
                        <X size={18} />
                    </button>
                </div>

                <div style={{
                    position: 'relative',
                    flex: 1,
                    background: '#000',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '1rem',
                    minHeight: '320px'
                }}>
                    <ReactCrop
                        crop={crop}
                        onChange={(c) => setCrop(c)}
                        onComplete={(c) => setCompletedCrop(c)}
                        style={{ maxWidth: '100%', maxHeight: '100%' }}
                    >
                        <img
                            ref={imgRef}
                            src={imgSrc}
                            alt="Crop me"
                            onLoad={onImageLoad}
                            style={{
                                maxWidth: '100%',
                                maxHeight: 'calc(75vh - 140px)',
                                objectFit: 'contain',
                                display: 'block'
                            }}
                        />
                    </ReactCrop>
                </div>

                <div className="form-actions">
                    <button className="btn-action-outline" onClick={onClose}>Cancelar</button>
                    <button className="btn-add-product" onClick={handleSave}>Salvar Recorte</button>
                </div>
            </div>
        </div>,
        document.body
    );
}
