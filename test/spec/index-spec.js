'use strict';

const task = require('../../');

let assert;

before(async function () {
    assert = (await import('chai')).assert;
});

describe('Index Tests', function () {
    it('task loading', function () {
        assert.isFunction(task);
    });
});
