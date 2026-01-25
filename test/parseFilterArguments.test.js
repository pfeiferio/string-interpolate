import test from 'node:test'
import assert from 'node:assert/strict'
import {parseFilterArguments} from '../dist/parseFilterArguments.js'

test('returns empty object for empty input', () => {
  assert.deepEqual(parseFilterArguments(''), {})
  assert.deepEqual(parseFilterArguments('   '), {})
})

test('parses single numeric argument', () => {
  assert.deepEqual(
    parseFilterArguments('length=10'),
    {length: 10}
  )
})

test('parses multiple arguments', () => {
  assert.deepEqual(
    parseFilterArguments('length=10 ending=...'),
    {length: 10, ending: '...'}
  )
})

test('parses quoted string arguments', () => {
  assert.deepEqual(
    parseFilterArguments('ending="..."'),
    {ending: '...'}
  )
})

test('parses quoted strings with spaces', () => {
  assert.deepEqual(
    parseFilterArguments('ending="a b c"'),
    {ending: 'a b c'}
  )
})

test('supports single quoted strings', () => {
  assert.deepEqual(
    parseFilterArguments("ending='hello world'"),
    {ending: 'hello world'}
  )
})

test('parses boolean values', () => {
  assert.deepEqual(
    parseFilterArguments('enabled=true disabled=false'),
    {enabled: true, disabled: false}
  )
})

test('parses null values', () => {
  assert.deepEqual(
    parseFilterArguments('value=null'),
    {value: null}
  )
})

test('ignores excessive whitespace', () => {
  assert.deepEqual(
    parseFilterArguments('  a=1    b=2   '),
    {a: 1, b: 2}
  )
})

test('keeps unquoted strings as strings', () => {
  assert.deepEqual(
    parseFilterArguments('suffix=!!!'),
    {suffix: '!!!'}
  )
})

test('does not throw on malformed input', () => {
  assert.doesNotThrow(() => {
    parseFilterArguments('length= ending="abc')
  })
})

test('parses last argument without trailing space', () => {
  assert.deepEqual(
    parseFilterArguments('a=1'),
    {a: 1}
  )
})

test('parses last quoted argument without trailing space', () => {
  assert.deepEqual(
    parseFilterArguments('a="hello"'),
    {a: 'hello'}
  )
})

test('parses multiple args where last one is quoted', () => {
  assert.deepEqual(
    parseFilterArguments('a=1 b="c d"'),
    {a: 1, b: 'c d'}
  )
})

test('empty quoted string', () => {
  assert.deepEqual(
    parseFilterArguments('a=""'),
    {a: ''}
  )
})

test('single character quoted string', () => {
  assert.deepEqual(
    parseFilterArguments('a="x"'),
    {a: 'x'}
  )
})

test('quoted string containing other quote type', () => {
  assert.deepEqual(
    parseFilterArguments(`a="hello 'world'"`),
    {a: "hello 'world'"}
  )
})

test('ignores argument without key', () => {
  assert.deepEqual(
    parseFilterArguments('=123'),
    {}
  )
})

test('ignores argument without value', () => {
  assert.deepEqual(
    parseFilterArguments('a='),
    {}
  )
})

test('ignores incomplete quoted value', () => {
  assert.deepEqual(
    parseFilterArguments('a="abc'),
    {}
  )
})

test('continues parsing after malformed argument', () => {
  assert.deepEqual(
    parseFilterArguments('a=1 b=" c=3'),
    {a: 1}
  )
})

test('supports underscore and numbers in keys', () => {
  assert.deepEqual(
    parseFilterArguments('a1=1 _b2=2'),
    {a1: 1, _b2: 2}
  )
})

test('overwrites duplicate keys with last value', () => {
  assert.deepEqual(
    parseFilterArguments('a=1 a=2'),
    {a: 2}
  )
})

test('does not treat tabs as argument separators', () => {
  assert.deepEqual(
    parseFilterArguments('a="1\t"b=2'),
    {a: "1\t", b: 2}
  )
})

test('treats tabs as whitespace separators', () => {
  assert.deepEqual(
    parseFilterArguments('a=1\tb=2'),
    {a: 1, b: 2}
  )
})

test('does not cast empty string', () => {
  assert.deepEqual(
    parseFilterArguments('a=""'),
    {a: ''}
  )
})

test('does not cast whitespace-only value', () => {
  assert.deepEqual(
    parseFilterArguments('a=" "'),
    {a: ' '}
  )
})

test('does not cast leading-zero numbers incorrectly', () => {
  assert.deepEqual(
    parseFilterArguments('a=01'),
    {a: 1}
  )
})
