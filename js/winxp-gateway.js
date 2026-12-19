// 由部署人员填写正式 Worker 的 HTTPS 源，例如部署专用 workers.dev 域名。
// 留空时，Outlook Express / MSN 仍按原本的离线演示运行。
export const WINXP_GATEWAY_ORIGIN = '';

function origin() {
    if (!WINXP_GATEWAY_ORIGIN) return null;
    try {
        const url = new URL(WINXP_GATEWAY_ORIGIN);
        if (url.protocol !== 'https:' || url.username || url.password ||
            url.pathname !== '/' || url.search || url.hash) return null;
        return url.origin;
    } catch { return null; }
}

export const gatewayConfigured = () => origin() !== null;
function endpoint(path) {
    const base = origin();
    if (!base) throw new Error('在线服务尚未配置。');
    if (!/^\/(?:health|access\/[a-z][a-z0-9-]*|(?:mail|msn)\/[a-z][a-z0-9-]*)$/.test(path)) {
        throw new Error('不支持此在线服务操作。');
    }
    return new URL(path, base);
}

export async function gatewayRequest(path, payload, { signal, token, binary = false } = {}) {
    const headers = new Headers({ 'Content-Type': 'application/json' });
    if (token) headers.set('Authorization', 'Bearer ' + token);
    let response;
    try {
        response = await fetch(endpoint(path), {
            method: 'POST', headers, body: JSON.stringify(payload ?? {}), signal,
            cache: 'no-store', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
        });
    } catch (error) {
        if (signal?.aborted) throw error;
        throw new Error('无法连接在线服务，请检查网络连接。');
    }
    if (response.ok && binary) return response;
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        const error = new Error(typeof data?.error === 'string' ? data.error : '在线服务暂时不可用。');
        error.status = response.status;
        error.code = data?.code;
        throw error;
    }
    return data;
}

export function gatewaySocket(path, protocols) {
    const url = endpoint(path);
    url.protocol = 'wss:';
    return new WebSocket(url, protocols);
}
