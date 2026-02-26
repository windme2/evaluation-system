"use client";

import { useEffect, useRef, useState } from "react";

export default function StandaloneApiDocsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [swaggerReady, setSwaggerReady] = useState(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css";
    document.head.appendChild(link);

    const loadBundle = () => {
      const s = document.createElement("script");
      s.src = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js";
      s.async = true;
      s.onload = () => {
        setSwaggerReady(true);
      };
      document.body.appendChild(s);
    };
    loadBundle();
  }, []);

  useEffect(() => {
    if (!swaggerReady || !containerRef.current) return;
    // @ts-expect-error CDN global
    const SwaggerUIBundle = window.SwaggerUIBundle;
    if (!SwaggerUIBundle) return;
    SwaggerUIBundle({
      url: "/api/openapi",
      domNode: containerRef.current,
      presets: [SwaggerUIBundle.presets.apis],
      layout: "BaseLayout",
      deepLinking: true,
      defaultModelsExpandDepth: 1,
      displayRequestDuration: true,
      tryItOutEnabled: true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      requestInterceptor: (req: any) => {
        req.credentials = "same-origin";
        return req;
      },
    });
  }, [swaggerReady]);

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "var(--font-geist-sans, system-ui, sans-serif)" }}>
      {/* Swagger UI */}
      {!swaggerReady && (
        <div className="flex items-center justify-center py-24 text-slate-400 text-sm">
          <svg className="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          กำลังโหลด Swagger UI...
        </div>
      )}
      <div ref={containerRef} id="swagger-ui" />

      <style>{`
        #swagger-ui .swagger-ui .topbar { display: none !important; }
        #swagger-ui .swagger-ui .information-container { padding: 1.5rem 2rem 0; }
        #swagger-ui .swagger-ui .scheme-container { padding: 0.75rem 2rem; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
        #swagger-ui .swagger-ui { font-family: var(--font-geist-sans, system-ui, sans-serif); }
        #swagger-ui .swagger-ui .opblock-tag { font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
        #swagger-ui .swagger-ui .wrapper { max-width: 1200px; padding: 0 2rem; }
        #swagger-ui .swagger-ui .opblock.opblock-get { background: rgba(99,102,241,.04); border-color: #6366f1; }
        #swagger-ui .swagger-ui .opblock.opblock-get .opblock-summary { border-color: #6366f1; }
        #swagger-ui .swagger-ui .opblock.opblock-post { background: rgba(16,185,129,.04); border-color: #10b981; }
        #swagger-ui .swagger-ui .opblock.opblock-patch { background: rgba(245,158,11,.04); border-color: #f59e0b; }
        #swagger-ui .swagger-ui .btn.execute { background: #4f46e5; border-color: #4f46e5; }
        #swagger-ui .swagger-ui .btn.execute:hover { background: #4338ca; }
        #swagger-ui .swagger-ui input[type=text], #swagger-ui .swagger-ui textarea { border-radius: 6px; font-size: 13px; }
        #swagger-ui .swagger-ui .btn { border-radius: 6px; font-size: 13px; }
      `}</style>
    </div>
  );
}
