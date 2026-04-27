import schedule from 'node-schedule';
import { getWebsiteConfigs, getScheduleConfig } from '../config';
import { executeCrawlTask } from '../browser';
import { insertOrder } from '../db';

// 定时任务实例
let scheduleJob: schedule.Job | null = null;

// 执行所有爬取任务
export async function executeAllCrawlTasks() {
  try {
    const websites = await getWebsiteConfigs();

    for (const website of websites) {
      for (const account of website.accounts) {
        if (website.id && account.id) {
          console.log(`开始爬取 ${website.name} - ${account.username}`);
          
          // 执行爬取任务
          const result = await executeCrawlTask(
            website.url,
            website.login_url,
            account.username,
            account.password,
            website.id,
            account.id
          );

          if (result.success && result.orders.length > 0) {
            // 保存订单数据
            for (const orderData of result.orders) {
              await insertOrder({
                order_number: orderData.orderNumber,
                website_id: website.id!,
                account_id: account.id!,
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
  } catch (error) {
    console.error('执行爬取任务失败:', error);
  }
}

// 启动定时任务
export function startSchedule() {
  const scheduleConfig = getScheduleConfig();
  
  if (!scheduleConfig.enabled) {
    console.log('定时任务已禁用');
    return;
  }

  // 取消现有的定时任务
  if (scheduleJob) {
    scheduleJob.cancel();
  }

  // 创建新的定时任务
  scheduleJob = schedule.scheduleJob(scheduleConfig.cron, async () => {
    console.log('执行定时爬取任务');
    await executeAllCrawlTasks();
  });

  console.log(`定时任务已启动，执行周期: ${scheduleConfig.cron}`);
}

// 停止定时任务
export function stopSchedule() {
  if (scheduleJob) {
    scheduleJob.cancel();
    scheduleJob = null;
    console.log('定时任务已停止');
  }
}

// 手动执行爬取任务
export async function runCrawlManually() {
  console.log('手动执行爬取任务');
  await executeAllCrawlTasks();
}

// 获取定时任务状态
export function getScheduleStatus() {
  const scheduleConfig = getScheduleConfig();
  return {
    enabled: scheduleConfig.enabled,
    cron: scheduleConfig.cron,
    running: !!scheduleJob
  };
}