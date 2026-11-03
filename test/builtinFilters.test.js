import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinFilters} from '../dist/builtinFilters.js'
import {interpolate} from "../dist/interpolate.js";

test('uppercase converts string to upper case', () => {
  assert.equal(builtinFilters.uppercase('hello'), 'HELLO')
  const result = interpolate(
    '{{ val | uppercase }}',
    {val: 'hello'}
  )
  assert.equal(result, 'HELLO')
})

test('uppercase returns non-string unchanged', () => {
  assert.equal(builtinFilters.uppercase(123), 123)
  const result = interpolate(
    '{{ val | uppercase }}',
    {val: '123'}
  )
  assert.equal(result, '123')
})

test('lowercase converts string to lower case', () => {
  assert.equal(builtinFilters.lowercase('HeLLo'), 'hello')
  const result = interpolate(
    '{{ val | lowercase }}',
    {val: 'HeLLo'}
  )
  assert.equal(result, 'hello')
})

test('capitalize capitalizes first letter only', () => {
  assert.equal(builtinFilters.capitalize('hELLo'), 'Hello')
  const result = interpolate(
    '{{ val | capitalize }}',
    {val: 'hELLo'}
  )
  assert.equal(result, 'Hello')
})

test('append adds suffix to string', () => {
  assert.equal(
    builtinFilters.append('test', {suffix: '!'}),
    'test!'
  )
  const result = interpolate(
    '{{ val | append suffix="!"}}',
    {val: 'test'}
  )
  assert.equal(result, 'test!')
})

// Concat - array param
// test('concat appends text regardless of type', () => {
//   assert.equal(
//     builtinFilters.concat('a', {text: 'b'}),
//     'ab'
//   )
//
//   const result = interpolate(
//     '{{ val | append concat="!"}}',
//     {val: 'test'}
//   )
//   assert.equal(result, 'test!')
// })

test('ltrim removes leading characters', () => {
  assert.equal(
    builtinFilters.ltrim('---test', {char: '-'}),
    'test'
  )
})

test('rtrim removes trailing characters', () => {
  assert.equal(
    builtinFilters.rtrim('test---', {char: '-'}),
    'test'
  )
})

test('trim removes leading and trailing characters', () => {
  assert.equal(
    builtinFilters.trim('---test---', {char: '-'}),
    'test'
  )
})

test('replace replaces all occurrences', () => {
  assert.equal(
    builtinFilters.replace('a-b-c', {search: '-', replace: '_'}),
    'a_b_c'
  )
})

test('replace returns non-string unchanged', () => {
  assert.equal(
    builtinFilters.replace(123, {search: '1', replace: 'x'}),
    123
  )
})

test('truncate shortens string and appends ending', () => {
  assert.equal(
    builtinFilters.truncate('abcdef', {length: 3}),
    'abc...'
  )
})

test('truncate respects custom ending', () => {
  assert.equal(
    builtinFilters.truncate('abcdef', {length: 3, ending: '!'}),
    'abc!'
  )
})

test('truncate returns string unchanged if shorter than length', () => {
  assert.equal(
    builtinFilters.truncate('abc', {length: 5}),
    'abc'
  )
})

test('default returns value if defined', () => {
  assert.equal(
    builtinFilters.default('x', {default: 'y'}),
    'x'
  )
})

test('default returns fallback if value is undefined', () => {
  assert.equal(
    builtinFilters.default(undefined, {default: 'y'}),
    'y'
  )
})

test('padStart pads string to given length', () => {
  assert.equal(
    builtinFilters.padStart('1', {length: 3, padChar: '0'}),
    '001'
  )
})

test('padEnd pads string to given length', () => {
  assert.equal(
    builtinFilters.padEnd('1', {length: 3, padChar: '0'}),
    '100'
  )
})

test('json stringifies value', () => {
  assert.equal(
    builtinFilters.json({a: 1}),
    '{"a":1}'
  )
})

test('json pretty prints when enabled', () => {
  assert.equal(
    builtinFilters.json({a: 1}, {pretty: true}),
    JSON.stringify({a: 1}, null, 2)
  )
})

test('filters return non-string unchanged where applicable', () => {
  assert.equal(builtinFilters.uppercase(null), null)
  assert.equal(builtinFilters.lowercase(false), false)
})

test('append ignores non-string input', () => {
  assert.equal(
    builtinFilters.append(123, {suffix: 'x'}),
    123
  )
})

test('stripPrefix removes the prefix once, only when present', () => {
  assert.equal(builtinFilters.stripPrefix('a2_abc', {prefix: 'a2_'}), 'abc')
  assert.equal(builtinFilters.stripPrefix('t2_abc', {prefix: 'a2_'}), 't2_abc')
  assert.equal(builtinFilters.stripPrefix('a2_a2_x', {prefix: 'a2_'}), 'a2_x')
  assert.equal(builtinFilters.stripPrefix('abc'), 'abc')
  assert.equal(
    interpolate('{{ id | stripPrefix prefix="a2_" | stripPrefix prefix="t2_" }}', {id: 't2_x'}),
    'x'
  )
})

test('stripSuffix removes the suffix once, only when present', () => {
  assert.equal(builtinFilters.stripSuffix('abc_x', {suffix: '_x'}), 'abc')
  assert.equal(builtinFilters.stripSuffix('abc', {suffix: '_x'}), 'abc')
  assert.equal(builtinFilters.stripSuffix('abc'), 'abc')
})
