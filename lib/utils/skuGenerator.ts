/**
 * Helper para gerar sugestão de SKU a partir do nome e peso/medida do produto.
 * Exemplo: Nome "Blond - Mascara" e peso 1kg = BLD-MSC-1KG
 */
export function generateSuggestedSku(name: string, weight?: number, unit?: string): string {
    if (!name || !name.trim()) return '';

    // Sanitizar acentos e caracteres especiais
    const cleanName = name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9\s-]/g, "");

    // Separar palavras por espaço ou hífen
    const words = cleanName
        .split(/[\s-]+/)
        .filter(w => w.trim().length > 0);

    if (words.length === 0) return '';

    // Pega até 3 palavras principais
    const wordCodes = words.slice(0, 3).map(word => {
        const uppercaseWord = word.toUpperCase();
        if (uppercaseWord.length <= 3) {
            return uppercaseWord;
        }

        // Tentar extrair consoantes principais (ex: BLOND -> BLND -> BLD, MASCARA -> MSCR -> MSC)
        const consonants = uppercaseWord.replace(/[AEIOU]/g, '');
        if (consonants.length >= 3) {
            return consonants.substring(0, 3);
        } else {
            // Se tiver menos de 3 consoantes, completa com letras da palavra
            return (consonants + uppercaseWord).substring(0, 3);
        }
    });

    // Formatar peso + unidade (ex: 1KG, 500G, 300ML, 1L)
    let weightPart = '';
    if (weight && weight > 0) {
        const formattedWeight = Number.isInteger(weight) ? weight.toString() : weight.toString().replace('.', '');
        const unitSuffix = (unit || 'ML').toUpperCase();
        weightPart = `${formattedWeight}${unitSuffix}`;
    }

    const parts = [...wordCodes];
    if (weightPart) {
        parts.push(weightPart);
    }

    return parts.join('-');
}
