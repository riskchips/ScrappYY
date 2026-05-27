module.exports = {
    timeout: 30000,
    retries: 3,
    headers: {
        "accept":
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "accept-language":
            "en-US,en;q=0.9",
        "cache-control":
            "no-cache",
        "pragma":
            "no-cache",
        "upgrade-insecure-requests":
            "1",
        "sec-fetch-dest":
            "document",
        "sec-fetch-mode":
            "navigate",
        "sec-fetch-site":
            "none",
        "sec-fetch-user":
            "?1"
    }
};