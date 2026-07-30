export interface TickerItem {
    id?: number;
    type?: 'notice' | 'coupon';
    text: string;
    bold_text?: string;
    tag?: string;
    link?: string;
    coupon_id?: number | null;
    coupon_code?: string;
    is_active: boolean;
    display_order: number;
    starts_at?: string | null;
    expires_at?: string | null;
}
