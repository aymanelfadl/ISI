// Cloudflare serves matching static files first. Route remaining navigations
// to the Angular application that owns the URL.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin') {
      url.pathname = '/admin/';
      return Response.redirect(url, 308);
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const navigation = request.headers.get('Accept')?.includes('text/html');
    if (!navigation && !url.pathname.endsWith('/')) {
      return new Response(null, { status: 404 });
    }
    url.pathname = url.pathname.startsWith('/admin/') ? '/admin/index.html' : '/index.html';
    return env.ASSETS.fetch(new Request(url, request));
  },
};
