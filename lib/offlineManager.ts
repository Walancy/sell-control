type PendingOperation = {
    id: string;
    type: 'create' | 'update' | 'delete';
    entity: 'product' | 'customer' | 'order' | 'brand';
    data: any;
    timestamp: number;
};

class OfflineManager {
    private pendingQueue: PendingOperation[] = [];
    private isOnline: boolean = true;
    private syncInProgress: boolean = false;

    constructor() {
        this.loadPendingOperations();
        this.setupOnlineListener();
    }

    private loadPendingOperations() {
        if (typeof window === 'undefined') return;

        try {
            const stored = localStorage.getItem('offline-queue');
            if (stored) {
                this.pendingQueue = JSON.parse(stored);
            }
        } catch (error) {
            console.error('Error loading offline queue:', error);
        }
    }

    private savePendingOperations() {
        if (typeof window === 'undefined') return;

        try {
            localStorage.setItem('offline-queue', JSON.stringify(this.pendingQueue));
        } catch (error) {
            console.error('Error saving offline queue:', error);
        }
    }

    private setupOnlineListener() {
        if (typeof window !== 'undefined') {
            this.isOnline = navigator.onLine;

            window.addEventListener('online', () => {
                console.log('🌐 Conexão restaurada! Sincronizando dados...');
                this.isOnline = true;
                this.syncPendingOperations();
            });

            window.addEventListener('offline', () => {
                console.log('📴 Sem conexão. Modo offline ativado.');
                this.isOnline = false;
            });
        }
    }

    addOperation(operation: Omit<PendingOperation, 'id' | 'timestamp'>) {
        const newOp: PendingOperation = {
            ...operation,
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: Date.now()
        };

        this.pendingQueue.push(newOp);
        this.savePendingOperations();

        console.log(`📦 Operação salva localmente: ${operation.type} ${operation.entity}`);

        // Try to sync immediately if online
        if (this.isOnline) {
            this.syncPendingOperations();
        }
    }

    async syncPendingOperations() {
        if (this.syncInProgress || this.pendingQueue.length === 0) {
            return;
        }

        this.syncInProgress = true;
        const operations = [...this.pendingQueue];

        console.log(`🔄 Sincronizando ${operations.length} operação(ões) pendente(s)...`);

        for (const operation of operations) {
            try {
                await this.executeOperation(operation);
                // Remove from queue on success
                this.pendingQueue = this.pendingQueue.filter(op => op.id !== operation.id);
                this.savePendingOperations();
                console.log(`✅ Operação sincronizada: ${operation.type} ${operation.entity}`);
            } catch (error) {
                console.error(`❌ Erro ao sincronizar operação ${operation.id}:`, error);
                // Keep in queue for retry
            }
        }

        this.syncInProgress = false;

        if (this.pendingQueue.length === 0) {
            console.log('✨ Todas as operações foram sincronizadas!');
        }
    }

    private async executeOperation(operation: PendingOperation) {
        const { supabase } = await import('./supabase');

        switch (operation.entity) {
            case 'product':
                return this.syncProduct(operation, supabase);
            case 'customer':
                return this.syncCustomer(operation, supabase);
            case 'order':
                return this.syncOrder(operation, supabase);
            case 'brand':
                return this.syncBrand(operation, supabase);
            default:
                throw new Error(`Unknown entity: ${operation.entity}`);
        }
    }

    private async syncProduct(operation: PendingOperation, supabase: any) {
        switch (operation.type) {
            case 'create':
                const { error: createError } = await supabase
                    .from('products')
                    .insert([operation.data]);
                if (createError) throw createError;
                break;
            case 'update':
                const { error: updateError } = await supabase
                    .from('products')
                    .update(operation.data.updates)
                    .eq('id', operation.data.id);
                if (updateError) throw updateError;
                break;
            case 'delete':
                const { error: deleteError } = await supabase
                    .from('products')
                    .delete()
                    .eq('id', operation.data.id);
                if (deleteError) throw deleteError;
                break;
        }
    }

    private async syncCustomer(operation: PendingOperation, supabase: any) {
        switch (operation.type) {
            case 'create':
                const { error: createError } = await supabase
                    .from('customers')
                    .insert([operation.data]);
                if (createError) throw createError;
                break;
            case 'update':
                const { error: updateError } = await supabase
                    .from('customers')
                    .update(operation.data.updates)
                    .eq('id', operation.data.id);
                if (updateError) throw updateError;
                break;
            case 'delete':
                const { error: deleteError } = await supabase
                    .from('customers')
                    .delete()
                    .eq('id', operation.data.id);
                if (deleteError) throw deleteError;
                break;
        }
    }

    private async syncOrder(operation: PendingOperation, supabase: any) {
        switch (operation.type) {
            case 'create':
                // Insert order
                const { data: newOrder, error: orderError } = await supabase
                    .from('orders')
                    .insert([operation.data.order])
                    .select()
                    .single();
                if (orderError) throw orderError;

                // Insert order items
                const itemsWithOrderId = operation.data.items.map((item: any) => ({
                    ...item,
                    order_id: newOrder.id
                }));

                const { error: itemsError } = await supabase
                    .from('order_items')
                    .insert(itemsWithOrderId);
                if (itemsError) throw itemsError;
                break;
            case 'update':
                const { error: updateError } = await supabase
                    .from('orders')
                    .update(operation.data.updates)
                    .eq('id', operation.data.id);
                if (updateError) throw updateError;
                break;
            case 'delete':
                const { error: deleteError } = await supabase
                    .from('orders')
                    .delete()
                    .eq('id', operation.data.id);
                if (deleteError) throw deleteError;
                break;
        }
    }

    private async syncBrand(operation: PendingOperation, supabase: any) {
        switch (operation.type) {
            case 'create':
                const { error: createError } = await supabase
                    .from('brands')
                    .insert([operation.data]);
                if (createError) throw createError;
                break;
            case 'update':
                const { error: updateError } = await supabase
                    .from('brands')
                    .update(operation.data.updates)
                    .eq('id', operation.data.id);
                if (updateError) throw updateError;
                break;
            case 'delete':
                const { error: deleteError } = await supabase
                    .from('brands')
                    .delete()
                    .eq('id', operation.data.id);
                if (deleteError) throw deleteError;
                break;
        }
    }

    isOffline(): boolean {
        return !this.isOnline;
    }

    getPendingCount(): number {
        return this.pendingQueue.length;
    }

    clearQueue() {
        this.pendingQueue = [];
        this.savePendingOperations();
    }
}

export const offlineManager = new OfflineManager();
