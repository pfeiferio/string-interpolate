import {interpolate} from "../dist/interpolate.js";
import test from 'node:test';
import assert from 'node:assert/strict'

test('removes missing placeholder listed in remove', () => {
  const result = interpolate(
    'Hello {{ user.email }}',
    {},
    {keep: true, remove: ['user.email']}
  )
  assert.equal(result, 'Hello ')
})
test('does not remove existing value even if path is in remove', () => {
  const result = interpolate(
    'Hello {{ user.email }}',
    {user: {email: 'a@b.c'}},
    {keep: true, remove: ['user.email']}
  )
  assert.equal(result, 'Hello a@b.c')
})

test('remove matches prefix paths', () => {
  const result = interpolate(
    'Hello {{ user.email }}',
    {},
    { keep: true, remove: ['user'] }
  )
  assert.equal(result, 'Hello ')
})
