async function run(data) {
    const fields =
        new Set();

    if (
        !Array.isArray(data)
    ) {
        return {
            detectedFields: [],
            totalFields: 0
        };
    }

    for (const item of data) {
        if (
            typeof item !==
            "object"
        )
            continue;

        Object.keys(item).forEach(
            key => {
                fields.add(key);
            }
        );
    }

    return {
        detectedFields:
            [...fields],
        totalFields:
            fields.size
    };
}

module.exports = {
    run
};