/**
 * The CSP that a Host MUST use when the resource declares no `ui.csp` ("Restrictive Default"), plus the directives
 * that the Sandbox adds (`object-src`, `frame-src`, `base-uri`).
 * https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx
 */
export const MCP_APPS_DEFAULT_CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "media-src 'self' data:",
  "connect-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

/** The probes run first: CSP violations, errors, and a `localStorage` read (`renderer.8`). */
export const PROBES = `
const post = (message) => parent.postMessage(message, '*');
addEventListener('securitypolicyviolation', (e) =>
  post({ type: 'csp', directive: e.effectiveDirective, blocked: e.blockedURI, sample: e.sample }));
addEventListener('error', (e) => post({ type: 'error', message: String(e.message) }));
addEventListener('unhandledrejection', (e) => post({ type: 'error', message: String(e.reason) }));
try { localStorage.getItem('probe'); post({ type: 'storage', readable: true }); }
catch (e) { post({ type: 'storage', readable: false, name: e.name }); }
`;
