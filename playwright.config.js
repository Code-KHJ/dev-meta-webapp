import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests/browser',timeout:60000,workers:1,use:{baseURL:'http://127.0.0.1:3001',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']}},webServer:{command:'npm run dev',port:3001,env:{PORT:'3001'},reuseExistingServer:false},reporter:'list'});
