import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('supports custom filters', () => {
  const result = interpolate(
    '{{ name | reverse }}',
    { name: 'abc' },
    {
      customFilters: {
        reverse: (value) => value.split('').reverse().join('')
      }
    }
  )

  assert.equal(result, 'cba')
})
