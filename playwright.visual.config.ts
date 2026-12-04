import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:'./tests/visual', workers:1, retries:0, timeout:30000,
  snapshotPathTemplate:'{testDir}/snapshots/{arg}{ext}',
  expect:{toHaveScreenshot:{animations:'disabled',maxDiffPixelRatio:0.001}},
  use:{browserName:'chromium',headless:true,baseURL:'http://127.0.0.1:5173',viewport:{width:1000,height:1100},reducedMotion:'reduce'},
  reporter:[['list']],
  webServer:{command:'npm run dev -- --port 5173 --strictPort',url:'http://127.0.0.1:5173',reuseExistingServer:false,timeout:60000},
})
