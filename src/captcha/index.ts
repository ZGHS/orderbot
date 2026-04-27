import { createWorker } from 'tesseract.js';
import { Page } from 'playwright';

// 验证码识别 worker
let worker: any = null;

// 初始化 Tesseract worker
export async function initCaptchaWorker() {
  worker = await createWorker('eng');
  return worker;
}

// 识别验证码
export async function recognizeCaptcha(imageBuffer: Buffer, maxRetries = 3): Promise<string> {
  if (!worker) {
    await initCaptchaWorker();
  }

  let retries = 0;
  let result = '';

  while (retries < maxRetries) {
    try {
      const { data: { text } } = await worker.recognize(imageBuffer);
      // 清理识别结果，只保留字母和数字
      result = text.replace(/[^A-Za-z0-9]/g, '').trim();
      
      // 验证识别结果长度是否合理（通常验证码为4-6位）
      if (result.length >= 4 && result.length <= 6) {
        return result;
      }
    } catch (error) {
      console.error('验证码识别失败:', error);
    }

    retries++;
    if (retries < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒后重试
    }
  }

  throw new Error(`验证码识别失败，已重试${maxRetries}次`);
}

// 从页面获取验证码图片
export async function getCaptchaImage(page: Page, selector: string): Promise<Buffer> {
  // 获取验证码元素
  const captchaElement = await page.$(selector);
  if (!captchaElement) {
    throw new Error('未找到验证码元素');
  }

  // 获取验证码图片的 Base64 数据
  const captchaBase64 = await captchaElement.screenshot({
    type: 'png'
  });

  return captchaBase64;
}

// 关闭 worker
export async function closeCaptchaWorker() {
  if (worker) {
    await worker.terminate();
    worker = null;
  }
}

// 识别页面上的验证码
export async function recognizeCaptchaFromPage(page: Page, selector: string, maxRetries = 3): Promise<string> {
  const imageBuffer = await getCaptchaImage(page, selector);
  return await recognizeCaptcha(imageBuffer, maxRetries);
}