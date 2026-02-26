"use client";

import { useEffect, useRef } from "react";

export default function ApiDocsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Inject Swagger UI CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css";
    document.head.appendChild(link);

    // Inject Swagger UI Bundle JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js";
    script.async = true;
    script.onload = () => {
      // @ts-expect-error SwaggerUIBundle loaded via CDN
      const SwaggerUIBundle = window.SwaggerUIBundle;
      if (!SwaggerUIBundle || !containerRef.current) return;

      SwaggerUIBundle({
        url: "/api/openapi",
        domNode: containerRef.current,
        presets: [
          SwaggerUIBundle.presets.apis,
          // @ts-expect-error SwaggerUIBundle loaded via CDN
          window.SwaggerUIStandalonePreset,
        ],
        layout: "BaseLayout",
        deepLinking: true,
        defaultModelsExpandDepth: 1,
        defaultModelExpandDepth: 1,
        displayRequestDuration: true,
        tryItOutEnabled: true,
        requestSnippetsEnabled: true,
      });
    };
    document.body.appendChild(script);

    // Inject standalone preset
    const script2 = document.createElement("script");
    script2.src = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js";
    script2.async = true;
    document.body.appendChild(script2);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <div className="-mx-6 -mt-6">
      {/* Top bar */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">API Documentation</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              OpenAPI 3.0 · Swagger UI ·{" "}
              <a
                href="/api/openapi"
                target="_blank"
                className="text-indigo-600 hover:underline"
              >
                raw spec JSON
              </a>
            </p>
          </div>
          <a
            href="/Postman_Collection.json"
            download
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-700"
          >
            <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13.527.099C6.955-.744.942 3.9.099 10.473c-.843 6.572 3.8 12.584 10.373 13.428 6.573.843 12.585-3.801 13.428-10.374C24.744 6.955 20.101.943 13.527.099zm2.471 7.485a.855.855 0 0 0-.593.25l-4.453 3.479-1.511-1.494-.009-.009a.854.854 0 0 0-1.206 1.208l2.166 2.141a.858.858 0 0 0 .579.253.852.852 0 0 0 .619-.231l5.063-3.954a.855.855 0 0 0-.655-1.643z"/>
            </svg>
            Postman Collection
          </a>
        </div>
      </div>

      {/* Swagger UI mount point */}
      <div
        ref={containerRef}
        id="swagger-ui"
        className="swagger-ui-container"
      />

      <style>{`
        .swagger-ui-container .swagger-ui .topbar { display: none !important; }
        .swagger-ui-container .swagger-ui .information-container { padding: 1.5rem 1.5rem 0; }
        .swagger-ui-container .swagger-ui .scheme-container { padding: 0.75rem 1.5rem; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
        .swagger-ui-container .swagger-ui { font-family: inherit; }
        .swagger-ui-container .swagger-ui .opblock-tag { font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
        .swagger-ui-container .swagger-ui .opblock .opblock-summary-operation-id { font-size: 13px; }
        .swagger-ui-container .swagger-ui .opblock-body { font-size: 13px; }
        .swagger-ui-container .swagger-ui input[type=text], .swagger-ui-container .swagger-ui textarea {
          border-radius: 6px; font-size: 13px;
        }
        .swagger-ui-container .swagger-ui .btn { border-radius: 6px; font-size: 13px; }
        .swagger-ui-container .swagger-ui .opblock.opblock-get .opblock-summary { border-color: #6366f1; }
        .swagger-ui-container .swagger-ui .opblock.opblock-get { background: rgba(99,102,241,.05); border-color: #6366f1; }
      `}</style>
    </div>
  );
}
