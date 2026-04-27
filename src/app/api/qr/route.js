export const config = {
  runtime: 'edge',
};

const API_BASE_URL = 'https://your-linkpro-domain.com'; // ← 改成你的 LinkPro 地址

const FALLBACK_ENTRIES = [
  'https://qr-cf.workers.dev',
  'https://qr-deno.deno.dev'
];

const DOMAIN_POOL = [
  'cdn1.yourdomain.com',
  'cdn2.yourdomain.com',
  'cdn3.yourdomain.com'
];

// Next.js 13+ App Router handler
export async function GET(req) {
  const { pathname } = new URL(req.url);
  // 兼容请求，例如 /api/qr 或 /api/qr/{code}
  // 提取 code，仅支持 /api/qr/xxx
  let code = pathname.replace(/^\/api\/qr\/?/, '') || 'index';

  const config = await getQRConfig(code);

  if (!config) {
    return new Response('活码不存在', { status: 404 });
  }

  switch (config.type) {
    case 'link':
      return Response.redirect(config.targetUrl || '#', 302);

    case 'image':
    case 'file':
    case 'video':
    case 'text': {
      const target = DOMAIN_POOL[Math.floor(Math.random() * DOMAIN_POOL.length)];
      return Response.redirect(`https://${target}/${code}`, 302);
    }

    case 'qq': {
      const qq = DOMAIN_POOL[Math.floor(Math.random() * DOMAIN_POOL.length)];
      return Response.redirect(`https://${qq}/qq/${code}`, 302);
    }

    case 'wechat': {
      const wx = DOMAIN_POOL[Math.floor(Math.random() * DOMAIN_POOL.length)];
      return Response.redirect(`https://${wx}/wechat/${code}`, 302);
    }

    default:
      return new Response('不支持的类型', { status: 400 });
  }
}

async function getQRConfig(code) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/worker/qr/${code}`);
    if (!response.ok) {
      for (const fallback of FALLBACK_ENTRIES) {
        try {
          const r = await fetch(`${fallback}/api/worker/qr/${code}`);
          if (r.ok) return await r.json();
        } catch (e) {}
      }
      return null;
    }
    return await response.json();
  } catch (error) {
    return null;
  }
}
