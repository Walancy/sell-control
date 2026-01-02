import { Order, Customer } from '@/lib/types';

export function formatOrderForNFe(order: Order, customer: Customer) {
    const data = `
═══════════════════════════════════════════════════════
           DADOS PARA EMISSÃO DE NOTA FISCAL
═══════════════════════════════════════════════════════

📋 INFORMAÇÕES DO PEDIDO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Número do Pedido: #${(order.id || '').slice(0, 8).toUpperCase()}
Data de Emissão: ${new Date(order.date).toLocaleDateString('pt-BR')}
Natureza da Operação: Venda de Mercadoria
Tipo de Documento: NF-e (Nota Fiscal Eletrônica)

👤 DADOS DO DESTINATÁRIO (CLIENTE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Nome/Razão Social: ${customer.name}
${customer.type === 'PF' ? 'CPF' : 'CNPJ'}: ${customer.document}
Email: ${customer.email}
Telefone: ${customer.phone}

📍 ENDEREÇO DE ENTREGA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Logradouro: ${customer.address.street}
Número: ${customer.address.number}
Complemento: ${customer.address.complement || 'N/A'}
Bairro: ${customer.address.neighborhood}
Cidade: ${customer.address.city}
Estado: ${customer.address.state}
CEP: ${customer.address.zipCode}

📦 PRODUTOS/SERVIÇOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${(order.items || []).map((item, index) => `
Item ${index + 1}:
  Código: ${(item.product_id || '').slice(0, 8).toUpperCase()}
  Descrição: ${item.product?.name || 'Produto não encontrado'}
  Quantidade: ${item.quantity}
  Unidade: ${item.product?.unit || 'UN'}
  Valor Unitário: R$ ${item.price.toFixed(2)}
  Valor Total: R$ ${(item.quantity * item.price).toFixed(2)}
  CFOP: ${item.product?.cfop || '5102'} (${item.product?.cfop === '5102' ? 'Venda dentro do estado (PR)' : 'Verificar CFOP'})
  NCM: ${item.product?.ncm || '00000000'} ${!item.product?.ncm ? '(Verificar NCM correto do produto)' : ''}
`).join('\n')}

💰 VALORES TOTAIS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal dos Produtos: R$ ${order.total.toFixed(2)}
Desconto: R$ 0,00
Valor Total da Nota: R$ ${order.total.toFixed(2)}

💳 DADOS DE PAGAMENTO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Forma de Pagamento: ${order.payment_method}
Status do Pagamento: ${order.payment_status}

📝 OBSERVAÇÕES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Verificar e ajustar o NCM de cada produto
- Confirmar CFOP conforme operação (5102 para venda dentro do estado)
- Verificar alíquotas de impostos aplicáveis
- Pedido gerado pelo sistema Marialis Control

═══════════════════════════════════════════════════════
           DADOS COPIADOS COM SUCESSO!
═══════════════════════════════════════════════════════
`;

    return data.trim();
}

export function generateCSVForNFe(order: Order, customer: Customer) {
    const headers = [
        'Item',
        'Código Produto',
        'Descrição',
        'NCM',
        'CFOP',
        'Unidade',
        'Quantidade',
        'Valor Unitário',
        'Valor Total',
        'Alíquota ICMS'
    ];

    const rows = (order.items || []).map((item, index) => [
        (index + 1).toString(),
        (item.product_id || '').slice(0, 8).toUpperCase(),
        item.product?.name || 'Produto não encontrado',
        item.product?.ncm || '00000000', // NCM cadastrado ou padrão
        item.product?.cfop || '5102', // CFOP cadastrado ou padrão PR
        item.product?.unit || 'UN', // Unidade cadastrada ou padrão
        item.quantity.toString(),
        item.price.toFixed(2).replace('.', ','),
        (item.quantity * item.price).toFixed(2).replace('.', ','),
        '18' // Alíquota padrão - ajustar conforme necessário
    ]);

    const csv = [
        headers.join(';'),
        ...rows.map(row => row.join(';'))
    ].join('\n');

    return csv;
}

export function downloadCSV(order: Order, customer: Customer) {
    const csv = generateCSVForNFe(order, customer);

    // Adicionar BOM UTF-8 para garantir que o Excel leia corretamente
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csv;

    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `nfe_pedido_${(order.id || '').slice(0, 8)}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Limpar o URL após o download
        setTimeout(() => URL.revokeObjectURL(url), 100);
    }
}

export async function copyToClipboard(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}
