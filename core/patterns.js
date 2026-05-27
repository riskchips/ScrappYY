const cheerio = require("cheerio");
const crypto = require("crypto");

function hash(text) {
    return crypto
        .createHash("md5")
        .update(text)
        .digest("hex");
}

function getNodeSignature($, el) {
    const children =
        $(el).children().length;

    const tag =
        el.tagName || "div";

    const classes =
        $(el).attr("class") || "";

    const links =
        $(el).find("a").length;

    const images =
        $(el).find("img").length;

    const text =
        $(el)
            .text()
            .trim()
            .slice(0, 100);

    return hash(
        `${tag}-${children}-${classes}-${links}-${images}-${text.length}`
    );
}

async function run(html) {
    const $ = cheerio.load(html);

    const clusters = {};

    $("div,section,article,li").each(
        (i, el) => {
            const signature =
                getNodeSignature(
                    $,
                    el
                );

            if (!clusters[signature]) {
                clusters[signature] = {
                    count: 0,
                    tag:
                        el.tagName,
                    classes:
                        $(el).attr(
                            "class"
                        ) || "",
                    links:
                        $(el).find(
                            "a"
                        ).length,
                    images:
                        $(el).find(
                            "img"
                        ).length,
                    buttons:
                        $(el).find(
                            "button"
                        ).length,
                    textSample:
                        $(el)
                            .text()
                            .trim()
                            .slice(
                                0,
                                120
                            )
                };
            }

            clusters[
                signature
            ].count++;
        }
    );

    const repeated =
        Object.values(clusters)
            .filter(
                x =>
                    x.count >= 3
            )
            .sort(
                (a, b) =>
                    b.count -
                    a.count
            )
            .slice(0, 20);

    return repeated;
}

module.exports = {
    run
};