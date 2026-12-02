import express, { type Express, type Request, type Response, type NextFunction } from "express";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const status = typeof err === "object" && err && "status" in err && typeof err.status === "number" ? err.status : 500;
  req.log.error({ status }, "API request failed");
  res.status(status).json({
    error: status === 413 ? "La demande est trop volumineuse." : status === 400 ? "Le format de la demande est invalide." : "Une erreur est survenue. Veuillez réessayer.",
  });
});

export default app;
