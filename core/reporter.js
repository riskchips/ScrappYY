const fs = require("fs");
const path = require("path");
const chalk = require("chalk");

async function run(data) {
    const file =
        "output/reports/report_" +
        Date.now() +
        ".json";

    const final =
        JSON.stringify(
            data,
            null,
            4
        );

    fs.writeFileSync(
        path.join(
            process.cwd(),
            file
        ),
        final
    );

    console.log(
        chalk.green(
            `[SAVE] ${file}`
        )
    );
}

module.exports = {
    run
};