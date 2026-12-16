import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try {
 const page=await browser.newPage()
 page.on('pageerror',console.error)
 const res=await page.goto(process.env.URL||'http://127.0.0.1:3000')
 console.log('HTML bytes',(await res.body()).length)
 const button=name=>page.getByRole('button',{name,exact:true})
 await button('Destinations').click()
 await page.getByText(/wireframe cube/).waitFor()
 await page.keyboard.press('Escape')
 await button('Settings').click()
 await page.getByLabel('Lightweight view').check()
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('.fallback p').count(),3)
 await button('Return to 3D').click()
 await button('Controls').click()
 await page.getByText(/WASD/).waitFor()
 await page.keyboard.press('Escape')
 console.log('T1 passed')
} finally {await browser.close()}
