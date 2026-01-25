import test from 'node:test'
import assert from 'node:assert/strict'
import { castValue } from '../dist/castValue.js'

test('casts integer numbers', () => {
  assert.equal(castValue('10'), 10)
})

test('casts floating point numbers', () => {
  assert.equal(castValue('10.5'), 10.5)
})

test('does not cast partially numeric strings', () => {
  assert.equal(castValue('1.2a'), '1.2a')
})

test('does not cast non-numeric strings', () => {
  assert.equal(castValue('abc'), 'abc')
})

test('casts true (case-insensitive)', () => {
  assert.equal(castValue('true'), true)
  assert.equal(castValue('TRUE'), true)
})

test('casts false (case-insensitive)', () => {
  assert.equal(castValue('false'), false)
  assert.equal(castValue('FALSE'), false)
})

test('casts null (case-insensitive)', () => {
  assert.equal(castValue('null'), null)
  assert.equal(castValue('NULL'), null)
})

test('does not cast NaN or Infinity', () => {
  assert.equal(castValue('NaN'), 'NaN')
  assert.equal(castValue('Infinity'), 'Infinity')
})

test('keeps strings untouched otherwise', () => {
  assert.equal(castValue('!!!'), '!!!')
})
