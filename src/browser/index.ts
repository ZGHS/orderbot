import { chromium, Page, Browser } from 'playwright';
import { recognizeCaptchaFromPage } from '../captcha';
import { logTask } from '../db';

// 浏览器实例
let browser: Browser | null = null;

// 初始化浏览器
export async function initBrowser() {
  if (!browser) {
    browser = await chromium.launch({
      headless: true, // 无头模式运行
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }
  return browser;
}

// 关闭浏览器
export async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

// 登录网站
export async function login(
  page: Page,
  loginUrl: string,
  username: string,
  password: string,
  captchaSelector?: string
): Promise<boolean> {
  try {
    // 导航到登录页面
    await page.goto(loginUrl, { timeout: 30000 });

    // 填写用户名和密码
    await page.fill('input[type="text"], input[name="username"], input[id="username"]', username);
    await page.fill('input[type="password"], input[name="password"], input[id="password"]', password);

    // 处理验证码
    if (captchaSelector) {
      try {
        const captchaCode = await recognizeCaptchaFromPage(page, captchaSelector);
        await page.fill('input[type="text"][name*="captcha"], input[type="text"][id*="captcha"]', captchaCode);
      } catch (error) {
        console.error('验证码处理失败:', error);
        return false;
      }
    }

    // 点击登录按钮
    await page.click('button[type="submit"], input[type="submit"], button:has-text("登录"), button:has-text("Login")');

    // 等待登录完成
    await page.waitForNavigation({ timeout: 30000 });

    // 检查是否登录成功（根据实际网站调整）
    const isLoggedIn = await page.evaluate(() => {
      // 检查是否存在登录后的元素或不存在登录表单
      return !document.querySelector('form[action*="login"]') && 
             (document.querySelector('.user-info') || 
              document.querySelector('.logout') || 
              document.title.includes('Dashboard'));
    });

    return isLoggedIn;
  } catch (error) {
    console.error('登录失败:', error);
    return false;
  }
}

// 爬取订单数据
export async function crawlOrders(
  page: Page,
  websiteUrl: string,
  websiteId: number,
  accountId: number
): Promise<any[]> {
  try {
    // 导航到订单列表页面
    await page.goto(`${websiteUrl}/orders`, { timeout: 30000 });

    // 等待订单列表加载
    await page.waitForSelector('.order-list, table.order-table, div.order-item', { timeout: 10000 });

    // 爬取订单数据
    const orders = await page.evaluate(() => {
      const orderElements = document.querySelectorAll('.order-item, table.order-table tr:not(:first-child)');
      const result: any[] = [];

      orderElements.forEach(element => {
        // 提取订单信息（根据实际网站结构调整）
        const orderNumber = element.querySelector('.order-number, .order-id')?.textContent?.trim() || '';
        const orderDate = element.querySelector('.order-date, .date')?.textContent?.trim() || '';
        const totalAmount = parseFloat(element.querySelector('.total-amount, .amount')?.textContent?.replace(/[^0-9.]/g, '') || '0');

        if (orderNumber) {
          // 提取订单商品（如果有）
          const items = [];
          const itemElements = element.querySelectorAll('.order-item-product, .product-item');
          itemElements.forEach(itemElement => {
            const productName = itemElement.querySelector('.product-name')?.textContent?.trim() || '';
            const quantity = parseInt(itemElement.querySelector('.quantity')?.textContent?.replace(/[^0-9]/g, '') || '0');
            const price = parseFloat(itemElement.querySelector('.price')?.textContent?.replace(/[^0-9.]/g, '') || '0');
            
            if (productName) {
              items.push({ productName, quantity, price });
            }
          });

          result.push({
            orderNumber,
            orderDate,
            totalAmount,
            items
          });
        }
      });

      return result;
    });

    // 记录爬取成功日志
    await logTask(websiteId, accountId, 'success', `成功爬取 ${orders.length} 个订单`);

    return orders;
  } catch (error) {
    console.error('爬取订单失败:', error);
    // 记录爬取失败日志
    await logTask(websiteId, accountId, 'error', `爬取订单失败: ${error.message}`);
    return [];
  }
}

// 执行爬取任务
export async function executeCrawlTask(
  websiteUrl: string,
  loginUrl: string,
  username: string,
  password: string,
  websiteId: number,
  accountId: number,
  captchaSelector?: string
) {
  let page: Page | null = null;

  try {
    // 初始化浏览器
    const browser = await initBrowser();
    page = await browser.newPage();

    // 登录
    const loginSuccess = await login(page, loginUrl, username, password, captchaSelector);
    if (!loginSuccess) {
      await logTask(websiteId, accountId, 'error', '登录失败');
      return { success: false, orders: [] };
    }

    // 爬取订单
    const orders = await crawlOrders(page, websiteUrl, websiteId, accountId);

    return { success: true, orders };
  } catch (error) {
    console.error('执行爬取任务失败:', error);
    await logTask(websiteId, accountId, 'error', `执行爬取任务失败: ${error.message}`);
    return { success: false, orders: [] };
  } finally {
    if (page) {
      await page.close();
    }
  }
}