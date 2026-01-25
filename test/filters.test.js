import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('applies uppercase filter', () => {
  const result = interpolate('{{ name | uppercase }}', { name: 'pascal' })
  assert.equal(result, 'PASCAL')
})

test('applies multiple filters in order', () => {
  const result = interpolate(
    '{{ name | uppercase | truncate length=3 ending=.}}',
    { name: 'pascal' }
  )
  assert.equal(result, 'PAS.')
})

test('does not apply filters to newly introduced placeholders', () => {
  const result = interpolate(
    'hallo  {{ user | lowercase }}',
    {
      user: '  {{ userFullName }}  '
    }
  )

  assert.equal(result, 'hallo    {{ userFullName | lowercase }}  ')
})

test('appends filters to placeholder expressions', () => {

  const result = interpolate(
    'hallo {{ user | lowercase }}',
    {
      user: 'ich {{ userFullName | uppercase }}'
    }
  )

  assert.equal(result, 'hallo ich {{ userFullName | uppercase | lowercase }}')
})
