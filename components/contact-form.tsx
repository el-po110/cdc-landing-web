"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const fieldClass =
  "border-b border-white/45 bg-transparent py-2 text-[16px] font-light tracking-normal text-pure-white outline-none placeholder:text-silver-mist focus:border-signal-red";

const labelClass =
  "flex flex-col gap-2 text-[12px] font-extrabold tracking-[0.14em] text-pure-white";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      theme: "dark";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function ContactForm() {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef("");
  const tokenRef = useRef("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const node = widgetRef.current;
    if (!siteKey || !node) return;

    let cancelled = false;

    const render = () => {
      if (cancelled || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(node, {
        sitekey: siteKey,
        theme: "dark",
        callback: (token) => {
          tokenRef.current = token;
        },
        "expired-callback": () => {
          tokenRef.current = "";
        },
        "error-callback": () => {
          tokenRef.current = "";
        },
      });
    };

    if (window.turnstile) {
      render();
    } else {
      const selector = "script[data-turnstile]";
      let script = document.querySelector<HTMLScriptElement>(selector);
      if (!script) {
        script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.dataset.turnstile = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = "";
      }
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: data.get("nombre"),
          correo: data.get("correo"),
          asunto: data.get("asunto"),
          mensaje: data.get("mensaje"),
          company: data.get("company"),
          token: tokenRef.current || data.get("cf-turnstile-response"),
        }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setStatus("error");
        setError(payload?.error ?? "No se pudo enviar el mensaje.");
        tokenRef.current = "";
        if (widgetId.current) window.turnstile?.reset(widgetId.current);
        return;
      }
      form.reset();
      tokenRef.current = "";
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("No se pudo enviar el mensaje.");
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center px-[20px] pt-[calc(var(--nav-height)+12px)] pb-[112px]">
      <form className="my-auto flex w-full max-w-[420px] flex-col gap-5" onSubmit={onSubmit}>
        <h1 className="text-center text-[28px] leading-[1.25] font-extrabold tracking-[-0.036em] text-pure-white">
          CONTACTO
        </h1>
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
          <label>
            Company
            <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className={labelClass}>
          NOMBRE
          <input type="text" name="nombre" autoComplete="name" required maxLength={80} className={fieldClass} />
        </label>
        <label className={labelClass}>
          CORREO
          <input type="email" name="correo" autoComplete="email" required maxLength={120} className={fieldClass} />
        </label>
        <label className={labelClass}>
          ASUNTO
          <input type="text" name="asunto" autoComplete="off" required maxLength={140} className={fieldClass} />
        </label>
        <label className={labelClass}>
          MENSAJE
          <textarea name="mensaje" required rows={3} maxLength={4000} className={`resize-none ${fieldClass}`} />
        </label>
        {siteKey ? <div ref={widgetRef} /> : null}
        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-2 self-center rounded-full bg-black px-[28px] py-[11px] text-[14px] font-extrabold tracking-normal text-pure-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-opacity hover:opacity-70 disabled:opacity-50"
        >
          {status === "sending" ? "ENVIANDO" : "ENVIAR"}
        </button>
        {status === "sent" ? (
          <p className="text-center text-[14px] font-bold text-pure-white">Mensaje enviado.</p>
        ) : null}
        {status === "error" ? (
          <p className="text-center text-[14px] font-bold text-signal-red">{error}</p>
        ) : null}
      </form>
    </main>
  );
}
