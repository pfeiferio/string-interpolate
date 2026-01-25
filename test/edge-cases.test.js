import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('handles null values', () => {
  const result = interpolate('{{ value }}', { value: null })
  assert.equal(result, '')
})

test('function replacement is executed', () => {
  const result = interpolate('{{ now }}', {
    now: () => 'DATE'
  })
  assert.equal(result, 'DATE')
})
