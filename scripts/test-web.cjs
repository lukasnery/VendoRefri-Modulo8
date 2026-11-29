const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const assert = require('node:assert/strict');
function cpfForTest() {
  const digits = Array.from({length: 9}, () => Math.floor(Math.random() * 10));
  const calc = (arr, n) => { const r = (arr.reduce((s, v, i) => s + v * (n-i), 0) * 10) % 11; return r === 10 ? 0 : r; };
  digits.push(calc(digits, 10)); digits.push(calc(digits, 11)); return digits.join('');
}
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const email = `teste-${Date.now()}@example.test`, senha = 'Teste@123456';
  try {
    await page.goto(process.env.APP_BASE_URL || 'http://127.0.0.1:3000', { waitUntil: 'networkidle' });
    await page.locator('summary').click();
    await page.locator('#register [name=nome]').fill('Conta de teste');
    await page.locator('#register [name=email]').fill(email);
    await page.locator('#register [name=cpf]').fill(cpfForTest());
    await page.locator('#register [name=senha]').fill(senha);
    const register = page.waitForResponse(r => r.url().endsWith('/users') && r.request().method() === 'POST');
    await page.locator('#register button').click();
    assert.equal((await register).status(), 201, 'Cadastro deve retornar 201');
    await page.getByRole('heading', { name: 'Catálogo de bebidas' }).waitFor({state:'visible',timeout:15000});
    await page.locator('#logout').click();
    await page.locator('#login [name=email]').fill(email);
    await page.locator('#login [name=senha]').fill(senha);
    const login = page.waitForResponse(r => r.url().endsWith('/auth/login') && r.request().method() === 'POST');
    await page.locator('#login button').click();
    assert.equal((await login).status(), 200, 'Login deve retornar 200');
    await page.getByRole('heading', { name: 'Catálogo de bebidas' }).waitFor({state:'visible',timeout:15000});
    console.log('Aprovado: cadastro, login e catálogo na interface conectada à API via Nginx.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
