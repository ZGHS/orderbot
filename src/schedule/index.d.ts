export declare function executeAllCrawlTasks(): Promise<void>;
export declare function startSchedule(): void;
export declare function stopSchedule(): void;
export declare function runCrawlManually(): Promise<void>;
export declare function getScheduleStatus(): {
    enabled: boolean;
    cron: string;
    running: boolean;
};
//# sourceMappingURL=index.d.ts.map