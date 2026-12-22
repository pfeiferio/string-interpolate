import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('supports custom delimiters and ignores the default ones', () => {
  const result = interpolate('[[ name ]] {{ name }}', {name: 'Pascal'}, {delimiters: ['[[', ']]']})
  assert.equal(result, 'Pascal {{ name }}')
})

test('supports filters with custom delimiters', () => {
  const result = interpolate('${name|uppercase}', {name: 'a'}, {delimiters: ['${', '}']})
  assert.equal(result, 'A')
})

test('keeps unresolved placeholders with custom delimiters', () => {
  const result = interpolate('<% a %> <% b %>', {}, {delimiters: ['<%', '%>']})
  assert.equal(result, '<% a %> <% b %>')
})

test('supports identical opening and closing delimiter', () => {
  const result = interpolate('%a% and %b%', {a: 1, b: 2}, {delimiters: ['%', '%']})
  assert.equal(result, '1 and 2')
})

test('supports delimiters containing a pipe', () => {
  const result = interpolate('<| a |> x |> <| a | append suffix=! |>', {a: 'y'}, {delimiters: ['<|', '|>']})
  assert.equal(result, 'y x |> y!')
})

test('appends filters to a nested placeholder using custom delimiters', () => {
  const result = interpolate('$$ a | uppercase $$', {a: '$$ b $$'}, {delimiters: ['$$', '$$']})
  assert.equal(result, '$$ b | uppercase $$')
})

test('throws on "|" as delimiter', () => {
  for (const delimiters of [['|', '}'], ['{', '|'], ['|', '|']]) {
    assert.throws(() => interpolate('a', {}, {delimiters}), TypeError)
  }
})

test('treats repeated nested placeholders alike', () => {
  const result = interpolate('{{ a | uppercase }} / {{ a | uppercase }}', {a: '{{ b }}'})
  assert.equal(result, '{{ b | uppercase }} / {{ b | uppercase }}')
})

test('throws on empty delimiter', () => {
  assert.throws(() => interpolate('a', {}, {delimiters: ['', '}']}), TypeError)
})

test('does not backtrack catastrophically on unclosed placeholders', () => {
  const options = [{}, {delimiters: ['[[', ']]']}]
  const inputs = [' '.repeat(5000), 'a' + '|x'.repeat(40)]

  const start = performance.now()
  for (const option of options) {
    const [open] = option.delimiters ?? ['{{']
    for (const input of inputs) {
      assert.equal(interpolate(open + input, {}, option), open + input)
    }
  }
  assert.ok(performance.now() - start < 1000)
})
