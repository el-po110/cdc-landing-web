import nodemailer from "nodemailer";

const LIMITS = {
  nombre: 80,
  correo: 120,
  asunto: 140,
  mensaje: 4000,
} as const;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function hasLineBreak(value: string) {
  return /[\r\n]/.test(value);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "No se pudo leer el mensaje." }, { status: 400 });
  }

  if (text(body.company)) {
    return Response.json({ ok: true });
  }

  const nombre = text(body.nombre);
  const correo = text(body.correo);
  const asunto = text(body.asunto);
  const mensaje = text(body.mensaje);
  const token = text(body.token);

  if (!nombre || !correo || !asunto || !mensaje) {
    return Response.json(
      { error: "Completa nombre, correo, asunto y mensaje." },
      { status: 400 },
    );
  }

  if (
    nombre.length > LIMITS.nombre ||
    correo.length > LIMITS.correo ||
    asunto.length > LIMITS.asunto ||
    mensaje.length > LIMITS.mensaje
  ) {
    return Response.json({ error: "El mensaje es demasiado largo." }, { status: 400 });
  }

  if (hasLineBreak(nombre) || hasLineBreak(correo) || hasLineBreak(asunto)) {
    return Response.json(
      { error: "Nombre, correo y asunto no pueden tener saltos de línea." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return Response.json({ error: "El correo no es válido." }, { status: 400 });
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!user || !pass || !secret || !siteKey) {
    return Response.json({ error: "El envío no está configurado." }, { status: 503 });
  }

  if (!token) {
    return Response.json({ error: "Confirma el captcha antes de enviar." }, { status: 400 });
  }

  const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });
  const verdict = (await verify.json()) as { success?: boolean };
  if (!verdict.success) {
    return Response.json(
      { error: "El captcha no es válido. Inténtalo de nuevo." },
      { status: 400 },
    );
  }

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: user,
      to: user,
      replyTo: correo,
      subject: asunto,
      text: `Nombre: ${nombre}\nCorreo: ${correo}\n\n${mensaje}`,
    });
  } catch {
    return Response.json({ error: "No se pudo enviar el mensaje." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
