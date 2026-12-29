import test from 'ava'
import { version, licence, PixelManipulator, rules, StringRenderer } from '../src/pixelmanipulator'
import * as package_json from '../package.json'

test('ava is probabbly working', t => {
  t.pass()
})
test('version numbers match', t => {
  t.assert(licence.includes(version), 'licence includes version')
  t.is(version, package_json.version, 'package json matches version')
  // TODO: pnpm lockfile doesn't include version.
  // This one I actually keep forgetting to do
  // t.is(version, package_lock_json.version, 'package lock matches version')
})

test('a blinker oscillates on a five-column grid (#50)', t => {
  const size = 5
  let frame = ''
  const renderer = new StringRenderer(s => { frame = s })
  renderer.defaultRenderAs = '#'
  const p = new PixelManipulator(renderer, size, size)
  const live = p.addElement({
    ...rules.lifelike(p, 'B3/S23'),
    name: 'live',
    renderAs: '@'
  })
  const x = 1
  const length = 3
  const step = 1
  for (let y = 0; y < length; y += step) p.setPixel({ x, y }, live)

  p.iterate()
  t.is(frame, ['#####', '@@@##', '#####', '#####', '#####'].join('\n'))
  p.iterate()
  t.is(frame, ['#@###', '#@###', '#@###', '#####', '#####'].join('\n'))
})

test('a distant cell cannot suppress a birth with wrapping disabled (#50)', t => {
  const size = 100
  const p = new PixelManipulator(new StringRenderer(() => undefined), size, size)
  const live = p.addElement({
    ...rules.lifelike(p, 'B3/S23', false),
    name: 'live',
    renderAs: '@'
  })
  // The isolated cell makes (0, 51) get checked before (96, 50) in the same byte.
  const x = 96
  const y = 51
  const isolatedX = 1
  const step = 1
  p.setPixel({ x: isolatedX, y }, live)
  const columns = [x - step, x, x + step]
  columns.forEach(column => { p.setPixel({ x: column, y }, live) })

  p.iterate()
  const rows = [y - step, y, y + step]
  rows.forEach(row => { t.is(p.getPixelId({ x, y: row }), live) })
})

test("Brian's Brain grows symmetrically across the left edge (#50)", t => {
  const size = 100
  const p = new PixelManipulator(new StringRenderer(() => undefined), size, size)
  const dying = p.addElement({
    name: 'dying',
    renderAs: '-',
    liveCell: loc => { p.setPixel(loc, p.defaultId) }
  })
  const on = p.addElement({
    ...rules.lifelike(p, 'B2/S'),
    name: 'on',
    renderAs: '@',
    liveCell: loc => { p.setPixel(loc, dying) }
  })
  const top = 0
  const left = 0
  const step = 1
  p.setPixel({ x: left, y: top }, on)
  p.setPixel({ x: left + step, y: top }, on)

  const generations = 5
  for (let i = 0; i < generations; i += step) p.iterate()
  const y = 1
  const leftWing = 98
  const rightWing = 3
  t.is(p.getPixelId({ x: leftWing, y }), on)
  t.is(p.getPixelId({ x: rightWing, y }), on)
})
// vi: tabstop=2 shiftwidth=2 expandtab
