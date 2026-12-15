/**
 * Integration regression test for the `hasEventHandler` button false positive.
 *
 * `testInteractivity`'s in-page `hasEventHandler` returned true for EVERY
 * `<button>` and every `<input type=submit|button>` ("can't detect
 * addEventListener from DOM, assume true for semantic elements"). A bare
 * `<button>` with no handler, and a submit button in a form that submits
 * nowhere, were therefore never reported as NO_HANDLER even though clicking
 * them does nothing.
 *
 * Rule under test: a button is "handled" only when it has an author handler
 * (inline attribute, onclick property, or a real listener found through
 * DevTools' getEventListeners on the element, its ancestors, document or
 * window) or a real native activation (submit in a form that submits,
 * reset in a form, popovertarget/commandfor). Mirrors
 * `hasNativeActivation` in src/extract.ts.
 *
 * Counterexamples assert the predicate does not over-correct: buttons wired
 * with addEventListener, delegated from document, or natively activated must
 * NOT be flagged.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { BrowserPool } from './engine/browser-pool.js'
import { CompatPage } from './engine/compat.js'
import { testInteractivity } from './interactivity.js'

const TEST_PAGE = `<!doctype html><html><head></head><body>
  <!-- Dead: must be flagged. -->
  <button id="bare-btn">Bare Button</button>
  <input id="bare-input-btn" type="button" value="Bare Input">
  <form><button id="no-action-submit" type="submit">No Action Submit</button></form>

  <form id="side-form"><button id="side-btn" type="button">Side Button</button></form>

  <!-- Native activation: must NOT be flagged. -->
  <form method="post"><button id="post-submit" type="submit">Post Here</button></form>
  <form action="/x"><button id="form-submit-btn" type="submit">Save Form</button></form>
  <form action="/z"><input id="input-submit" type="submit" value="Send Input"></form>
  <button id="popover-btn" popovertarget="pop">Open Popover</button><div id="pop" popover>hi</div>

  <!-- Author handlers: must NOT be flagged. -->
  <button id="attr-btn" onclick="void 0">Attr Wired</button>
  <button id="prop-btn">Prop Wired</button>
  <button id="listener-btn">Listener Wired</button>
  <div id="delegate-root"><button id="delegated-btn">Delegated</button></div>
  <form id="js-form"><button id="js-submit" type="submit">JS Submit</button></form>
<script>
  document.getElementById('prop-btn').onclick = function () { void 0 }
  document.getElementById('listener-btn').addEventListener('click', function () {})
  document.getElementById('delegate-root').addEventListener('click', function () {})
  document.getElementById('side-form').addEventListener('submit', function () {})
  document.getElementById('js-form').addEventListener('submit', function (e) { e.preventDefault() })
</script>
</body></html>`

const TEST_URL = 'data:text/html,' + encodeURIComponent(TEST_PAGE)
const pool = new BrowserPool({ launchOptions: { headless: true } })

let noHandler: string
let buttons: Awaited<ReturnType<typeof testInteractivity>>['buttons']

beforeAll(async () => {
  const driver = await pool.acquire()
  try {
    await driver.navigate(TEST_URL)
    const result = await testInteractivity(new CompatPage(driver))
    buttons = result.buttons
    noHandler = result.issues
      .filter(i => i.type === 'NO_HANDLER')
      .map(i => `${i.element} ${i.description}`)
      .join(' | ')
  } finally {
    pool.release()
  }
}, 60_000)

afterAll(async () => { await pool.close() })

function handlerFor(text: string): boolean {
  const b = buttons.find(x => x.text === text)
  if (!b) throw new Error(`fixture button "${text}" not found`)
  return b.hasHandler
}

describe('interactivity button handlers: dead buttons are flagged', () => {
  it.each(['Bare Button', 'Bare Input', 'No Action Submit', 'Side Button'])('%s is reported as having no handler', (text) => {
    expect(handlerFor(text)).toBe(false)
    expect(noHandler).toContain(text)
  })
})

describe('interactivity button handlers: working buttons are not flagged', () => {
  it.each([
    'Save Form', 'Post Here', 'Send Input', 'Open Popover',
    'Attr Wired', 'Prop Wired', 'Listener Wired', 'Delegated', 'JS Submit',
  ])('%s is reported as handled', (text) => {
    expect(handlerFor(text)).toBe(true)
    expect(noHandler).not.toContain(text)
  })
})
