export declare function initDatabase(): Promise<any>;
export declare function getDatabase(): any;
export declare function checkOrderExists(orderNumber: string, websiteId: number): Promise<boolean>;
export declare function insertOrder(order: {
    order_number: string;
    website_id: number;
    account_id: number;
    order_date: string;
    total_amount: number;
    items: {
        product_name: string;
        quantity: number;
        price: number;
    }[];
}): Promise<any>;
export declare function getOrders(limit?: number, offset?: number): Promise<any>;
export declare function logTask(websiteId: number, accountId: number, status: string, message?: string): Promise<void>;
export declare function getTaskLogs(limit?: number, offset?: number): Promise<any>;
export declare function addWebsite(website: {
    name: string;
    url: string;
    login_url: string;
}): Promise<any>;
export declare function getWebsites(): Promise<any>;
export declare function addAccount(account: {
    website_id: number;
    username: string;
    password: string;
}): Promise<any>;
export declare function getAccounts(websiteId?: number): Promise<any>;
//# sourceMappingURL=index.d.ts.map