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
exports.readConfig = readConfig;
exports.writeConfig = writeConfig;
exports.addWebsiteConfig = addWebsiteConfig;
exports.getWebsiteConfigs = getWebsiteConfigs;
exports.updateConfig = updateConfig;
exports.getScheduleConfig = getScheduleConfig;
exports.getERPConfig = getERPConfig;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const db_1 = require("../db");
// 配置文件路径
const CONFIG_FILE = path_1.default.join(__dirname, '../../config.json');
// 读取配置文件
function readConfig() {
    if (!fs_1.default.existsSync(CONFIG_FILE)) {
        // 创建默认配置
        const defaultConfig = {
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
    const configStr = fs_1.default.readFileSync(CONFIG_FILE, 'utf8');
    return JSON.parse(configStr);
}
// 写入配置文件
function writeConfig(config) {
    fs_1.default.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}
// 添加网站配置
function addWebsiteConfig(website) {
    return __awaiter(this, void 0, void 0, function* () {
        // 保存到数据库
        const websiteId = yield (0, db_1.addWebsite)({
            name: website.name,
            url: website.url,
            login_url: website.login_url
        });
        // 保存账号
        for (const account of website.accounts) {
            yield (0, db_1.addAccount)({
                website_id: websiteId,
                username: account.username,
                password: account.password
            });
        }
        // 更新配置文件
        const config = readConfig();
        config.websites.push(Object.assign(Object.assign({}, website), { id: websiteId }));
        writeConfig(config);
        return websiteId;
    });
}
// 获取所有网站配置
function getWebsiteConfigs() {
    return __awaiter(this, void 0, void 0, function* () {
        const websites = yield (0, db_1.getWebsites)();
        const result = [];
        for (const website of websites) {
            const accounts = yield (0, db_1.getAccounts)(website.id);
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
    });
}
// 更新配置
function updateConfig(updates) {
    const config = readConfig();
    const updatedConfig = Object.assign(Object.assign({}, config), updates);
    writeConfig(updatedConfig);
}
// 获取调度配置
function getScheduleConfig() {
    const config = readConfig();
    return config.schedule;
}
// 获取 ERP 配置
function getERPConfig() {
    const config = readConfig();
    return config.erp;
}
