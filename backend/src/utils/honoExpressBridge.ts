/**
 * Ponte de Compatibilidade Hono <-> Controllers/Middlewares Express
 *
 * Permite executar todos os controllers e middlewares existentes sem alterar
 * regras de negócio, contratos JSON, códigos HTTP ou assinaturas de resposta,
 * funcionando nativamente em Cloudflare Workers (V8) e em Node.js (@hono/node-server).
 */
import { Context } from "hono";
import fs from "fs";

type ExpressLikeHandler = (req: any, res: any, next: (err?: any) => void) => any;

/**
 * Converte o corpo da requisição Hono (JSON, form-urlencoded ou multipart/form-data)
 * para o formato esperado por `req.body` e `req.file`.
 */
async function extrairCorpoEFicheiro(
  c: Context,
  nomeCampoFicheiro?: string
): Promise<{ body: Record<string, any>; file?: any }> {
  const method = c.req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { body: {} };
  }

  const contentType = (c.req.header("content-type") || "").toLowerCase();

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await c.req.parseBody({ all: true });
      const body: Record<string, any> = {};
      let file: any = undefined;

      for (const [chave, valor] of Object.entries(form)) {
        const item = Array.isArray(valor) ? valor[0] : valor;
        if (item && typeof item === "object" && "arrayBuffer" in item) {
          const arquivo = item as File;
          const arrayBuf = await arquivo.arrayBuffer();
          const buffer = Buffer.from(arrayBuf);
          const ficheiroConvertido = {
            fieldname: chave,
            originalname: arquivo.name || "ficheiro.bin",
            encoding: "7bit",
            mimetype: arquivo.type || "application/octet-stream",
            size: buffer.length,
            buffer,
          };
          if (!nomeCampoFicheiro || chave === nomeCampoFicheiro) {
            file = ficheiroConvertido;
          }
        } else {
          body[chave] = item;
        }
      }
      return { body, file };
    }

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await c.req.parseBody();
      return { body: form as Record<string, any> };
    }

    if (contentType.includes("application/json")) {
      const json = await c.req.json();
      return { body: json && typeof json === "object" ? json : {} };
    }

    const texto = await c.req.text();
    if (texto) {
      try {
        return { body: JSON.parse(texto) };
      } catch {
        return { body: { raw: texto } };
      }
    }
  } catch {
    // Corpo vazio ou inválido tratado pelos validadores dos controllers
  }

  return { body: {} };
}

/**
 * Executa uma sequência de middlewares e controller estilo Express dentro de uma rota Hono.
 */
export function executarHandlers(
  handlers: ExpressLikeHandler[],
  opcoes?: { campoFicheiro?: string }
) {
  return async (c: Context): Promise<Response> => {
    const { body, file } = await extrairCorpoEFicheiro(c, opcoes?.campoFicheiro);

    // Mapear headers para objeto minúsculo compatível com Express `req.headers`
    const headers: Record<string, string> = {};
    c.req.raw.headers.forEach((val, key) => {
      headers[key.toLowerCase()] = val;
    });

    const req: any = {
      method: c.req.method,
      path: c.req.path,
      url: c.req.url,
      headers,
      params: c.req.param(),
      query: c.req.query(),
      body,
      file,
      ip: headers["cf-connecting-ip"] || headers["x-forwarded-for"] || "127.0.0.1",
    };

    let statusCode = 200;
    const responseHeaders = new Headers();
    let respostaFinal: Response | null = null;

    const aplicarHeaders = (headersAlvo: Headers) => {
      responseHeaders.forEach((v, k) => headersAlvo.set(k, v));
      return headersAlvo;
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return res;
      },
      setHeader(name: string, value: string | string[]) {
        if (Array.isArray(value)) {
          responseHeaders.set(name, value.join(", "));
        } else {
          responseHeaders.set(name, String(value));
        }
        return res;
      },
      header(name: string, value: string) {
        responseHeaders.set(name, value);
        return res;
      },
      json(payload: any) {
        const h = aplicarHeaders(new Headers());
        if (!h.has("Content-Type")) {
          h.set("Content-Type", "application/json; charset=utf-8");
        }
        respostaFinal = new Response(JSON.stringify(payload), {
          status: statusCode,
          headers: h,
        });
        return res;
      },
      send(payload: any) {
        const h = aplicarHeaders(new Headers());
        if (Buffer.isBuffer(payload) || payload instanceof Uint8Array) {
          respostaFinal = new Response(new Uint8Array(payload), {
            status: statusCode,
            headers: h,
          });
        } else if (typeof payload === "object" && payload !== null) {
          if (!h.has("Content-Type")) {
            h.set("Content-Type", "application/json; charset=utf-8");
          }
          respostaFinal = new Response(JSON.stringify(payload), {
            status: statusCode,
            headers: h,
          });
        } else {
          respostaFinal = new Response(String(payload ?? ""), {
            status: statusCode,
            headers: h,
          });
        }
        return res;
      },
      sendFile(caminho: string) {
        try {
          const buf = fs.readFileSync(caminho);
          const h = aplicarHeaders(new Headers());
          respostaFinal = new Response(new Uint8Array(buf), {
            status: statusCode,
            headers: h,
          });
        } catch {
          const h = aplicarHeaders(new Headers());
          h.set("Content-Type", "application/json; charset=utf-8");
          respostaFinal = new Response(
            JSON.stringify({ error: "Ficheiro não encontrado no servidor." }),
            { status: 404, headers: h }
          );
        }
        return res;
      },
      end(payload?: any) {
        if (!respostaFinal) {
          res.send(payload ?? "");
        }
        return res;
      },
    };

    for (const handler of handlers) {
      if (respostaFinal) break;

      let erroCapturado: any = null;
      let nextChamado = false;

      await new Promise<void>((resolve) => {
        let resolvido = false;
        const concluir = () => {
          if (!resolvido) {
            resolvido = true;
            resolve();
          }
        };

        const next = (err?: any) => {
          if (err) {
            erroCapturado = err;
          } else {
            nextChamado = true;
          }
          concluir();
        };

        // Interceptar envio síncrono/assíncrono de resposta para resolver a promessa imediatamente
        const jsonOrig = res.json;
        const sendOrig = res.send;
        const sendFileOrig = res.sendFile;
        const endOrig = res.end;

        res.json = (p: any) => {
          const r = jsonOrig(p);
          concluir();
          return r;
        };
        res.send = (p: any) => {
          const r = sendOrig(p);
          concluir();
          return r;
        };
        res.sendFile = (p: string) => {
          const r = sendFileOrig(p);
          concluir();
          return r;
        };
        res.end = (p?: any) => {
          const r = endOrig(p);
          concluir();
          return r;
        };

        try {
          const resultado = handler(req, res, next);
          if (resultado && typeof resultado.then === "function") {
            resultado
              .then(() => {
                if (respostaFinal || nextChamado || erroCapturado) {
                  concluir();
                } else {
                  concluir();
                }
              })
              .catch((err: any) => {
                erroCapturado = err;
                concluir();
              });
          }
        } catch (err) {
          erroCapturado = err;
          concluir();
        }
      });

      if (erroCapturado) {
        throw erroCapturado;
      }
      if (respostaFinal) {
        break;
      }
      if (!nextChamado) {
        break;
      }
    }

    if (respostaFinal) {
      return respostaFinal;
    }

    return c.json({ error: "Nenhuma resposta gerada pelo endpoint." }, 500);
  };
}
