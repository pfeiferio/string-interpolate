import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('replaces simple placeholder', () => {
  const result = interpolate('Hello {{ name }}', {name: 'Pascal'})
  assert.equal(result, 'Hello Pascal')
})

test('supports dot notation', () => {
  const result = interpolate('{{ user.name }}', {
    user: {name: 'Pascal'}
  })
  assert.equal(result, 'Pascal')
})
