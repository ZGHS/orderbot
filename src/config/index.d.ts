export interface WebsiteConfig {
    id?: number;
    name: string;
    url: string;
    login_url: string;
    accounts: AccountConfig[];
}
export interface AccountConfig {
    id?: number;
    username: string;
    password: string;
}
export interface AppConfig {
    websites: WebsiteConfig[];
    schedule: {
        enabled: boolean;
        cron: string;
    };
    erp: {
        enabled: boolean;
        url: string;
        api_key: string;
    };
}
export declare function readConfig(): AppConfig;
export declare function writeConfig(config: AppConfig): void;
export declare function addWebsiteConfig(website: WebsiteConfig): Promise<number>;
export declare function getWebsiteConfigs(): Promise<WebsiteConfig[]>;
export declare function updateConfig(updates: Partial<AppConfig>): void;
export declare function getScheduleConfig(): {
    enabled: boolean;
    cron: string;
};
export declare function getERPConfig(): {
    enabled: boolean;
    url: string;
    api_key: string;
};
//# sourceMappingURL=index.d.ts.map