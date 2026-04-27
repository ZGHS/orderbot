import { initDatabase } from './db';
import { initCaptchaWorker, closeCaptchaWorker } from './captcha';
import { initBrowser, closeBrowser } from './browser';
import { startSchedule, runCrawlManually } from './schedule';
import { syncOrdersToERP } from './sync';
import { log } from './utils/logger';

// 初始化函数
async function init() {
  try {
    log.info('开始初始化系统...');

    // 初始化数据库
    await initDatabase();
    log.info('数据库初始化完成');

    // 初始化验证码识别
    await initCaptchaWorker();
    log.info('验证码识别初始化完成');

    // 初始化浏览器
    await initBrowser();
    log.info('浏览器初始化完成');

    // 启动定时任务
    startSchedule();
    log.info('定时任务启动完成');

    log.info('系统初始化完成');
  } catch (error) {
    log.error('系统初始化失败', error);
    process.exit(1);
  }
}

// 主函数
async function main() {
  await init();

  // 处理进程退出
  process.on('SIGINT', async () => {
    log.info('正在关闭系统...');
    await closeCaptchaWorker();
    await closeBrowser();
    log.info('系统已关闭');
    process.exit(0);
  });

  // 示例：手动执行爬取任务
  // await runCrawlManually();

  // 示例：手动执行同步任务
  // await syncOrdersToERP();
}

// 启动系统
main();