// 部署人员在这里填写经验证的两个 Worker HTTPS 源。留空保留离线演示。
export const WINXP_GATEWAY = Object.freeze({ primary: 'https://winxp-gateway.hekuo.workers.dev', fallback: '' });

const readOnlyRoutes = new Set([
    '/access/session', '/mail/verify', '/mail/folders', '/mail/list', '/mail/read', '/mail/attachment',
]);
const availability = new Set(['BUDGET_EXHAUSTED', 'BUDGET_UNAVAILABLE', 'GATEWAY_UNREACHABLE',
    'GATEWAY_EDGE_UNAVAILABLE', 'INTERNAL_ERROR', 'SERVICE_NOT_CONFIGURED']);
const cooldown = new Map();
let mailRoute;

function origin(value) {
    if (!value) return null;
    try {
        const url = new URL(value);
        if (url.protocol !== 'https:' || url.username || url.password ||
            url.pathname !== '/' || url.search || url.hash) return null;
        return url.origin;
    } catch { return null; }
}

export const gatewayConfigured = () => origin(WINXP_GATEWAY.primary) !== null;
function endpoint(path, base) {
    if (!base) throw new Error('在线服务尚未配置。');
    if (!/^\/(?:health|access\/[a-z][a-z0-9-]*|(?:mail|msn)\/[a-z][a-z0-9-]*)$/.test(path)) {
        throw new Error('不支持此在线服务操作。');
    }
    return new URL(path, base);
}

async function requestAt(base, path, payload, { signal, token, binary }) {
    const url = endpoint(path, base);
    const headers = new Headers({ 'Content-Type': 'application/json' });
    if (token) headers.set('Authorization', 'Bearer ' + token);
    let response;
    try {
        response = await fetch(url, {
            method: 'POST', headers, body: JSON.stringify(payload ?? {}), signal,
            cache: 'no-store', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
        });
    } catch (error) {
        if (signal?.aborted || error?.name === 'AbortError') throw error;
        throw Object.assign(new Error('无法连接在线服务，请检查网络连接。'), { code: 'GATEWAY_UNREACHABLE' });
    }
    if (response.ok && binary) return response;
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        const error = new Error(typeof data?.error === 'string' ? data.error : '在线服务暂时不可用。');
        error.status = response.status;
        error.code = data?.code;
        if (!error.code && !data?.error && [429, 500, 502, 503, 504].includes(response.status)) {
            error.code = 'GATEWAY_EDGE_UNAVAILABLE';
        }
        throw error;
    }
    return data;
}

function announce(mode, path) {
    if (mailRoute === mode) return;
    mailRoute = mode;
    if (typeof document !== 'undefined') {
        document.dispatchEvent(new CustomEvent('winxp-mail-gateway-route', { detail: { mode, path } }));
    }
}

export function mailGatewayMode() { return mailRoute ?? 'paid'; }

export async function gatewayRequest(path, payload, options = {}) {
    const primary = origin(WINXP_GATEWAY.primary);
    const fallback = origin(WINXP_GATEWAY.fallback);
    // No automatic failover for SMTP or any mailbox mutation, and never for MSN.
    if (!primary || !fallback || primary === fallback || !readOnlyRoutes.has(path)) {
        return requestAt(primary, path, payload, options);
    }
    if (!(cooldown.get(path) > Date.now())) {
        try {
            const result = await requestAt(primary, path, payload, options);
            cooldown.delete(path);
            announce('paid', path);
            return result;
        } catch (error) {
            if (options.signal?.aborted || !availability.has(error.code)) throw error;
            cooldown.set(path, Date.now() + (error.code === 'BUDGET_EXHAUSTED' ? 300000 : 60000));
        }
    }
    const result = await requestAt(fallback, path, payload, options);
    announce('free', path);
    return result;
}

export function gatewaySocket(path, protocols) {
    const url = endpoint(path, origin(WINXP_GATEWAY.primary));
    url.protocol = 'wss:';
    return new WebSocket(url, protocols);
}
