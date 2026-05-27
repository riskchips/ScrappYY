const axios = require("axios");
const UserAgent = require("user-agents");

const config = require("../config");
const {
    normalizeUrl,
    sleep,
    random,
    log
} = require("./utils");

async function run(input) {
    const url = normalizeUrl(input);

    await sleep(
        random(500, 1500)
    );

    try {
        const agent =
            new UserAgent().toString();

        log(
            "info",
            `Connecting to ${url}`
        );

        const response =
            await axios.get(url, {
                timeout:
                    config.timeout,
                maxRedirects: 5,
                validateStatus: () => true,
                headers: {
                    ...config.headers,
                    "user-agent":
                        agent
                }
            });

        log(
            "success",
            `Response ${response.status}`
        );

        return {
            url,
            status:
                response.status,
            headers:
                response.headers,
            html:
                response.data || "",
            size:
                Buffer.byteLength(
                    response.data || ""
                )
        };
    } catch (e) {
        log(
            "error",
            e.message
        );

        return {
            url,
            html: "",
            status: 0,
            size: 0,
            headers: {}
        };
    }
}

module.exports = {
    run
};