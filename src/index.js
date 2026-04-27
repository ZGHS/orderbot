"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("./db");
const captcha_1 = require("./captcha");
const browser_1 = require("./browser");
const schedule_1 = require("./schedule");
const sync_1 = require("./sync");
const logger_1 = require("./utils/logger");
// 初始化函数
async function init() {
    try {
        logger_1.log.info('开始初始化系统...');
        // 初始化数据库
        await (0, db_1.initDatabase)();
        logger_1.log.info('数据库初始化完成');
        // 初始化验证码识别
        await (0, captcha_1.initCaptchaWorker)();
        logger_1.log.info('验证码识别初始化完成');
        // 初始化浏览器
        await (0, browser_1.initBrowser)();
        logger_1.log.info('浏览器初始化完成');
        // 启动定时任务
        (0, schedule_1.startSchedule)();
        logger_1.log.info('定时任务启动完成');
        logger_1.log.info('系统初始化完成');
    }
    catch (error) {
        logger_1.log.error('系统初始化失败', error);
        process.exit(1);
    }
}
// 主函数
async function main() {
    await init();
    // 处理进程退出
    process.on('SIGINT', async () => {
        logger_1.log.info('正在关闭系统...');
        await (0, captcha_1.closeCaptchaWorker)();
        await (0, browser_1.closeBrowser)();
        logger_1.log.info('系统已关闭');
        process.exit(0);
    });
    // 示例：手动执行爬取任务
    // await runCrawlManually();
    // 示例：手动执行同步任务
    // await syncOrdersToERP();
}
// 启动系统
main();
//# sourceMappingURL=index.js.map