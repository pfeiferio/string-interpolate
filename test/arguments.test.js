import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('passes named arguments to filter', () => {
  const result = interpolate(
    '{{ name | append suffix="!!!" }}',
    {name: 'Hi'}
  )
  assert.equal(result, 'Hi!!!')
})

test('supports numeric arguments', () => {
  const result = interpolate(
    '{{ text | truncate length=4 }}',
    {text: 'abcdef'}
  )
  assert.equal(result, 'abcd...')
})
