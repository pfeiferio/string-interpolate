# `@pfeiferio/string-interpolate`

[![npm version](https://img.shields.io/npm/v/%40pfeiferio%2Fstring-interpolate.svg)](https://www.npmjs.com/package/@pfeiferio/string-interpolate)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![codecov](https://codecov.io/gh/pfeiferio/string-interpolate/branch/main/graph/badge.svg)](https://codecov.io/gh/pfeiferio/string-interpolate)

Lightweight string interpolation with named placeholders and filter pipelines.

* ✅ No dependencies
* ✅ No template engine
* ✅ No expressions, no loops
* ✅ Built-in and custom filters
* ✅ Configurable delimiters
* ✅ Safe, test-driven parser

---

## Installation

```bash
npm install @pfeiferio/string-interpolate
```

---

## Basic Usage

```js
import { interpolate } from '@pfeiferio/string-interpolate'

interpolate(
  'Hello {{ user.name }}',
  { user: { name: 'Pascal' } }
)
// → "Hello Pascal"
```

---

## Nested Placeholders (Dot Notation)

```js
interpolate(
  'ID: {{ order.customer.id }}',
  {
    order: {
      customer: { id: 42 }
    }
  }
)
// → "ID: 42"
```

---

## Custom Delimiters

The default delimiters are `{{` and `}}`. Use `delimiters` to change them:

```js
interpolate(
  'Hello ${ name | uppercase }',
  { name: 'pascal' },
  { delimiters: ['${', '}'] }
)
// → "Hello PASCAL"
```

* Both delimiters must be non-empty strings
* `|` cannot be used as a delimiter, since it separates filters (`<|` and `|>` work)
* With identical delimiters such as `%`, a single `%` in the surrounding text pairs with the next one and swallows the following placeholder: `100% of %name%` stays unchanged
* A placeholder, including its filter arguments, cannot contain either delimiter
* With the default delimiters, single braces are not allowed inside a placeholder either

---

## Selective Removal of Missing Placeholders

By default, unresolved placeholders are kept when `keep=true`.

With the `remove` option, you can **explicitly remove selected placeholders** when their value is missing, while keeping all others unchanged.

```js
interpolate(
  'Hello {{ user.name }} {{ user.email }}',
  {
    user: { name: 'Pascal' }
  },
  {
    keep: true,
    remove: ['user.email']
  }
)
// → "Hello Pascal "
```

### Behavior

* `remove` entries act as prefix paths
* All placeholders **under the given path** are removed if their value is `undefined`
* Existing values are **never removed**
* `remove` overrides `keep` for the specified paths

```js
interpolate(
  'Hello {{ user.email }}',
  {},
  {
    keep: true,
    remove: ['user.email']
  }
)
// → "Hello "
```

Partial matches **do** apply:

```js
interpolate(
  'Hello {{ user.email }}',
  {},
  {
    keep: true,
    remove: ['user']
  }
)
// → "Hello "
```

### Options Reference

```ts
interpolate(
  template: string,
  replacements: Record<string, unknown>,
  options?: {
    keep?: boolean
    remove?: string[]
    customFilters?: Record<string, FilterFunction>
    delimiters?: [open: string, close: string]
  }
): string
```

---

## Filters

Filters are applied using a pipe syntax.

```js
interpolate(
  '{{ name | uppercase }}',
  { name: 'pascal' }
)
// → "PASCAL"
```

Multiple filters are applied left to right:

```js
interpolate(
  '{{ name | uppercase | truncate length=3 }}',
  { name: 'pascal' }
)
// → "PAS..."
```

---

## Filter Arguments

Filters receive **named arguments** using `key=value` syntax.

```js
interpolate(
  '{{ text | truncate length=4 ending="..." }}',
  { text: 'abcdef' }
)
// → "abcd..."
```

### Argument Rules

* Arguments are key-value based
* Values may be:

    * numbers (`length=10`)
    * booleans (`pretty=true`)
    * strings (`suffix=!!!`)
    * quoted strings with spaces (`ending="..."`)
* No escaping inside quoted strings
* Whitespace is used as argument separator

---

### Filter Composition
> Interpolation is single-pass.
> If a placeholder resolves to another placeholder expression, filters are not executed immediately.
> Instead, they are appended to the resulting placeholder expression.

---

## Built-in Filters

| Filter       | Description                     |
| ------------ | ------------------------------- |
| `uppercase`  | Convert string to upper case    |
| `lowercase`  | Convert string to lower case    |
| `capitalize` | Capitalize first character      |
| `append`     | Append a suffix                 |
| `concat`     | Concatenate text                |
| `replace`    | Replace all occurrences         |
| `ltrim`      | Trim characters from start      |
| `rtrim`      | Trim characters from end        |
| `trim`       | Trim characters from both sides |
| `stripPrefix` | Remove a prefix once, only if present |
| `stripSuffix` | Remove a suffix once, only if present |
| `truncate`   | Shorten string                  |
| `default`    | Fallback for `undefined`        |
| `padStart`   | Left-pad string                 |
| `padEnd`     | Right-pad string                |
| `json`       | JSON stringify                  |

Example:

```js
interpolate(
  '{{ value | replace search=" " replace="_" }}',
  { value: 'hello world' }
)
// → "hello_world"
```

---

## Custom Filters

You can provide custom filters via the options object.

```js
interpolate(
  '{{ name | reverse }}',
  { name: 'abc' },
  {
    customFilters: {
      reverse: (value) =>
        typeof value === 'string'
          ? value.split('').reverse().join('')
          : value
    }
  }
)
// → "cba"
```

Custom filters override built-in filters with the same name.

---

## Function Values

If a replacement value is a function, it will be executed:

```js
interpolate(
  'Now: {{ now }}',
  {
    now: () => new Date().toISOString()
  }
)
```

---

## API

### `interpolate(template, replacements, options?)`

```ts
interpolate(
  template: string,
  replacements: Record<string, unknown>,
  options?: {
    keep?: boolean,
    remove?: string[],
    customFilters?: Record<string, FilterFunction>,
    delimiters?: [open: string, close: string]
  }
): string
```

---

## Design Goals

* Explicit syntax
* Predictable behavior
* No hidden magic
* Easy to extend
* Safe defaults

This package is **not** intended to be a full template engine.

---

## License

MIT

---
