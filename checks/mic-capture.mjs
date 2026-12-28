// Run after npm run build: node checks/mic-capture.mjs http://localhost:<port>/
// Serve dist/ on localhost and install Playwright's Chromium and WebKit first.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';

const url = process.argv[2];
assert(url, 'Pass the URL of the built site');
const fixture = fileURLToPath(new URL('./fixtures/mic-input.js', import.meta.url));

for (const engine of [chromium, webkit]) {
  let browser;
  let step = 'browser launch';
  try {
    browser = await engine.launch();
    const page = await browser.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    step = 'recording setup';
    await page.addInitScript({ path: fixture });
    await page.goto(url);
    assert.equal(await page.evaluate('window.micTestSessions.length'), 0);
    const tool = page.locator('#tool[data-capability="mic-capture"]');
    const primary = tool.locator('[data-tool-primary]');
    const result = tool.locator('[data-tool-output]');
    let previous;
    for (const attempt of [1, 2]) {
      step = `take ${attempt}: open input`;
      await primary.click();
      await page.locator('#tool[data-state="ready"] [data-active-mic]').waitFor();
      assert.equal(await result.count(), 0, 'Old take must not be shown during retest');
      assert.deepEqual(await page.evaluate('window.micTestSessions.map(track => track.readyState)'),
        attempt === 1 ? ['live'] : ['ended', 'live']);
      step = `take ${attempt}: record and stop`;
      await tool.getByRole('button', { name: 'Record', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('#tool progress')?.value >= 0.6);
      await primary.click();
      await page.locator('#tool[data-state="success"] audio').waitFor({ state: 'attached' });
      assert.equal(await page.evaluate('window.micTestSessions.every(track => track.readyState === "ended")'), true);
      step = `take ${attempt}: validate recorded audio`;
      const audio = result.locator('audio');
      const source = await audio.getAttribute('src');
      assert(source?.startsWith('blob:'));
      assert.notEqual(source, previous);
      previous = source;
      const stats = await audio.evaluate(async element => {
        const bytes = await (await fetch(element.src)).arrayBuffer();
        const context = new OfflineAudioContext(1, 1, 48000);
        const decoded = await context.decodeAudioData(bytes.slice(0));
        const samples = decoded.getChannelData(0);
        let peak = 0;
        let crossings = 0;
        for (let i = 1; i < samples.length; i++) {
          peak = Math.max(peak, Math.abs(samples[i]));
          if (samples[i - 1] <= 0 && samples[i] > 0) crossings++;
        }
        return { bytes: bytes.byteLength, seconds: decoded.duration, peak, hz: crossings / decoded.duration };
      });
      assert(stats.bytes > 44 && stats.seconds >= 0.6 && stats.peak > 0.05, JSON.stringify(stats));
      const expectedHz = attempt === 1 ? 440 : 660;
      assert(Math.abs(stats.hz - expectedHz) < 35, JSON.stringify(stats));
      step = `take ${attempt}: play in the page`;
      await result.locator('[data-playback]').click();
      await page.waitForFunction(() => document.querySelector('#tool audio')?.currentTime > 0.1);
      assert.equal(await audio.evaluate(element => element.error), null);
      console.log(`${engine.name()} take ${attempt}: ${stats.bytes} bytes, ${stats.seconds.toFixed(3)} s, peak ${stats.peak.toFixed(3)}, ${stats.hz.toFixed(0)} Hz, playback advanced`);
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: PASS (both takes)`);
  } catch (error) {
    console.error(`${engine.name()}: FAIL at ${step}: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await browser?.close();
  }
}
