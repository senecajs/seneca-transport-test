/* Copyright (c) 2026 Richard Rodger and other contributors, MIT License */
'use strict'

// Stands in for @hapi/lab in test/lab-script.test.js. script() returns a
// script that records what a test function registers on it.

exports.scripts = []

exports.script = function () {
  const calls = []
  const script = {
    calls,
    describe: (title, fn) => {
      calls.push('describe ' + title)
      fn()
    },
    it: (title) => calls.push('it ' + title),
    before: () => calls.push('before'),
    after: () => calls.push('after')
  }
  exports.scripts.push(script)
  return script
}
