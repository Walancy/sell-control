// Client-side flat-color background removal for images inserted into the banner
// editor. Samples the color at the four corners of the image (assuming the photo
// was shot against a uniform background touching the edges, as most product
// photos are) and makes every pixel close enough to that color transparent, with
// a soft falloff band at the edge of the tolerance for anti-aliasing.
export async function removeSolidBackground(src: string, tolerance: number = 32): Promise<string> {
    const img = await loadImage(src);

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const { width, height } = canvas;
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const corners = [
        pixelAt(data, width, 0, 0),
        pixelAt(data, width, width - 1, 0),
        pixelAt(data, width, 0, height - 1),
        pixelAt(data, width, width - 1, height - 1)
    ];
    const bg = {
        r: Math.round(corners.reduce((s, c) => s + c.r, 0) / corners.length),
        g: Math.round(corners.reduce((s, c) => s + c.g, 0) / corners.length),
        b: Math.round(corners.reduce((s, c) => s + c.b, 0) / corners.length)
    };

    const softness = Math.max(1, Math.round(tolerance * 0.5));

    for (let i = 0; i < data.length; i += 4) {
        const dist = colorDistance(data[i], data[i + 1], data[i + 2], bg.r, bg.g, bg.b);
        if (dist <= tolerance) {
            data[i + 3] = 0;
        } else if (dist <= tolerance + softness) {
            const fade = (dist - tolerance) / softness;
            data[i + 3] = Math.round(data[i + 3] * fade);
        }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/png');
}

function pixelAt(data: Uint8ClampedArray, width: number, x: number, y: number) {
    const i = (y * width + x) * 4;
    return { r: data[i], g: data[i + 1], b: data[i + 2] };
}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) {
    return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Falha ao carregar a imagem'));
        img.src = src;
    });
}
