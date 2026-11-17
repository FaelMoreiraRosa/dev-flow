import { db } from "../../../src/prisma/db";
import { detalhesErroSeguro } from "../../../src/usuarios/erro-seguro";

function destinoBancoSeguro() {
  try {
    const url = new URL(process.env["DATABASE_URL"]!);
    return {
      address: url.hostname,
      port: Number(url.port || 5432),
    };
  } catch {
    return {};
  }
}

export async function GET() {
  try {
    await db.orm.public.Usuario.aggregate((a) => ({
      total: a.count(),
    }));

    return Response.json({
      conectado: true,
    });
  } catch (error) {
    console.error(JSON.stringify({
      evento: "falha_verificacao_banco",
      etapa: "consulta_prisma",
      ...destinoBancoSeguro(),
      ...detalhesErroSeguro(error),
    }));

    return Response.json(
      {
        conectado: false,
        erro: "Não foi possível consultar o banco de dados.",
      },
      { status: 500 },
    );
  }
}
