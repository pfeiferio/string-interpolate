import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'
// Positive Tests
test('ltrim - removes leading whitespace by default', () => {
  const result = interpolate('{{ name | ltrim }}', {name: '   hello  '})
  assert.equal(result, 'hello  ')
})

test('ltrim - no effect when char does not match', () => {
  const result = interpolate('{{ name | ltrim char="-"}}', {name: '   hello  '})
  assert.equal(result, '   hello  ')
})

test('ltrim - removes leading custom character', () => {
  const result = interpolate('{{ name | ltrim char="-"}}', {name: '----hello#####'})
  assert.equal(result, 'hello#####')
})

test('ltrim and rtrim - chain filters with same character', () => {
  const result = interpolate('{{ name | ltrim char="-" | rtrim char="-"}}', {name: '----hello-----'})
  assert.equal(result, 'hello')
})

test('ltrim and rtrim - chain filters with different characters', () => {
  const result = interpolate('{{ name | ltrim char="-" | rtrim char="#"}}', {name: '----hello#####'})
  assert.equal(result, 'hello')
})

test('rtrim - removes trailing whitespace by default', () => {
  const result = interpolate('{{ name | rtrim }}', {name: '   hello  '})
  assert.equal(result, '   hello')
})

test('trim - removes leading and trailing whitespace', () => {
  const result = interpolate('{{ name | trim }}', {name: '   hello  '})
  assert.equal(result, 'hello')
})

test('trim - removes custom character from both sides', () => {
  const result = interpolate('{{ name | trim char="-"}}', {name: '----hello-----'})
  assert.equal(result, 'hello')
})

// Negative Tests
test('ltrim - handles empty string', () => {
  const result = interpolate('{{ name | ltrim }}', {name: ''})
  assert.equal(result, '')
})

test('ltrim - handles undefined value', () => {
  const result = interpolate('{{ name | ltrim }}', {}, {keep: false})
  assert.equal(result, '')
})

test('ltrim - handles null value', () => {
  const result = interpolate('{{ name | ltrim }}', {name: null})
  assert.equal(result, '')
})

test('ltrim - handles non-string value (number)', () => {
  const result = interpolate('{{ count | ltrim }}', {count: 123})
  assert.equal(result, '123')
})

test('ltrim - handles string with no leading characters to trim', () => {
  const result = interpolate('{{ name | ltrim }}', {name: 'hello'})
  assert.equal(result, 'hello')
})

test('rtrim - handles empty string', () => {
  const result = interpolate('{{ name | rtrim }}', {name: ''})
  assert.equal(result, '')
})

test('rtrim - handles string with no trailing characters to trim', () => {
  const result = interpolate('{{ name | rtrim }}', {name: 'hello'})
  assert.equal(result, 'hello')
})

test('trim - handles empty string', () => {
  const result = interpolate('{{ name | trim }}', {name: ''})
  assert.equal(result, '')
})

test('trim - handles special regex characters safely', () => {
  const result = interpolate('{{ name | trim char="."}}', {name: '...hello...'})
  assert.equal(result, 'hello')
})

test('trim - handles special regex characters (asterisk)', () => {
  const result = interpolate('{{ name | trim char="*"}}', {name: '***hello***'})
  assert.equal(result, 'hello')
})

test('trim - handles special regex characters (plus)', () => {
  const result = interpolate('{{ name | trim char="+"}}', {name: '+++hello+++'})
  assert.equal(result, 'hello')
})

test('ltrim - handles multiple consecutive characters', () => {
  const result = interpolate('{{ name | ltrim char="-"}}', {name: '----------hello'})
  assert.equal(result, 'hello')
})

test('trim - preserves characters in the middle', () => {
  const result = interpolate('{{ name | trim char="-"}}', {name: '---hel-lo---'})
  assert.equal(result, 'hel-lo')
})
