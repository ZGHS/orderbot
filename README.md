# OrderBot - 汽车零件订单自动同步工具

## 项目简介 | Project Introduction

OrderBot 是一款专为汽车零件销售行业设计的订单自动同步工具，能够自动抓取并同步订单数据，提升业务效率。

OrderBot is an automatic order synchronization tool designed specifically for the auto parts sales industry. It can automatically capture and synchronize order data to improve business efficiency.

## 技术栈 | Tech Stack

| 中文 | English |
|------|---------|
| 语言 | Language | TypeScript |
| 运行环境 | Runtime | Node.js |
| 浏览器自动化 | Browser Automation | Playwright |
| 验证码识别 | Captcha Recognition | Tesseract.js |
| 数据库 | Database | SQLite3 |
| 定时任务 | Scheduled Tasks | node-schedule |
| 日志 | Logging | Winston |

## 项目结构 | Project Structure

```
orderbot/
├── src/                    # 源代码目录 | Source Code Directory
│   ├── browser/            # 浏览器自动化模块 | Browser Automation
│   ├── captcha/            # 验证码识别模块 | Captcha Recognition
│   ├── config/             # 配置管理模块 | Configuration
│   ├── db/                 # 数据库操作模块 | Database Operations
│   ├── order/              # 订单处理模块 | Order Processing
│   ├── schedule/           # 定时任务模块 | Scheduled Tasks
│   ├── sync/               # 订单同步模块 | Order Sync
│   ├── utils/              # 工具函数 | Utilities
│   └── index.ts            # 项目入口 | Entry Point
├── dist/                   # 编译输出目录 | Build Output
├── logs/                   # 日志目录 | Logs Directory
├── config.json             # 配置文件 | Configuration File
├── orders.db               # SQLite 数据库文件 | SQLite Database
├── eng.traineddata         # Tesseract 训练数据 | Tesseract Training Data
├── package.json            # 项目配置 | Package Configuration
└── tsconfig.json           # TypeScript 配置 | TypeScript Configuration
```

## 快速开始 | Quick Start

### 安装依赖 | Install Dependencies

```bash
npm install
```

### 编译项目 | Build Project

```bash
npm run build
```

### 启动应用 | Start Application

```bash
npm start
```

### 开发模式 | Development Mode

```bash
npm run dev
```

## 配置说明 | Configuration

配置文件 `config.json` 包含以下主要配置项：

The configuration file `config.json` contains the following main options:

- `browser`: 浏览器配置 | Browser Settings
- `captcha`: 验证码识别配置 | Captcha Settings
- `database`: 数据库配置 | Database Settings
- `schedule`: 定时任务配置 | Schedule Settings
- `sync`: 同步相关配置 | Sync Settings

## 功能模块 | Features

### 1. 浏览器自动化 (browser)
基于 Playwright 实现浏览器自动化操作，支持页面导航、元素交互等功能。

**Browser Automation**: Built on Playwright for browser automation, supporting page navigation and element interaction.

### 2. 验证码识别 (captcha)
使用 Tesseract.js 进行验证码识别，支持多种验证码格式。

**Captcha Recognition**: Uses Tesseract.js for captcha recognition, supporting multiple formats.

### 3. 数据库操作 (db)
基于 SQLite3 的数据库操作封装，提供订单数据的增删改查功能。

**Database Operations**: SQLite3-based database operations with CRUD functionality for order data.

### 4. 订单处理 (order)
订单数据的业务逻辑处理，包括订单解析、状态更新等。

**Order Processing**: Business logic for order data, including parsing and status updates.

### 5. 定时任务 (schedule)
基于 node-schedule 的定时任务调度，支持自动同步任务配置。

**Scheduled Tasks**: Node-schedule based task scheduler for automatic sync operations.

### 6. 订单同步 (sync)
核心同步逻辑，负责从外部系统抓取订单并同步到本地数据库。

**Order Sync**: Core synchronization logic for capturing and syncing orders from external systems.

## 日志管理 | Log Management

日志文件存放在 `logs/` 目录下：

Log files are stored in the `logs/` directory:

- `combined.log`: 综合日志 | Combined Logs
- `error.log`: 错误日志 | Error Logs

## 依赖列表 | Dependencies

| 依赖 | Version | 用途 | Description |
|------|---------|------|-------------|
| axios | ^1.15.2 | HTTP 请求 | HTTP Requests |
| playwright | ^1.48.1 | 浏览器自动化 | Browser Automation |
| tesseract.js | ^5.1.1 | 验证码识别 | Captcha Recognition |
| sqlite3 | ^5.1.7 | 数据库 | Database |
| node-schedule | ^2.1.1 | 定时任务 | Scheduled Tasks |
| winston | ^3.14.2 | 日志管理 | Logging |

## 许可证 | License

ISC License

## 开发说明 | Development Notes

- 代码使用 TypeScript 编写，需先编译后运行
- 建议使用 `npm run dev` 进行开发调试
- 所有配置通过 `config.json` 文件管理

- Code is written in TypeScript and requires compilation before running
- Use `npm run dev` for development and debugging
- All configurations are managed through `config.json`