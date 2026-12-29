'use strict';

/**
 * Registers markdownlint as a Grunt task.
 *
 * @module grunt-markdownlint
 */

const Linter = require('./linter');

/**
 * Registers the markdown linting task.
 *
 * @function
 * @private
 * @param {Object} grunt - The grunt object
 * @returns {function} The task function
 */
module.exports = function registerTask(grunt) {
    const runTask = function runTask() {
        const done = this.async();
        const taskContext = this;

        import('markdownlint/async')
            .then(function onMarkdownlintLoaded(markdownlint) {
                Linter.prototype.run.call(taskContext, grunt, markdownlint.lint, done);
            }, function onMarkdownlintLoadError(error) {
                grunt.fail.warn(error);
                done(false);
            });
    };

    grunt.registerMultiTask('markdownlint', runTask);

    return runTask;
};
