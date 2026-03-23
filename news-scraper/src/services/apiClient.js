import axios from 'axios';

/**
 * @param {string} baseUrl Laravel root, e.g. http://localhost:8000
 * @param {object} payload
 * @param {number} attempt
 * @returns {Promise<{ kind: 'created' | 'duplicate' | 'error'; status: number; body?: unknown; message?: string }>}
 */
export async function importArticle(baseUrl, payload, attempt = 1) {
    const root = baseUrl.replace(/\/$/, '');
    const url = `${root}/api/news/import`;
    const maxRetries = Number(process.env.API_MAX_RETRIES || 3);

    const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    };
    const bearer = process.env.NEWS_IMPORT_BEARER_TOKEN;
    if (bearer) {
        headers.Authorization = `Bearer ${bearer}`;
    }

    try {
        const response = await axios.post(url, payload, {
            headers,
            timeout: Number(process.env.API_TIMEOUT_MS || 30000),
            validateStatus: () => true,
        });

        if (response.status === 201) {
            return { kind: 'created', status: 201, body: response.data };
        }
        if (response.status === 409) {
            return { kind: 'duplicate', status: 409, body: response.data };
        }

        const msg = typeof response.data === 'object' && response.data?.message
            ? String(response.data.message)
            : response.statusText;

        if (response.status >= 500 && attempt < maxRetries) {
            await delay(Number(process.env.API_RETRY_DELAY_MS || 1000) * attempt);
            return importArticle(baseUrl, payload, attempt + 1);
        }

        return {
            kind: 'error',
            status: response.status,
            message: msg,
            body: response.data,
        };
    } catch (err) {
        const axiosErr = err;
        if (attempt < maxRetries && shouldRetryNetwork(axiosErr)) {
            await delay(Number(process.env.API_RETRY_DELAY_MS || 1000) * attempt);
            return importArticle(baseUrl, payload, attempt + 1);
        }
        return {
            kind: 'error',
            status: 0,
            message: axiosErr.message || String(axiosErr),
        };
    }
}

function shouldRetryNetwork(err) {
    const code = err.code;
    return code === 'ECONNRESET' || code === 'ETIMEDOUT' || code === 'ECONNREFUSED' || code === 'ENOTFOUND';
}

function delay(ms) {
    return new Promise((r) => setTimeout(r, ms));
}
