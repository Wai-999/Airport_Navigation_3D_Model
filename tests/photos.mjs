import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  args: [
    '--enable-unsafe-swiftshader',
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
})
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4174/Airport_Navigation_3D_Model/'
const p = await browser.newPage({ viewport: { width: 1360, height: 860 }, reducedMotion: 'reduce' })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
p.setDefaultTimeout(15000)
try {
  await p.goto(url)
  await p.waitForFunction(() => !!navigator.serviceWorker.controller)
  await p.getByRole('button', { name: '2D map' }).click()
  await p.context().setOffline(true)
  await p.reload()
  await p.getByRole('button', { name: '2D map' }).click()
  const paths = new Set()
  const dlg = p.getByRole('dialog')
  for (let i = 0; i < 4; i++) {
    await p.locator('.tripPicker').click()
    await dlg.locator('.options button').nth(i).click()
    await p.locator('aside .photoTeaser').click()
    for (let j = 0; j < 6; j++) {
      const picture = dlg.locator('.photoFrame img')
      await picture.evaluate((node) => node.decode())
      const src = await picture.getAttribute('src')
      assert.ok(src.includes('/photos/'))
      paths.add(src)
      assert.ok(await picture.evaluate((n) => n.naturalWidth > 400))
      assert.equal(await dlg.locator('.pictureInfo a').count(), 2)
      assert.equal(await dlg.locator('video').count(), 0)
      if (j > 0 && j < 5) assert.equal(await dlg.locator('.liveCompare').count(), 0)
      if (i === 0 && j === 0) {
        await dlg.locator('.photoFrame').click()
        await dlg.locator('.bigPhoto').click()
        assert.equal(await dlg.locator('.liveCompare button').count(), 1)
        await dlg.getByRole('button', { name: 'Compare with camera' }).click()
        await p.waitForFunction(() => document.querySelector('video')?.srcObject?.active)
        await dlg.getByRole('button', { name: 'Stop camera' }).click()
        assert.equal(await dlg.locator('video').count(), 0)
      }
      await dlg.getByRole('button', { name: 'I’m here' }).click()
      await dlg.locator('.confirmed').waitFor()
      if (j !== 5) await dlg.getByRole('button', { name: 'Next step' }).click()
    }
    await dlg.getByRole('button', { name: 'Doesn’t match' }).click()
    assert.equal(await dlg.locator('.options button').count(), 6)
    await dlg.locator('.options button').nth(1).click()
    assert.match(await dlg.locator('.photoTop').textContent(), /2\/6/)
    await dlg.getByRole('button', { name: 'Close' }).click()
  }
  console.log(
    'Photo references across all 24 offline stages passed, including confirmation, comparison using synthetic video, re-selection and attribution.',
    paths.size,
    'unique photos',
  )
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('.mobileAdvice button').click()
  await dlg.locator('.photoFrame img').evaluate((n) => n.decode())
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
