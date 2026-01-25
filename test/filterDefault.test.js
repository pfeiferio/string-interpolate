import test from "node:test";
import assert from "node:assert/strict";
import {interpolate} from "../dist/interpolate.js";

test('defaultvalue', () => {
  const result = interpolate('{{ name | default default="mydef" }}', {
    name: undefined
  })
  assert.equal(result, 'mydef')
})

test('defaultvalue', () => {
  const result = interpolate('{{ name | default default="mydef" }}', {
    name: null
  })
  assert.equal(result, '')
})

test('defaultvalue', () => {
  const result = interpolate('{{ name | default default="mydef" }}', {
    name: ''
  })
  assert.equal(result, '')
})
