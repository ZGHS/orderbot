# 汽车零件销售行业订单自动同步工具 - API接口文档

## 1. 文档概述

### 1.1 文档目的
本文档详细描述汽车零件销售行业订单自动同步工具的API接口设计，包括内部模块接口和外部系统接口。

### 1.2 接口分类
| 接口类型 | 说明 |
|----------|------|
| 内部接口 | 模块间调用的函数接口 |
| 外部接口 | 与ERP系统交互的HTTP接口 |

---

## 2. 内部模块接口

### 2.1 数据库模块 (db)

#### initDatabase
**描述**：初始化数据库连接，创建表结构

**函数签名**：
```typescript
async function initDatabase(): Promise<Database>
```

**返回值**：数据库连接对象

**示例**：
```typescript
import { initDatabase } from './db';
const db = await initDatabase();
```

---

#### getDatabase
**描述**：获取数据库连接实例

**函数签名**：
```typescript
function getDatabase(): Database
```

**返回值**：数据库连接对象

**异常**：数据库未初始化时抛出错误

**示例**：
```typescript
import { getDatabase } from './db';
const db = getDatabase();
```

---

#### checkOrderExists
**描述**：检查订单是否已存在

**函数签名**：
```typescript
async function checkOrderExists(orderNumber: string, websiteId: number): Promise<boolean>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderNumber | string | 是 | 订单号 |
| websiteId | number | 是 | 网站ID |

**返回值**：布尔值，true表示已存在

**示例**：
```typescript
const exists = await checkOrderExists('ORD202604001', 1);
```

---

#### insertOrder
**描述**：插入订单及订单商品明细

**函数签名**：
```typescript
async function insertOrder(order: {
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
}): Promise<number | null>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| order_number | string | 是 | 订单号 |
| website_id | number | 是 | 网站ID |
| account_id | number | 是 | 账号ID |
| order_date | string | 是 | 订单日期 |
| total_amount | number | 是 | 订单总金额 |
| items | array | 是 | 订单商品明细 |

**返回值**：新订单ID，订单已存在时返回null

**示例**：
```typescript
const orderId = await insertOrder({
  order_number: 'ORD202604001',
  website_id: 1,
  account_id: 1,
  order_date: '2026-04-25',
  total_amount: 1500.00,
  items: [
    { product_name: '汽车刹车片', quantity: 2, price: 300.00 },
    { product_name: '机油滤清器', quantity: 3, price: 100.00 }
  ]
});
```

---

#### getOrders
**描述**：获取订单列表

**函数签名**：
```typescript
async function getOrders(limit?: number, offset?: number): Promise<Order[]>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| limit | number | 否 | 返回记录数，默认100 |
| offset | number | 否 | 偏移量，默认0 |

**返回值**：订单列表

**示例**：
```typescript
const orders = await getOrders(50, 0);
```

---

#### addWebsite
**描述**：添加网站配置

**函数签名**：
```typescript
async function addWebsite(website: {
  name: string;
  url: string;
  login_url: string;
}): Promise<number>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 网站名称 |
| url | string | 是 | 网站URL |
| login_url | string | 是 | 登录页面URL |

**返回值**：新网站ID

**示例**：
```typescript
const websiteId = await addWebsite({
  name: '供应商A',
  url: 'https://supplier-a.com',
  login_url: 'https://supplier-a.com/login'
});
```

---

#### getWebsites
**描述**：获取所有网站配置

**函数签名**：
```typescript
async function getWebsites(): Promise<Website[]>
```

**返回值**：网站配置列表

**示例**：
```typescript
const websites = await getWebsites();
```

---

#### addAccount
**描述**：添加账号配置

**函数签名**：
```typescript
async function addAccount(account: {
  website_id: number;
  username: string;
  password: string;
}): Promise<number>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| website_id | number | 是 | 网站ID |
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

**返回值**：新账号ID

**示例**：
```typescript
const accountId = await addAccount({
  website_id: 1,
  username: 'user001',
  password: 'pwd001'
});
```

---

#### getAccounts
**描述**：获取账号列表

**函数签名**：
```typescript
async function getAccounts(websiteId?: number): Promise<Account[]>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| websiteId | number | 否 | 网站ID，不传则返回所有 |

**返回值**：账号列表

**示例**：
```typescript
const accounts = await getAccounts(1);
```

---

#### logTask
**描述**：记录任务执行日志

**函数签名**：
```typescript
async function logTask(
  websiteId: number,
  accountId: number,
  status: string,
  message?: string
): Promise<void>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| websiteId | number | 是 | 网站ID |
| accountId | number | 是 | 账号ID |
| status | string | 是 | 执行状态 |
| message | string | 否 | 日志消息 |

**示例**：
```typescript
await logTask(1, 1, 'success', '成功爬取5个订单');
```

---

#### getTaskLogs
**描述**：获取任务日志列表

**函数签名**：
```typescript
async function getTaskLogs(limit?: number, offset?: number): Promise<TaskLog[]>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| limit | number | 否 | 返回记录数，默认100 |
| offset | number | 否 | 偏移量，默认0 |

**返回值**：任务日志列表

**示例**：
```typescript
const logs = await getTaskLogs(50, 0);
```

---

### 2.2 配置模块 (config)

#### readConfig
**描述**：读取配置文件

**函数签名**：
```typescript
function readConfig(): AppConfig
```

**返回值**：应用配置对象

**示例**：
```typescript
const config = readConfig();
```

---

#### writeConfig
**描述**：写入配置文件

**函数签名**：
```typescript
function writeConfig(config: AppConfig): void
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| config | AppConfig | 是 | 应用配置对象 |

**示例**：
```typescript
writeConfig({
  websites: [...],
  schedule: { enabled: true, cron: '0 * * * *' },
  erp: { enabled: true, url: '...', api_key: '...' }
});
```

---

#### addWebsiteConfig
**描述**：添加网站配置（同时保存到数据库和配置文件）

**函数签名**：
```typescript
async function addWebsiteConfig(website: WebsiteConfig): Promise<number>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| website | WebsiteConfig | 是 | 网站配置对象 |

**返回值**：新网站ID

**示例**：
```typescript
const websiteId = await addWebsiteConfig({
  name: '供应商A',
  url: 'https://supplier-a.com',
  login_url: 'https://supplier-a.com/login',
  accounts: [
    { username: 'user001', password: 'pwd001' },
    { username: 'user002', password: 'pwd002' }
  ]
});
```

---

#### getWebsiteConfigs
**描述**：获取所有网站配置

**函数签名**：
```typescript
async function getWebsiteConfigs(): Promise<WebsiteConfig[]>
```

**返回值**：网站配置列表（包含账号信息）

**示例**：
```typescript
const configs = await getWebsiteConfigs();
```

---

#### getScheduleConfig
**描述**：获取定时任务配置

**函数签名**：
```typescript
function getScheduleConfig(): ScheduleConfig
```

**返回值**：定时任务配置

**示例**：
```typescript
const scheduleConfig = getScheduleConfig();
```

---

#### getERPConfig
**描述**：获取ERP系统配置

**函数签名**：
```typescript
function getERPConfig(): ERPConfig
```

**返回值**：ERP配置

**示例**：
```typescript
const erpConfig = getERPConfig();
```

---

### 2.3 浏览器模块 (browser)

#### initBrowser
**描述**：初始化浏览器实例

**函数签名**：
```typescript
async function initBrowser(): Promise<Browser>
```

**返回值**：浏览器实例

**示例**：
```typescript
const browser = await initBrowser();
```

---

#### closeBrowser
**描述**：关闭浏览器实例

**函数签名**：
```typescript
async function closeBrowser(): Promise<void>
```

**示例**：
```typescript
await closeBrowser();
```

---

#### login
**描述**：登录供应商网站

**函数签名**：
```typescript
async function login(
  page: Page,
  loginUrl: string,
  username: string,
  password: string,
  captchaSelector?: string
): Promise<boolean>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | Page | 是 | Playwright页面对象 |
| loginUrl | string | 是 | 登录页面URL |
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |
| captchaSelector | string | 否 | 验证码元素选择器 |

**返回值**：布尔值，true表示登录成功

**示例**：
```typescript
const success = await login(page, 'https://supplier-a.com/login', 'user001', 'pwd001', '#captcha-img');
```

---

#### crawlOrders
**描述**：爬取订单数据

**函数签名**：
```typescript
async function crawlOrders(
  page: Page,
  websiteUrl: string,
  websiteId: number,
  accountId: number
): Promise<any[]>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | Page | 是 | Playwright页面对象 |
| websiteUrl | string | 是 | 网站URL |
| websiteId | number | 是 | 网站ID |
| accountId | number | 是 | 账号ID |

**返回值**：订单数据列表

**示例**：
```typescript
const orders = await crawlOrders(page, 'https://supplier-a.com', 1, 1);
```

---

#### executeCrawlTask
**描述**：执行完整的爬取任务

**函数签名**：
```typescript
async function executeCrawlTask(
  websiteUrl: string,
  loginUrl: string,
  username: string,
  password: string,
  websiteId: number,
  accountId: number,
  captchaSelector?: string
): Promise<CrawlResult>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| websiteUrl | string | 是 | 网站URL |
| loginUrl | string | 是 | 登录页面URL |
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |
| websiteId | number | 是 | 网站ID |
| accountId | number | 是 | 账号ID |
| captchaSelector | string | 否 | 验证码选择器 |

**返回值**：
```typescript
interface CrawlResult {
  success: boolean;
  orders: any[];
}
```

**示例**：
```typescript
const result = await executeCrawlTask(
  'https://supplier-a.com',
  'https://supplier-a.com/login',
  'user001',
  'pwd001',
  1,
  1,
  '#captcha-img'
);
```

---

### 2.4 验证码模块 (captcha)

#### initCaptchaWorker
**描述**：初始化Tesseract识别引擎

**函数签名**：
```typescript
async function initCaptchaWorker(): Promise<Worker>
```

**返回值**：Tesseract Worker实例

**示例**：
```typescript
await initCaptchaWorker();
```

---

#### recognizeCaptcha
**描述**：识别验证码图片

**函数签名**：
```typescript
async function recognizeCaptcha(imageBuffer: Buffer, maxRetries?: number): Promise<string>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| imageBuffer | Buffer | 是 | 验证码图片数据 |
| maxRetries | number | 否 | 最大重试次数，默认3 |

**返回值**：识别出的验证码字符串

**异常**：重试次数用尽后抛出错误

**示例**：
```typescript
const captchaCode = await recognizeCaptcha(imageBuffer, 3);
```

---

#### getCaptchaImage
**描述**：从页面获取验证码图片

**函数签名**：
```typescript
async function getCaptchaImage(page: Page, selector: string): Promise<Buffer>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | Page | 是 | Playwright页面对象 |
| selector | string | 是 | 验证码元素选择器 |

**返回值**：验证码图片Buffer

**异常**：未找到验证码元素时抛出错误

**示例**：
```typescript
const imageBuffer = await getCaptchaImage(page, '#captcha-img');
```

---

#### recognizeCaptchaFromPage
**描述**：从页面识别验证码

**函数签名**：
```typescript
async function recognizeCaptchaFromPage(
  page: Page,
  selector: string,
  maxRetries?: number
): Promise<string>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | Page | 是 | Playwright页面对象 |
| selector | string | 是 | 验证码元素选择器 |
| maxRetries | number | 否 | 最大重试次数，默认3 |

**返回值**：识别出的验证码字符串

**示例**：
```typescript
const captchaCode = await recognizeCaptchaFromPage(page, '#captcha-img', 3);
```

---

#### closeCaptchaWorker
**描述**：关闭验证码识别引擎

**函数签名**：
```typescript
async function closeCaptchaWorker(): Promise<void>
```

**示例**：
```typescript
await closeCaptchaWorker();
```

---

### 2.5 定时任务模块 (schedule)

#### startSchedule
**描述**：启动定时任务调度器

**函数签名**：
```typescript
function startSchedule(): void
```

**示例**：
```typescript
startSchedule();
```

---

#### stopSchedule
**描述**：停止定时任务调度器

**函数签名**：
```typescript
function stopSchedule(): void
```

**示例**：
```typescript
stopSchedule();
```

---

#### executeAllCrawlTasks
**描述**：执行所有配置的爬取任务

**函数签名**：
```typescript
async function executeAllCrawlTasks(): Promise<void>
```

**示例**：
```typescript
await executeAllCrawlTasks();
```

---

#### runCrawlManually
**描述**：手动执行一次爬取任务

**函数签名**：
```typescript
async function runCrawlManually(): Promise<void>
```

**示例**：
```typescript
await runCrawlManually();
```

---

#### getScheduleStatus
**描述**：获取定时任务状态

**函数签名**：
```typescript
function getScheduleStatus(): ScheduleStatus
```

**返回值**：
```typescript
interface ScheduleStatus {
  enabled: boolean;
  cron: string;
  running: boolean;
}
```

**示例**：
```typescript
const status = getScheduleStatus();
```

---

### 2.6 数据同步模块 (sync)

#### syncOrdersToERP
**描述**：同步所有未同步订单到ERP系统

**函数签名**：
```typescript
async function syncOrdersToERP(): Promise<SyncResult>
```

**返回值**：
```typescript
interface SyncResult {
  success: boolean;
  message: string;
}
```

**示例**：
```typescript
const result = await syncOrdersToERP();
```

---

#### syncOrderToERP
**描述**：同步单个订单到ERP系统

**函数签名**：
```typescript
async function syncOrderToERP(orderId: number): Promise<SyncResult>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | number | 是 | 订单ID |

**返回值**：同步结果

**示例**：
```typescript
const result = await syncOrderToERP(1);
```

---

#### getSyncStatus
**描述**：获取同步状态统计

**函数签名**：
```typescript
async function getSyncStatus(): Promise<SyncStatus>
```

**返回值**：
```typescript
interface SyncStatus {
  total_orders: number;
  synced_orders: number;
  pending_orders: number;
  erp_enabled: boolean;
}
```

**示例**：
```typescript
const status = await getSyncStatus();
```

---

### 2.7 订单模块 (order)

#### markOrderSynced
**描述**：标记订单为已同步状态

**函数签名**：
```typescript
async function markOrderSynced(orderId: number): Promise<void>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | number | 是 | 订单ID |

**示例**：
```typescript
await markOrderSynced(1);
```

---

#### updateOrderStatus
**描述**：更新订单状态

**函数签名**：
```typescript
async function updateOrderStatus(orderId: number, status: string): Promise<void>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | number | 是 | 订单ID |
| status | string | 是 | 新状态 |

**示例**：
```typescript
await updateOrderStatus(1, 'completed');
```

---

#### getOrderDetail
**描述**：获取订单详细信息（包括商品明细）

**函数签名**：
```typescript
async function getOrderDetail(orderId: number): Promise<OrderDetail>
```

**参数**：
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | number | 是 | 订单ID |

**返回值**：
```typescript
interface OrderDetail extends Order {
  items: OrderItem[];
  website_name: string;
  account_username: string;
}
```

**示例**：
```typescript
const order = await getOrderDetail(1);
```

---

## 3. 外部系统接口

### 3.1 ERP系统同步接口

#### 接口概述
| 项目 | 说明 |
|------|------|
| 接口名称 | 订单数据同步 |
| 请求方式 | POST |
| 内容类型 | application/json |
| 认证方式 | Bearer Token |

---

#### 请求格式
```
POST {erp_url}
Headers:
  Content-Type: application/json
  Authorization: Bearer {api_key}
```

---

#### 请求体示例
```json
[
  {
    "order_number": "ORD202604001",
    "order_date": "2026-04-25",
    "total_amount": 1500.00,
    "status": "pending",
    "website": "供应商A",
    "account": "user001",
    "items": [
      {
        "product_name": "汽车刹车片",
        "quantity": 2,
        "price": 300.00
      },
      {
        "product_name": "机油滤清器",
        "quantity": 3,
        "price": 100.00
      }
    ]
  },
  {
    "order_number": "ORD202604002",
    "order_date": "2026-04-25",
    "total_amount": 2300.50,
    "status": "pending",
    "website": "供应商A",
    "account": "user001",
    "items": []
  }
]
```

---

#### 响应格式
**成功响应**：
```
HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "message": "同步成功",
  "synced_count": 2
}
```

**失败响应**：
```
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "success": false,
  "message": "同步失败：无效的API密钥",
  "error_code": "INVALID_API_KEY"
}
```

---

#### 错误码说明
| 错误码 | HTTP状态码 | 说明 |
|--------|------------|------|
| INVALID_API_KEY | 401 | 无效的API密钥 |
| INVALID_FORMAT | 400 | 请求格式错误 |
| SERVER_ERROR | 500 | 服务器内部错误 |
| RATE_LIMIT | 429 | 请求频率超限 |

---

## 4. 数据类型定义

### 4.1 核心数据类型

```typescript
interface Website {
  id: number;
  name: string;
  url: string;
  login_url: string;
  created_at: string;
}

interface Account {
  id: number;
  website_id: number;
  username: string;
  password: string;
  created_at: string;
}

interface Order {
  id: number;
  order_number: string;
  website_id: number;
  account_id: number;
  order_date: string;
  total_amount: number;
  status: string;
  synced: boolean;
  created_at: string;
}

interface OrderItem {
  id: number;
  order_id: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface TaskLog {
  id: number;
  website_id: number;
  account_id: number;
  status: string;
  message: string;
  created_at: string;
}

interface WebsiteConfig {
  id?: number;
  name: string;
  url: string;
  login_url: string;
  accounts: AccountConfig[];
}

interface AccountConfig {
  id?: number;
  username: string;
  password: string;
}

interface AppConfig {
  websites: WebsiteConfig[];
  schedule: ScheduleConfig;
  erp: ERPConfig;
}

interface ScheduleConfig {
  enabled: boolean;
  cron: string;
}

interface ERPConfig {
  enabled: boolean;
  url: string;
  api_key: string;
}
```

---

## 5. 版本历史

| 版本 | 日期 | 作者 | 描述 |
|------|------|------|------|
| 1.0 | 2026-04-26 | 系统 | 初始版本 |
