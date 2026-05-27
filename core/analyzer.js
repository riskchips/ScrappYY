const cheerio = require("cheerio");

async function run(html) {
    const $ = cheerio.load(html);

    const sections = [];

    $("section").each((i, el) => {
        const id =
            $(el).attr("id");

        const text =
            $(el)
                .text()
                .trim()
                .slice(0, 80);

        sections.push({
            id,
            preview: text
        });
    });

    const socials = [];

    $("a").each((i, el) => {
        const href =
            $(el).attr("href") || "";

        if (
            href.includes(
                "github"
            ) ||
            href.includes(
                "linkedin"
            ) ||
            href.includes(
                "instagram"
            ) ||
            href.includes(
                "twitter"
            )
        ) {
            socials.push(href);
        }
    });

    return {
        totalNodes:
            $("*").length,
        links:
            $("a").length,
        images:
            $("img").length,
        scripts:
            $("script").length,
        forms:
            $("form").length,
        tables:
            $("table").length,
        inputs:
            $("input").length,
        divs:
            $("div").length,
        paragraphs:
            $("p").length,
        headings:
            $("h1,h2,h3,h4,h5,h6")
                .length,
        sections,
        socials:
            [...new Set(socials)]
    };
}

module.exports = {
    run
};