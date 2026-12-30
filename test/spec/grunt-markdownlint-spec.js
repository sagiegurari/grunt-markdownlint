'use strict';

const task = require('../../tasks/grunt-markdownlint');

let assert;

before(async function () {
    assert = (await import('chai')).assert;
});

describe('Grunt Markdownlint', function () {
    it('register', function (done) {
        let registerCalled = false;
        let okCalled = false;

        const grunt = {
            registerMultiTask(name, taskFunc) {
                assert.equal(name, 'markdownlint');
                assert.isFunction(taskFunc);

                registerCalled = true;
            },
            options() {
                return {};
            },
            log: {
                ok() {
                    okCalled = true;
                }
            },
            util: {
                pluralize(number, message) {
                    assert.isNumber(number);
                    assert.isDefined(message);
                }
            }
        };

        grunt.async = function () {
            return function doneCallback(valid) {
                assert.isTrue(valid);
                assert.isTrue(okCalled);

                done();
            };
        };

        const taskFunction = task(grunt);

        assert.isTrue(registerCalled);
        assert.isFunction(taskFunction);

        taskFunction.call(grunt);
    });

    it('reports real markdownlint errors', function (done) {
        let warning;
        const grunt = {
            registerMultiTask() {},
            options() {
                return {
                    strings: {
                        'broken.md': '#Heading\n'
                    }
                };
            },
            fail: {
                warn(message) {
                    warning = message;
                }
            },
            async () {
                return function (valid) {
                    assert.isFalse(valid);
                    assert.include(warning, 'broken.md:1 MD018/no-missing-space-atx');
                    assert.include(warning, '[Context: #Heading]');
                    done();
                };
            }
        };

        task(grunt).call(grunt);
    });

    it('lints math with the real markdownlint dependency', function (done) {
        const grunt = {
            registerMultiTask() {},
            options() {
                return {
                    strings: {
                        'math.md': '# Math\n\n$x$ and $y$.\n'
                    }
                };
            },
            log: {
                ok() {}
            },
            util: {
                pluralize() {
                    return 'files';
                }
            },
            async () {
                return function (valid) {
                    assert.isTrue(valid);
                    done();
                };
            }
        };

        task(grunt).call(grunt);
    });
});
