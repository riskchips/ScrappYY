const cheerio = require("cheerio");

function clean(text) {
    return text
        .replace(/\s+/g, " ")
        .trim();
}

function findPrice(text) {
    const match =
        text.match(
            /₹[\d,]+|\$[\d,.]+/i
        );

    return match
        ? match[0]
        : null;
}

function findRating(text) {
    const match =
        text.match(
            /[0-5]\.?[0-9]?/
        );

    return match
        ? match[0]
        : null;
}

function validTitle(title) {
    if (!title) return false;

    if (
        title.length < 15
    )
        return false;

    const blacklist = [
        "need help",
        "plus",
        "ratings",
        "reviews",
        "sponsored",
        "login"
    ];

    const lower =
        title.toLowerCase();

    for (const word of blacklist) {
        if (
            lower.includes(word)
        ) {
            return false;
        }
    }

    return true;
}

function scoreNode(
    $,
    el
) {
    let score = 0;

    const text =
        clean(
            $(el).text()
        );

    const images =
        $(el).find("img").length;

    const links =
        $(el).find("a").length;

    const buttons =
        $(el).find("button").length;

    const price =
        findPrice(text);

    if (price)
        score += 40;

    if (images)
        score += 15;

    if (links >= 2)
        score += 10;

    if (buttons)
        score += 10;

    if (
        text.length > 100
    )
        score += 5;

    if (
        text.includes(
            "Add to cart"
        )
    )
        score += 20;

    return score;
}

function extractProduct(
    $,
    el
) {
    let title = "";

    $(el)
        .find(
            "h1,h2,h3,h4,a span,div"
        )
        .each((i, node) => {
            const text =
                clean(
                    $(node).text()
                );

            if (
                text.length >
                    title.length &&
                validTitle(text)
            ) {
                title = text;
            }
        });

    const text =
        clean(
            $(el).text()
        );

    const price =
        findPrice(text);

    const rating =
        findRating(text);

    const image =
        $(el)
            .find("img")
            .first()
            .attr("src");

    const links = [];

    $(el)
        .find("a")
        .each((i, a) => {
            const href =
                $(a).attr(
                    "href"
                );

            if (
                href &&
                !links.includes(
                    href
                )
            ) {
                links.push(
                    href
                );
            }
        });

    return {
        type:
            "product",
        title,
        price,
        rating,
        image,
        links:
            links.slice(0, 3)
    };
}

async function run(html) {
    const $ = cheerio.load(html);

    const candidates = [];

    $("div,li,article").each(
        (i, el) => {
            const score =
                scoreNode(
                    $,
                    el
                );

            if (
                score >= 45
            ) {
                candidates.push({
                    el,
                    score
                });
            }
        }
    );

    candidates.sort(
        (a, b) =>
            b.score -
            a.score
    );

    const seen =
        new Set();

    const products = [];

    for (const item of candidates) {
        const product =
            extractProduct(
                $,
                item.el
            );

        if (
            !validTitle(
                product.title
            )
        ) {
            continue;
        }

        if (
            !product.price
        ) {
            continue;
        }

        const hash =
            product.title +
            product.price;

        if (
            seen.has(hash)
        )
            continue;

        seen.add(hash);

        products.push(
            product
        );

        if (
            products.length >=
            20
        )
            break;
    }

    return {
        products,
        socials: [],
        contacts: [],
        navigation: []
    };
}

module.exports = {
    run
};