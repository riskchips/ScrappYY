const chalk = require("chalk");
const readline = require("readline");
const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");
const path = require("path");
const express = require("express");
const os = require("os");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const session = {
    url: null,
    html: null,
    products: [],
    patterns: [],
    apis: [],
    metadata: {},
    jsonld: [],
    stats: {},
    classified: {},
    fetchedAt: null,
    reviews: [],
    specs: [],
    links: [],
    images: [],
    scripts: [],
    forms: [],
    tech: [],
    categories: [],
    breadcrumbs: [],
    containers: []
};

if (
    !fs.existsSync(
        path.join(
            process.cwd(),
            "output"
        )
    )
) {
    fs.mkdirSync(
        path.join(
            process.cwd(),
            "output"
        )
    );
}

if (
    !fs.existsSync(
        path.join(
            process.cwd(),
            "output",
            "reports"
        )
    )
) {
    fs.mkdirSync(
        path.join(
            process.cwd(),
            "output",
            "reports"
        )
    );
}

function ask(q) {
    return new Promise(resolve =>
        rl.question(q, resolve)
    );
}

function line() {
    console.log(
        chalk.gray(
            "─".repeat(100)
        )
    );
}

function section(title) {
    console.log();

    console.log(
        chalk.cyan.bold(title)
    );

    line();
}

function log(type, text) {
    const colors = {
        info: chalk.cyan,
        success: chalk.green,
        warn: chalk.yellow,
        error: chalk.red
    };

    const color =
        colors[type] ||
        chalk.white;

    console.log(
        color(
            `[${type.toUpperCase()}]`
        ) +
            " " +
            chalk.white(text)
    );
}

function clean(text = "") {
    return String(text)
        .replace(/\s+/g, " ")
        .trim();
}

function findPrice(text) {
    const match =
        String(text).match(
            /₹[\d,]+(?:\.\d+)?|\$[\d,]+(?:\.\d+)?/i
        );

    return match
        ? match[0]
        : null;
}

function findRating(text) {
    const match =
        String(text).match(
            /([0-5](?:\.[0-9])?)/
        );

    return match
        ? match[1]
        : null;
}

function validTitle(title) {
    if (!title)
        return false;

    title =
        clean(title);

    if (
        title.length < 8
    )
        return false;

    const blacklist = [
        "login",
        "signin",
        "signup",
        "menu",
        "close",
        "search",
        "filter",
        "cart",
        "buy",
        "home",
        "loading",
        "error"
    ];

    const lower =
        title.toLowerCase();

    for (const bad of blacklist) {
        if (
            lower === bad
        ) {
            return false;
        }
    }

    return true;
}

async function fetchPage(url) {
    const response =
        await axios.get(url, {
            timeout: 30000,
            maxRedirects: 5,
            validateStatus:
                () => true,

            headers: {
                "user-agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",

                accept:
                    "text/html,application/xhtml+xml",

                "accept-language":
                    "en-US,en;q=0.9",

                pragma:
                    "no-cache",

                "cache-control":
                    "no-cache"
            }
        });

    if (
        response.status >=
        400
    ) {
        throw new Error(
            `HTTP ${response.status}`
        );
    }

    return response.data;
}

function detectPatterns($) {
    const patterns = [];

    $("div,section,article,li").each(
        (i, el) => {
            try {
                const cls =
                    $(el).attr(
                        "class"
                    ) || "";

                const text =
                    clean(
                        $(el).text()
                    );

                const images =
                    $(el).find(
                        "img"
                    ).length;

                const links =
                    $(el).find(
                        "a"
                    ).length;

                if (
                    text.length >
                        100 &&
                    (
                        images >
                            0 ||
                        links >
                            2
                    )
                ) {
                    patterns.push({
                        tag:
                            el.tagName,
                        class:
                            cls,
                        images,
                        links,
                        preview:
                            text.slice(
                                0,
                                120
                            )
                    });
                }
            }

            catch {}
        }
    );

    return patterns.slice(
        0,
        100
    );
}

function extractProducts($) {
    const products = [];

    const seen =
        new Set();

    $("div,article,li").each(
        (i, el) => {
            try {
                const text =
                    clean(
                        $(el).text()
                    );

                const price =
                    findPrice(
                        text
                    );

                if (!price)
                    return;

                let title =
                    "";

                $(el)
                    .find(
                        "h1,h2,h3,h4,a,span"
                    )
                    .each(
                        (
                            _,
                            node
                        ) => {
                            const t =
                                clean(
                                    $(node).text()
                                );

                            if (
                                validTitle(
                                    t
                                ) &&
                                t.length >
                                    title.length
                            ) {
                                title =
                                    t;
                            }
                        }
                    );

                if (
                    !validTitle(
                        title
                    )
                )
                    return;

                const hash =
                    title +
                    price;

                if (
                    seen.has(
                        hash
                    )
                )
                    return;

                seen.add(
                    hash
                );

                const image =
                    $(el)
                        .find(
                            "img"
                        )
                        .first()
                        .attr(
                            "src"
                        ) ||
                    $(el)
                        .find(
                            "img"
                        )
                        .first()
                        .attr(
                            "data-src"
                        ) ||
                    null;

                const links =
                    [];

                $(el)
                    .find("a")
                    .each(
                        (
                            _,
                            a
                        ) => {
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
                        }
                    );

                products.push({
                    title,
                    price,
                    rating:
                        findRating(
                            text
                        ),
                    image,
                    links:
                        links.slice(
                            0,
                            5
                        ),
                    raw:
                        text.slice(
                            0,
                            500
                        )
                });
            }

            catch {}
        }
    );

    return products.slice(
        0,
        50
    );
}

function extractMetadata($) {
    return {
        title:
            clean(
                $("title").text()
            ),

        description:
            clean(
                $(
                    'meta[name="description"]'
                ).attr(
                    "content"
                ) || ""
            ),

        keywords:
            clean(
                $(
                    'meta[name="keywords"]'
                ).attr(
                    "content"
                ) || ""
            ),

        canonical:
            $(
                'link[rel="canonical"]'
            ).attr(
                "href"
            ) || ""
    };
}

function extractJSONLD($) {
    const jsonld =
        [];

    $(
        'script[type="application/ld+json"]'
    ).each(
        (
            _,
            el
        ) => {
            try {
                const raw =
                    $(el).html();

                if (
                    raw
                ) {
                    jsonld.push(
                        JSON.parse(
                            raw
                        )
                    );
                }
            }

            catch {}
        }
    );

    return jsonld;
}

function discoverApis(html) {
    try {
        const regex =
            /https?:\/\/[^"' ]+/g;

        const matches =
            html.match(
                regex
            ) || [];

        return [
            ...new Set(
                matches.filter(
                    x =>
                        x.includes(
                            "api"
                        ) ||
                        x.includes(
                            "graphql"
                        ) ||
                        x.includes(
                            ".json"
                        )
                )
            )
        ];
    }

    catch {
        return [];
    }
}

function classify($) {
    try {
        const images =
            $("img").length;

        const forms =
            $("form").length;

        const articles =
            $("article")
                .length;

        if (
            images > 20
        ) {
            return {
                type:
                    "ecommerce",
                confidence: 95
            };
        }

        if (
            forms > 5
        ) {
            return {
                type:
                    "dashboard",
                confidence: 82
            };
        }

        if (
            articles > 2
        ) {
            return {
                type:
                    "blog",
                confidence: 76
            };
        }

        return {
            type:
                "website",
            confidence: 50
        };
    }

    catch {
        return {
            type:
                "unknown",
            confidence: 0
        };
    }
}

function detectTech(html) {
    const tech =
        [];

    try {
        if (
            html.includes(
                "__NEXT_DATA__"
            )
        ) {
            tech.push(
                "nextjs"
            );
        }

        if (
            html.includes(
                "react"
            )
        ) {
            tech.push(
                "react"
            );
        }

        if (
            html.includes(
                "_ngcontent"
            )
        ) {
            tech.push(
                "angular"
            );
        }

        if (
            html.includes(
                "vue"
            )
        ) {
            tech.push(
                "vue"
            );
        }

        if (
            html.includes(
                "tailwind"
            )
        ) {
            tech.push(
                "tailwind"
            );
        }
    }

    catch {}

    return tech;
}

async function scrape(url) {
    const start =
        Date.now();

    const html =
        await fetchPage(
            url
        );

    const $ =
        cheerio.load(
            html
        );

    const products =
        extractProducts(
            $
        );

    const patterns =
        detectPatterns(
            $
        );

    const metadata =
        extractMetadata(
            $
        );

    const jsonld =
        extractJSONLD(
            $
        );

    const apis =
        discoverApis(
            html
        );

    const tech =
        detectTech(
            html
        );

    const classified =
        classify($);

    session.url =
        url;

    session.html =
        html;

    session.products =
        products;

    session.patterns =
        patterns;

    session.metadata =
        metadata;

    session.jsonld =
        jsonld;

    session.apis =
        apis;

    session.tech =
        tech;

    session.classified =
        classified;

    session.fetchedAt =
        Date.now();

    session.stats = {
        duration:
            Date.now() -
            start,

        nodes:
            $("*").length,

        links:
            $("a").length,

        images:
            $("img").length,

        scripts:
            $("script").length,

        forms:
            $("form").length,

        memory:
            (
                process.memoryUsage()
                    .heapUsed /
                1024 /
                1024
            ).toFixed(2) +
            "MB"
    };

    const report = {
        timestamp:
            Date.now(),

        url,

        classified,

        metadata,

        products,

        patterns,

        apis,

        tech,

        jsonld,

        stats:
            session.stats
    };

    const file =
        `output/reports/report_${Date.now()}.json`;

    fs.writeFileSync(
        path.join(
            process.cwd(),
            file
        ),

        JSON.stringify(
            report,
            null,
            4
        )
    );

    log(
        "success",
        `report saved ${file}`
    );
}

async function shell() {
    console.clear();

    let apiServerRunning =
        false;

    let serverInstance =
        null;

    let isScraping =
        false;

    let spinnerInterval =
        null;

    const commandHistory =
        [];

    function stopSpinner() {
        if (
            spinnerInterval
        ) {
            clearInterval(
                spinnerInterval
            );

            spinnerInterval =
                null;

            process.stdout.write(
                "\r\x1b[K"
            );
        }
    }

    function boot() {
        console.log();

        console.log(
            chalk.white.bold(
                "ScrappYY"
            ) +
                chalk.gray(
                    " by riskchips"
                )
        );

        console.log(
            chalk.gray(
                "universal intelligent extraction engine"
            )
        );

        console.log(
            chalk.gray(
                "ecommerce • blogs • dashboards • docs • portfolios • social • forums • api"
            )
        );

        console.log(
            chalk.gray(
                `node ${process.version} • ${os.platform()} • ${os.arch()} • memory ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)}mb`
            )
        );

        line();

        console.log(
            chalk.gray(
                'type "commands" to begin'
            )
        );

        console.log();
    }

    function resetSession() {
        session.url =
            null;

        session.html =
            null;

        session.products =
            [];

        session.patterns =
            [];

        session.apis =
            [];

        session.metadata =
            {};

        session.jsonld =
            [];

        session.stats =
            {};

        session.classified =
            {};

        session.tech =
            [];
    }

    function ensureSession() {
        if (
            !session.html
        ) {
            console.log();

            log(
                "warn",
                "no active scrape session"
            );

            console.log();

            return false;
        }

        return true;
    }

    function safePrint(
        data
    ) {
        try {
            console.log(
                JSON.stringify(
                    data,
                    null,
                    4
                )
            );
        }

        catch {
            console.log(
                chalk.red(
                    "[ERROR]"
                ),
                "unable to render data"
            );
        }

        console.log();
    }

    function validateUrl(
        url
    ) {
        try {
            const parsed =
                new URL(
                    url
                );

            return (
                parsed.protocol ===
                    "http:" ||
                parsed.protocol ===
                    "https:"
            );
        }

        catch {
            return false;
        }
    }

    async function runScrape(
        url
    ) {
        if (
            isScraping
        ) {
            console.log();

            log(
                "warn",
                "scrape already running"
            );

            console.log();

            return;
        }

        if (
            !validateUrl(
                url
            )
        ) {
            console.log();

            log(
                "error",
                "invalid url"
            );

            console.log();

            return;
        }

        isScraping =
            true;

        resetSession();

        const frames =
            [
                "-",
                "\\",
                "|",
                "/"
            ];

        let frame =
            0;

        spinnerInterval =
            setInterval(
                () => {
                    process.stdout.write(
                        `\r${chalk.gray(frames[frame])} ${chalk.gray("fetching response")} `
                    );

                    frame =
                        (frame +
                            1) %
                        frames.length;
                },
                80
            );

        try {
            await Promise.race(
                [
                    scrape(
                        url
                    ),

                    new Promise(
                        (
                            _,
                            reject
                        ) => {
                            setTimeout(
                                () => {
                                    reject(
                                        new Error(
                                            "request timeout"
                                        )
                                    );
                                },
                                45000
                            );
                        }
                    )
                ]
            );

            stopSpinner();

            console.log();

            log(
                "success",
                "pipeline completed"
            );

            console.log();
        }

        catch (e) {
            stopSpinner();

            resetSession();

            const msg =
                String(
                    e.message ||
                        e
                );

            console.log();

            log(
                "error",
                msg
            );

            console.log();

            if (
                msg.includes(
                    "ENOTFOUND"
                )
            ) {
                console.log(
                    chalk.gray(
                        "reason:"
                    ) +
                        " domain does not exist"
                );
            }

            else if (
                msg.includes(
                    "timeout"
                )
            ) {
                console.log(
                    chalk.gray(
                        "reason:"
                    ) +
                        " request timeout"
                );
            }

            console.log();
        }

        finally {
            stopSpinner();

            isScraping =
                false;
        }
    }

    boot();

    while (true) {
        try {
            stopSpinner();

            const state =
                isScraping
                    ? chalk.yellow(
                          "SCRAPING"
                      )
                    : session.url
                    ? chalk.green(
                          "ACTIVE"
                      )
                    : chalk.gray(
                          "IDLE"
                      );

            const api =
                apiServerRunning
                    ? chalk.green(
                          "API"
                      )
                    : chalk.gray(
                          "NOAPI"
                      );

            const prompt =
                chalk.cyan.bold(
                    "ScrappYY"
                ) +
                chalk.gray(
                    ` [${state}|${api}]`
                ) +
                chalk.gray(
                    " › "
                );

            const input =
                (
                    await ask(
                        prompt
                    )
                ).trim();

            stopSpinner();

            if (
                !input
            ) {
                console.log();

                console.log(
                    chalk.gray(
                        "hint:"
                    ) +
                        " " +
                        chalk.white(
                            "commands"
                        )
                );

                console.log();

                continue;
            }

            commandHistory.push(
                input
            );

            if (
                input.startsWith(
                    "http://"
                ) ||
                input.startsWith(
                    "https://"
                )
            ) {
                console.log();

                log(
                    "info",
                    `target ${input}`
                );

                await runScrape(
                    input
                );

                continue;
            }

            const parts =
                input.split(
                    " "
                );

            const command =
                (
                    parts[0] ||
                    ""
                ).toLowerCase();

            if (
                command ===
                "commands"
            ) {
                section(
                    "command center"
                );

                console.log(
                    chalk.white(
                        "scrape <url>"
                    ) +
                        chalk.gray(
                            "      extraction pipeline"
                        )
                );

                console.log(
                    chalk.white(
                        "products"
                    ) +
                        chalk.gray(
                            "           extracted entities"
                        )
                );

                console.log(
                    chalk.white(
                        "inspect <id>"
                    ) +
                        chalk.gray(
                            "       inspect entity"
                        )
                );

                console.log(
                    chalk.white(
                        "endpoints"
                    ) +
                        chalk.gray(
                            "          discovered urls"
                        )
                );

                console.log(
                    chalk.white(
                        "apis"
                    ) +
                        chalk.gray(
                            "               api endpoints"
                        )
                );

                console.log(
                    chalk.white(
                        "metadata"
                    ) +
                        chalk.gray(
                            "           metadata extraction"
                        )
                );

                console.log(
                    chalk.white(
                        "patterns"
                    ) +
                        chalk.gray(
                            "           dom clustering"
                        )
                );

                console.log(
                    chalk.white(
                        "jsonld"
                    ) +
                        chalk.gray(
                            "             schema extraction"
                        )
                );

                console.log(
                    chalk.white(
                        "tech"
                    ) +
                        chalk.gray(
                            "               framework detection"
                        )
                );

                console.log(
                    chalk.white(
                        "stats"
                    ) +
                        chalk.gray(
                            "              execution metrics"
                        )
                );

                console.log(
                    chalk.white(
                        "history"
                    ) +
                        chalk.gray(
                            "            command history"
                        )
                );

                console.log(
                    chalk.white(
                        "serve"
                    ) +
                        chalk.gray(
                            "              localhost api"
                        )
                );

                console.log(
                    chalk.white(
                        "raw"
                    ) +
                        chalk.gray(
                            "                raw html"
                        )
                );

                console.log(
                    chalk.white(
                        "clear"
                    ) +
                        chalk.gray(
                            "              clear console"
                        )
                );

                console.log(
                    chalk.white(
                        "reset"
                    ) +
                        chalk.gray(
                            "              reset session"
                        )
                );

                console.log(
                    chalk.white(
                        "exit"
                    ) +
                        chalk.gray(
                            "               close shell"
                        )
                );

                console.log();

                continue;
            }

            else if (
                command ===
                "scrape"
            ) {
                const url =
                    parts
                        .slice(1)
                        .join(
                            " "
                        );

                if (
                    !url
                ) {
                    console.log();

                    log(
                        "warn",
                        "missing url"
                    );

                    console.log();

                    continue;
                }

                console.log();

                log(
                    "info",
                    `target ${url}`
                );

                await runScrape(
                    url
                );

                continue;
            }

            else if (
                command ===
                "products"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "entities"
                );

                if (
                    !session
                        .products
                        .length
                ) {
                    log(
                        "warn",
                        "no entities detected"
                    );

                    console.log();

                    continue;
                }

                session.products.forEach(
                    (
                        product,
                        index
                    ) => {
                        console.log(
                            chalk.white.bold(
                                `[${index + 1}] `
                            ) +
                                chalk.white(
                                    product.title
                                )
                        );

                        console.log(
                            "    " +
                                chalk.green(
                                    product.price
                                )
                        );

                        if (
                            product.rating
                        ) {
                            console.log(
                                "    " +
                                    chalk.yellow(
                                        product.rating
                                    )
                            );
                        }

                        console.log();
                    }
                );

                continue;
            }

            else if (
                command ===
                "inspect"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                const id =
                    parseInt(
                        parts[1]
                    );

                if (
                    isNaN(
                        id
                    )
                ) {
                    log(
                        "warn",
                        "usage: inspect <id>"
                    );

                    continue;
                }

                const entity =
                    session
                        .products[
                        id - 1
                    ];

                if (
                    !entity
                ) {
                    log(
                        "warn",
                        "entity not found"
                    );

                    continue;
                }

                section(
                    `entity ${id}`
                );

                safePrint(
                    entity
                );

                continue;
            }

            else if (
                command ===
                "metadata"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "metadata"
                );

                safePrint(
                    session.metadata
                );

                continue;
            }

            else if (
                command ===
                "patterns"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "patterns"
                );

                safePrint(
                    session.patterns
                );

                continue;
            }

            else if (
                command ===
                "apis"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "api discovery"
                );

                safePrint(
                    session.apis
                );

                continue;
            }

            else if (
                command ===
                "jsonld"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "jsonld"
                );

                safePrint(
                    session.jsonld
                );

                continue;
            }

            else if (
                command ===
                "tech"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "technology detection"
                );

                safePrint(
                    session.tech
                );

                continue;
            }

            else if (
                command ===
                "stats"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "execution metrics"
                );

                safePrint(
                    session.stats
                );

                continue;
            }

            else if (
                command ===
                "endpoints"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "endpoint discovery"
                );

                const regex =
                    /https?:\/\/[^"' ]+/g;

                const matches =
                    session.html.match(
                        regex
                    ) || [];

                const endpoints =
                    [
                        ...new Set(
                            matches
                        )
                    ];

                endpoints.forEach(
                    (
                        endpoint,
                        index
                    ) => {
                        console.log(
                            chalk.gray(
                                `[${index + 1}]`
                            ) +
                                " " +
                                chalk.white(
                                    endpoint
                                )
                        );
                    }
                );

                console.log();

                continue;
            }

            else if (
                command ===
                "history"
            ) {
                section(
                    "command history"
                );

                commandHistory
                    .slice(
                        -50
                    )
                    .forEach(
                        (
                            cmd,
                            index
                        ) => {
                            console.log(
                                chalk.gray(
                                    `[${index + 1}]`
                                ) +
                                    " " +
                                    chalk.white(
                                        cmd
                                    )
                            );
                        }
                    );

                console.log();

                continue;
            }

            else if (
                command ===
                    "serve" ||
                command ===
                    "server"
            ) {
                if (
                    apiServerRunning
                ) {
                    console.log();

                    log(
                        "warn",
                        "api already running"
                    );

                    console.log();

                    continue;
                }

                const app =
                    express();

                app.get(
                    "/scrape",
                    async (
                        req,
                        res
                    ) => {
                        try {
                            const url =
                                req.query
                                    .url;

                            if (
                                !url
                            ) {
                                return res.json(
                                    {
                                        success:
                                            false,
                                        error:
                                            "missing url"
                                    }
                                );
                            }

                            await scrape(
                                url
                            );

                            res.json(
                                {
                                    success:
                                        true,
                                    data:
                                        session
                                }
                            );
                        }

                        catch (
                            e
                        ) {
                            res.json(
                                {
                                    success:
                                        false,
                                    error:
                                        e.message
                                }
                            );
                        }
                    }
                );

                serverInstance =
                    app.listen(
                        3000,
                        () => {
                            console.log();

                            log(
                                "success",
                                "localhost api running on :3000"
                            );

                            console.log();

                            console.log(
                                chalk.white(
                                    "GET http://localhost:3000/scrape?url=https://arnabdev.space"
                                )
                            );

                            console.log();
                        }
                    );

                apiServerRunning =
                    true;

                continue;
            }

            else if (
                command ===
                "raw"
            ) {
                if (
                    !ensureSession()
                )
                    continue;

                section(
                    "html preview"
                );

                console.log(
                    String(
                        session.html
                    ).slice(
                        0,
                        20000
                    )
                );

                console.log();

                continue;
            }

            else if (
                command ===
                "reset"
            ) {
                resetSession();

                console.log();

                log(
                    "success",
                    "session reset"
                );

                console.log();

                continue;
            }

            else if (
                command ===
                "clear"
            ) {
                console.clear();

                boot();

                continue;
            }

            else if (
                command ===
                "exit"
            ) {
                stopSpinner();

                console.log();

                log(
                    "success",
                    "closing shell"
                );

                console.log();

                if (
                    serverInstance
                ) {
                    serverInstance.close();
                }

                rl.close();

                process.exit(
                    0
                );
            }

            else {
                console.log();

                log(
                    "warn",
                    `unknown command "${command}"`
                );

                console.log();

                console.log(
                    chalk.gray(
                        "try:"
                    ) +
                        " " +
                        chalk.white(
                            "commands"
                        )
                );

                console.log();
            }
        }

        catch (
            e
        ) {
            stopSpinner();

            console.log();

            log(
                "error",
                e.message ||
                    String(
                        e
                    )
            );

            console.log();

            isScraping =
                false;
        }
    }
}

shell().catch(
    console.log
);