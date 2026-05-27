const chalk = require("chalk");

function normalizeUrl(url) {
    if (
        !url.startsWith("http://") &&
        !url.startsWith("https://")
    ) {
        return "https://" + url;
    }

    return url;
}

function sleep(ms) {
    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

function random(min, max) {
    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}

function log(type, text) {
    const styles = {
        info: chalk.cyan,
        success: chalk.green,
        error: chalk.red,
        warn: chalk.yellow
    };

    const style =
        styles[type] || chalk.white;

    console.log(
        style(
            `[${type.toUpperCase()}]`
        ) +
        " " +
        chalk.gray(text)
    );
}

module.exports = {
    normalizeUrl,
    sleep,
    random,
    log
};