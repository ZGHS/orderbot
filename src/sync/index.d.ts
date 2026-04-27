export declare function syncOrdersToERP(): Promise<{
    success: boolean;
    message: string;
}>;
export declare function syncOrderToERP(orderId: number): Promise<{
    success: boolean;
    message: string;
}>;
export declare function getSyncStatus(): Promise<{
    total_orders: any;
    synced_orders: any;
    pending_orders: any;
    erp_enabled: boolean;
}>;
//# sourceMappingURL=index.d.ts.map