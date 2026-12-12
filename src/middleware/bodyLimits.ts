import express, { type Express, type RequestHandler } from "express";
import { authMiddleware } from "./auth.js";

/** Limite padrão de corpo (JSON e formulário): suficiente para qualquer rota que só troca texto. */
export const DEFAULT_BODY_LIMIT = "1mb";
/** Rotas que recebem uma foto ou arquivo em base64 (limite de 10 MB no app, mais ~33% do base64). */
export const FILE_BODY_LIMIT = "15mb";
/** Salvar o roteiro leva os documentos embutidos, então precisa de mais espaço. */
export const ITINERARY_BODY_LIMIT = "50mb";

const FILE_ROUTES = ["/api/messages", "/api/chat", "/api/gemini/ocr-flight", "/api/gemini/ocr-receipt"];

const METHODS_WITH_BODY = new Set(["POST", "PUT", "PATCH"]);

/** Roda o login e a leitura do corpo só em POST/PUT/PATCH (o stream do chat, por exemplo, é GET e leva o token na URL). */
function forBodyMethods(limit: string): RequestHandler {
  const parse = express.json({ limit });
  return (req, res, next) => {
    if (!METHODS_WITH_BODY.has(req.method)) return next();
    authMiddleware(req, res, (err?: unknown) => (err ? next(err) : parse(req, res, next)));
  };
}

/**
 * Registra os leitores de corpo da API. As rotas que aceitam arquivos grandes exigem login
 * ANTES de ler o corpo, para ninguém sem conta fazer o servidor guardar dezenas de MB.
 * Tem de ser chamado antes de montar as rotas.
 */
export function applyBodyParsers(app: Express): void {
  app.use("/api/itineraries", forBodyMethods(ITINERARY_BODY_LIMIT));
  app.use(FILE_ROUTES, forBodyMethods(FILE_BODY_LIMIT));
  app.use(express.json({ limit: DEFAULT_BODY_LIMIT }));
  app.use(express.urlencoded({ limit: DEFAULT_BODY_LIMIT, extended: true }));
}
