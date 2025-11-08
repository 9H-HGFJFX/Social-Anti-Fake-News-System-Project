import { handlers } from './handlers';
import { setupWorker } from 'msw/browser';

// 配置Service Worker
const worker = setupWorker(...handlers);

export default worker;