export interface NCMItem {
    codigo: string;
    descricao: string;
}

/**
 * Serviço de Integração com a Tabela Oficial de NCM do Governo Federal (BrasilAPI / Receita Federal)
 */
export const ncmService = {
    /**
     * Sugere o NCM oficial com base na Categoria, Subcategoria e Nome do Produto
     */
    getSuggestedNcm(category: string, subcategory?: string, name?: string): { code: string; label: string } | null {
        const cleanSub = (subcategory || '').toLowerCase();
        const cleanName = (name || '').toLowerCase();

        // 1. Cabelos
        if (category === 'Cabelos' || cleanName.includes('shampoo') || cleanName.includes('progressiva') || cleanName.includes('mascara')) {
            if (cleanSub.includes('shampoo') || cleanName.includes('shampoo')) {
                return { code: '33051000', label: '3305.10.00 - Shampoos' };
            }
            if (cleanSub.includes('progressiva') || cleanSub.includes('tonalizante') || cleanSub.includes('coloração') || cleanSub.includes('descolorante') || cleanName.includes('botox') || cleanName.includes('progressiva') || cleanName.includes('alisamento')) {
                return { code: '33052000', label: '3305.20.00 - Preparações para desfrisagem/ondulação' };
            }
            if (cleanSub.includes('laquê') || cleanName.includes('laquê') || cleanName.includes('spray fixador')) {
                return { code: '33053000', label: '3305.30.00 - Laquês para o cabelo' };
            }
            // Outras preparações capilares (Máscaras, Condicionadores, Matizadores, Tratamentos, etc.)
            return { code: '33059000', label: '3305.90.00 - Outras preparações capilares (Máscaras, Condicionadores, Óleos)' };
        }

        // 2. Elétricos
        if (category === 'Elétricos' || cleanSub.includes('secador') || cleanSub.includes('prancha') || cleanSub.includes('babyliss')) {
            if (cleanSub.includes('secador') || cleanName.includes('secador')) {
                return { code: '85163100', label: '8516.31.00 - Secadores de cabelo' };
            }
            return { code: '85163200', label: '8516.32.00 - Outros aparelhos para arranjos do cabelo (Pranchas, Modeladores)' };
        }

        // 3. Linhas (Manicure / Unhas)
        if (category === 'Linhas' || cleanSub.includes('esmalte') || cleanSub.includes('alicate') || cleanSub.includes('lixa')) {
            if (cleanSub.includes('alicate') || cleanSub.includes('lixa') || cleanSub.includes('palito')) {
                return { code: '82142000', label: '8214.20.00 - Utensílios e limas de manicuros/pedicuros' };
            }
            return { code: '33043000', label: '3304.30.00 - Preparações para manicuros ou pedicuros (Esmaltes, Bases)' };
        }

        // 4. Móveis
        if (category === 'Móveis' || cleanSub.includes('cadeira') || cleanSub.includes('lavatório')) {
            return { code: '94021000', label: '9402.10.00 - Cadeiras de cabeleireiro e partes' };
        }

        return null;
    },

    /**
     * Busca NCMs na API Oficial do Governo (BrasilAPI)
     */
    async searchOfficialNcm(query: string): Promise<NCMItem[]> {
        if (!query || query.trim().length < 2) return [];

        const cleanQuery = query.replace(/\./g, '').trim();

        try {
            // Se for um código exato de 8 dígitos ou busca por texto
            const isCode = /^\d+$/.test(cleanQuery);
            const url = isCode
                ? `https://brasilapi.com.br/api/ncm/v1/${cleanQuery}`
                : `https://brasilapi.com.br/api/ncm/v1?search=${encodeURIComponent(cleanQuery)}`;

            const res = await fetch(url);
            if (!res.ok) return [];

            const data = await res.json();

            if (Array.isArray(data)) {
                return data.map(item => ({
                    codigo: item.codigo.replace(/\./g, ''),
                    descricao: `${item.codigo} - ${item.descricao}`
                }));
            } else if (data && data.codigo) {
                return [{
                    codigo: data.codigo.replace(/\./g, ''),
                    descricao: `${data.codigo} - ${data.descricao}`
                }];
            }
        } catch (e) {
            console.error('Erro ao buscar NCM na BrasilAPI:', e);
        }

        return [];
    }
};
