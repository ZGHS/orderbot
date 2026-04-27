"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeAllCrawlTasks = executeAllCrawlTasks;
exports.startSchedule = startSchedule;
exports.stopSchedule = stopSchedule;
exports.runCrawlManually = runCrawlManually;
exports.getScheduleStatus = getScheduleStatus;
const node_schedule_1 = __importDefault(require("node-schedule"));
const config_1 = require("../config");
const browser_1 = require("../browser");
const db_1 = require("../db");
// 定时任务实例
let scheduleJob = null;
// 执行所有爬取任务
function executeAllCrawlTasks() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const websites = yield (0, config_1.getWebsiteConfigs)();
            for (const website of websites) {
                for (const account of website.accounts) {
                    if (website.id && account.id) {
                        console.log(`开始爬取 ${website.name} - ${account.username}`);
                        // 执行爬取任务
                        const result = yield (0, browser_1.executeCrawlTask)(website.url, website.login_url, account.username, account.password, website.id, account.id);
                        if (result.success && result.orders.length > 0) {
                            // 保存订单数据
                            for (const orderData of result.orders) {
                                yield (0, db_1.insertOrder)({
                                    order_number: orderData.orderNumber,
                                    website_id: website.id,
                                    account_id: account.id,
                                    order_date: orderData.orderDate,
                                    total_amount: orderData.totalAmount,
                                    items: orderData.items.map(item => ({
                                        product_name: item.productName,
                                        quantity: item.quantity,
                                        price: item.price
                                    }))
                                });
                            }
                            console.log(`成功保存 ${result.orders.length} 个订单`);
                        }
                    }
                }
            }
        }
        catch (error) {
            console.error('执行爬取任务失败:', error);
        }
    });
}
// 启动定时任务
function startSchedule() {
    const scheduleConfig = (0, config_1.getScheduleConfig)();
    if (!scheduleConfig.enabled) {
        console.log('定时任务已禁用');
        return;
    }
    // 取消现有的定时任务
    if (scheduleJob) {
        scheduleJob.cancel();
    }
    // 创建新的定时任务
    scheduleJob = node_schedule_1.default.scheduleJob(scheduleConfig.cron, () => __awaiter(this, void 0, void 0, function* () {
        console.log('执行定时爬取任务');
        yield executeAllCrawlTasks();
    }));
    console.log(`定时任务已启动，执行周期: ${scheduleConfig.cron}`);
}
// 停止定时任务
function stopSchedule() {
    if (scheduleJob) {
        scheduleJob.cancel();
        scheduleJob = null;
        console.log('定时任务已停止');
    }
}
// 手动执行爬取任务
function runCrawlManually() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('手动执行爬取任务');
        yield executeAllCrawlTasks();
    });
}
// 获取定时任务状态
function getScheduleStatus() {
    const scheduleConfig = (0, config_1.getScheduleConfig)();
    return {
        enabled: scheduleConfig.enabled,
        cron: scheduleConfig.cron,
        running: !!scheduleJob
    };
}
