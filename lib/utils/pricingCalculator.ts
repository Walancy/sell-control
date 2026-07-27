export interface TaxRates {
    icms: number;
    pis: number;
    cofins: number;
    others: number;
}

export function calculatePriceFromMargin(cost: number, marginPct: number, currentTaxes: TaxRates): number {
    const totalTaxPct = (currentTaxes.icms || 0) + (currentTaxes.pis || 0) + (currentTaxes.cofins || 0);
    const fixedOtherCost = currentTaxes.others || 0;

    if (totalTaxPct >= 100) return 0;
    const taxMultiplier = 1 - (totalTaxPct / 100);

    if (cost > 0) {
        const desiredProfit = cost * (marginPct / 100);
        const subtotal = cost + desiredProfit + fixedOtherCost;
        const price = subtotal / taxMultiplier;
        return Math.max(0, Number(price.toFixed(2)));
    } else {
        const denominator = taxMultiplier - (marginPct / 100);
        if (denominator <= 0) return 0;
        const price = fixedOtherCost / denominator;
        return Math.max(0, Number(price.toFixed(2)));
    }
}

export function calculateMarginFromPrice(price: number, cost: number, currentTaxes: TaxRates): number {
    if (price <= 0) return 0;
    const totalTaxPct = (currentTaxes.icms || 0) + (currentTaxes.pis || 0) + (currentTaxes.cofins || 0);
    const fixedOtherCost = currentTaxes.others || 0;
    const totalTaxesVal = (price * totalTaxPct / 100) + fixedOtherCost;
    const netProfit = price - cost - totalTaxesVal;

    if (cost > 0) {
        const marginPct = (netProfit / cost) * 100;
        return Number(marginPct.toFixed(2));
    } else {
        const marginPct = (netProfit / price) * 100;
        return Number(marginPct.toFixed(2));
    }
}
