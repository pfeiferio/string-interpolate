import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('keeps placeholder if value is missing (default)', () => {
  const result = interpolate('Hi {{ name }}', {})
  assert.equal(result, 'Hi {{ name }}')
})

test('removes placeholder if keep=false', () => {
  const result = interpolate('Hi {{ name }}', {}, { keep: false })
  assert.equal(result, 'Hi ')
})
