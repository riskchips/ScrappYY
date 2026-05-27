async function run(data) {
    let type = "unknown";
    let confidence = 50;

    if (
        data.links > 100 &&
        data.images > 20 &&
        data.inputs > 5
    ) {
        type = "ecommerce";
        confidence = 96;
    }

    if (
        data.paragraphs > 40
    ) {
        type = "blog";
        confidence = 82;
    }

    if (
        data.forms > 3 &&
        data.inputs > 10
    ) {
        type = "dashboard";
        confidence = 84;
    }

    if (
        data.tables > 5
    ) {
        type = "directory";
        confidence = 80;
    }

    if (
        data.links > 10 &&
        data.headings > 10
    ) {
        type = "portfolio";
        confidence = 88;
    }

    return {
        type,
        confidence
    };
}

module.exports = {
    run
};