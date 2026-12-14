// The site's old address (Worker khaikhai-dhaka) after the rename to KhaiDai: every request is forwarded, with the
// same path and query, to the new address, so links already shared on Facebook or indexed by Google keep working.
const NEW = 'https://khaidai.khshifat5.workers.dev';
export default {
  fetch(request) {
    const u = new URL(request.url);
    return Response.redirect(NEW + u.pathname + u.search, request.method === 'GET' || request.method === 'HEAD' ? 301 : 308);
  }
};
