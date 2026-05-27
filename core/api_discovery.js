async function run(html) {
    const regex =
        /https?:\/\/[^"'\\s]+/g;

    const matches =
        html.match(regex) || [];

    const filtered =
        matches.filter(x =>
            x.includes("/api") ||
            x.includes(".json") ||
            x.includes("graphql")
        );

    return [
        ...new Set(filtered)
    ];
}

module.exports = {
    run
};