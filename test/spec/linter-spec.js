'use strict';

const Linter = require('../../tasks/linter');

let assert;

before(async function () {
    assert = (await import('chai')).assert;
});

describe('Linter', function () {
    describe('run', function () {
        const grunt = {
            log: {
                ok(message) {
                    assert.isDefined(message);
                }
            },
            util: {
                pluralize(number, message) {
                    assert.isNumber(number);
                    assert.isDefined(message);
                }
            },
            fail: {
                warn() {
                    assert.fail();
                }
            }
        };

        const create = function (data, filesSrc) {
            const linter = new Linter();

            linter.options = function (options) {
                assert.deepEqual(options, {});

                return data || {};
            };

            linter.filesSrc = filesSrc;

            return linter;
        };

        it('no data', function (done) {
            let lintCalled = false;
            const linter = create();

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined
                });

                callback();
            });
        });

        it('empty data', function (done) {
            let lintCalled = false;
            const linter = create({});

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined
                });

                callback();
            });
        });

        it('files provided', function (done) {
            let lintCalled = false;
            const linter = create(undefined, [1, 2, 3]);

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [1, 2, 3],
                    config: undefined
                });

                callback();
            });
        });

        it('config provided', function (done) {
            let lintCalled = false;
            const linter = create({
                config: ['test', true, 5]
            });

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: ['test', true, 5]
                });

                callback();
            });
        });

        it('strings provided', function (done) {
            let lintCalled = false;
            const linter = create({
                strings: 'test string'
            });

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined,
                    strings: 'test string'
                });

                callback();
            });
        });

        it('frontMatter provided', function (done) {
            let lintCalled = false;
            const linter = create({
                frontMatter: 'test frontMatter'
            });

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(valid);
                    assert.isTrue(lintCalled);

                    done();
                };
            };

            linter.run(grunt, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined,
                    frontMatter: 'test frontMatter'
                });

                callback();
            });
        });

        it('ignores the removed resultVersion option and accepts clean results', function (done) {
            const linter = create({
                resultVersion: 3
            }, ['clean.md']);

            linter.run(grunt, function (options, callback) {
                assert.notProperty(options, 'resultVersion');
                callback(null, {
                    'clean.md': []
                });
            }, function (valid) {
                assert.isTrue(valid);
                done();
            });
        });

        it('lint error', function (done) {
            let lintCalled = false;
            let warnCalled = false;
            const linter = create();

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(warnCalled);
                    assert.isFalse(valid);

                    done();
                };
            };

            linter.run({
                fail: {
                    warn(message) {
                        assert.isTrue(lintCalled);
                        assert.include(message, 'Error: test');
                        warnCalled = true;
                    }
                }
            }, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined
                });

                callback(new Error('test'));
            });
        });

        it('lint result data', function (done) {
            let lintCalled = false;
            let warnCalled = false;
            const linter = create();

            linter.async = function () {
                return function (valid) {
                    assert.isTrue(warnCalled);
                    assert.isFalse(valid);

                    done();
                };
            };

            linter.run({
                fail: {
                    warn(message) {
                        assert.isTrue(lintCalled);
                        assert.equal(message, '\nfirst.md:2 MD013/line-length Line length ' +
                            '[Detail: Expected: 80; Actual: 100] [Context: long line]\n' +
                            'second.md:1 MD018/no-missing-space-atx No space after hash\n');
                        warnCalled = true;
                    }
                }
            }, function (options, callback) {
                lintCalled = true;

                assert.deepEqual(options, {
                    files: [],
                    config: undefined
                });

                callback(null, {
                    'first.md': [{
                        lineNumber: 2,
                        ruleNames: ['MD013', 'line-length'],
                        ruleDescription: 'Line length',
                        errorDetail: 'Expected: 80; Actual: 100',
                        errorContext: 'long line'
                    }],
                    'clean.md': [],
                    'second.md': [{
                        lineNumber: 1,
                        ruleNames: ['MD018', 'no-missing-space-atx'],
                        ruleDescription: 'No space after hash',
                        errorDetail: null,
                        errorContext: null
                    }]
                });
            });
        });

        it('completes with failure even when grunt.fail.warn throws', function () {
            const linter = create();
            const warning = new Error('warning');
            let completed = false;

            assert.throws(function () {
                linter.run({
                    fail: {
                        warn() {
                            throw warning;
                        }
                    }
                }, function (options, callback) {
                    callback(new Error('lint failed'));
                }, function (valid) {
                    assert.isFalse(valid);
                    completed = true;
                });
            }, 'warning');
            assert.isTrue(completed);
        });
    });
});
