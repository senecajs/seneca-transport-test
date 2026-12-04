/* Copyright (c) 2014-2026 Richard Rodger and other contributors, MIT License */
'use strict'

// Shared by the repository's own tests (test/lab-script.test.js,
// test/node.test.js).

const Test = require('node:test')
const Seneca = require('seneca')

// A new Seneca instance with the transport under test. The tests call
// this once for the service side and once for the client side.
function make () {
  return Seneca().test().use('@seneca/transport')
}

// A stand-in for a @hapi/lab script, for the cases of a project that
// still passes one. It registers on node:test and calls the functions as
// lab does: a describe body must be synchronous, and each case and hook
// is called with one flags argument and is waited for through the
// promise it returns. Hooks take (options, fn) or (fn), as in lab.
function lab_script () {
  const call = (fn) => () => fn.call(null, { context: {}, note () {} })

  const hook = (name) => (options, fn) =>
    'function' === typeof options
      ? Test[name](call(options))
      : Test[name](call(fn), options)

  return {
    describe (title, fn) {
      Test.describe(title, () => {
        const out = fn.call(null)
        if (out && 'function' === typeof out.then) {
          throw new Error(`Function for experiment '${title}' must be a synchronous function.`)
        }
      })
    },
    it (title, options, fn) {
      if ('function' === typeof options) return Test.it(title, call(options))
      return Test.it(title, options, call(fn))
    },
    before: hook('before'),
    after: hook('after'),
    beforeEach: hook('beforeEach'),
    afterEach: hook('afterEach')
  }
}

module.exports = {
  make,
  lab_script
}
