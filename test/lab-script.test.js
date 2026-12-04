/* Copyright (c) 2014-2026 Richard Rodger and other contributors, MIT License */
'use strict'

// The repository's own test for projects that still pass a @hapi/lab
// script, run by node:test: every exported case against
// @seneca/transport over web and tcp, registered on a stand-in with
// lab's shape (test/support.js), and the default lab script that a test
// function creates when settings.script is not given.
// Run with: npm test

const Assert = require('node:assert/strict')
const Module = require('node:module')
const Path = require('node:path')
const { pathToFileURL } = require('node:url')
const { test } = require('node:test')

// The package itself (@seneca/transport-test).
const Shared = require('..')
const Support = require('./support')

const lab = Support.lab_script()

// web: one instance for the service, one for the client
Shared.basictest({ seneca: Support.make, script: lab, type: 'web', port: 10601 })
Shared.basicpintest({ seneca: Support.make, script: lab, type: 'web', port: 10611 })

// tcp
Shared.basictest({ seneca: Support.make, script: lab, type: 'tcp', port: 10701 })
Shared.basicpintest({ seneca: Support.make, script: lab, type: 'tcp', port: 10711 })

// @hapi/lab is not a dependency, so the default script is tested with a
// module hook that resolves '@hapi/lab' to test/fixtures/lab.js, or to
// nothing. Node.js caches a resolved module, so the test without lab
// runs first.
function resolve_lab (target) {
  return Module.registerHooks({
    resolve (specifier, context, next) {
      if ('@hapi/lab' !== specifier) return next(specifier, context)

      if (null == target) {
        const err = new Error("Cannot find module '@hapi/lab'")
        err.code = 'MODULE_NOT_FOUND'
        throw err
      }

      return { url: pathToFileURL(target).href, shortCircuit: true }
    }
  })
}

test('without settings.script, needs @hapi/lab', () => {
  const hooks = resolve_lab(null)
  try {
    Assert.throws(
      () => Shared.basictest({ seneca: Support.make, type: 'web', port: 10621 }),
      /settings\.script is not set and @hapi\/lab is not installed/
    )
  } finally {
    hooks.deregister()
  }
})

test('without settings.script, registers on a new lab script', () => {
  const fixture = Path.join(__dirname, 'fixtures', 'lab.js')
  const hooks = resolve_lab(fixture)
  try {
    const Lab = require(fixture)

    const basic = Shared.basictest({ seneca: Support.make, type: 'web', port: 10621 })
    const pin = Shared.basicpintest({ seneca: Support.make, type: 'web', port: 10631 })

    // A new script for each call, returned so that it can be exported as
    // exports.lab.
    Assert.deepEqual(Lab.scripts, [basic, pin])
    Assert.deepEqual(basic.calls, [
      'describe Basic Transport for type web',
      'before',
      'it should execute three consecutive calls',
      'after'
    ])
    Assert.deepEqual(pin.calls, [
      'describe Basic Transport using pin for type web',
      'before',
      'it should execute two consecutive calls using pin',
      'after'
    ])
  } finally {
    hooks.deregister()
  }
})
