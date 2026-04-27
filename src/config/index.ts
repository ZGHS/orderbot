import fs from 'fs';
import path from 'path';
import { addWebsite, addAccount, getWebsites, getAccounts } from '../db';

// 配置文件路径
const CONFIG_FILE = path.join(__dirname, '../../config.json');

// 配置类型定义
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

// 读取配置文件
export function readConfig(): AppConfig {
  if (!fs.existsSync(CONFIG_FILE)) {
    // 创建默认配置
    const defaultConfig: AppConfig = {
      websites: [],
      schedule: {
        enabled: false,
        cron: '0 * * * *' // 每小时执行一次
      },
      erp: {
        enabled: false,
        url: '',
        api_key: ''
      }
    };
    writeConfig(defaultConfig);
    return defaultConfig;
  }

  const configStr = fs.readFileSync(CONFIG_FILE, 'utf8');
  return JSON.parse(configStr);
}

// 写入配置文件
export function writeConfig(config: AppConfig): void {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// 添加网站配置
export async function addWebsiteConfig(website: WebsiteConfig): Promise<number> {
  // 保存到数据库
  const websiteId = await addWebsite({
    name: website.name,
    url: website.url,
    login_url: website.login_url
  });

  // 保存账号
  for (const account of website.accounts) {
    await addAccount({
      website_id: websiteId,
      username: account.username,
      password: account.password
    });
  }

  // 更新配置文件
  const config = readConfig();
  config.websites.push({ ...website, id: websiteId });
  writeConfig(config);

  return websiteId;
}

// 获取所有网站配置
export async function getWebsiteConfigs(): Promise<WebsiteConfig[]> {
  const websites = await getWebsites();
  const result: WebsiteConfig[] = [];

  for (const website of websites) {
    const accounts = await getAccounts(website.id);
    result.push({
      id: website.id,
      name: website.name,
      url: website.url,
      login_url: website.login_url,
      accounts: accounts.map(account => ({
        id: account.id,
        username: account.username,
        password: account.password
      }))
    });
  }

  return result;
}

// 更新配置
export function updateConfig(updates: Partial<AppConfig>): void {
  const config = readConfig();
  const updatedConfig = { ...config, ...updates };
  writeConfig(updatedConfig);
}

// 获取调度配置
export function getScheduleConfig() {
  const config = readConfig();
  return config.schedule;
}

// 获取 ERP 配置
export function getERPConfig() {
  const config = readConfig();
  return config.erp;
}