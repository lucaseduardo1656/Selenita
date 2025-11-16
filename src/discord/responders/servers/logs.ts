import { createResponder, ResponderType } from "#base";
import { AttachmentBuilder } from "discord.js";
import { AternosCliente } from "../../aternos.js";

createResponder({
  customId: "server/logs/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    await interaction.deferUpdate();
    const server = AternosCliente.server(id);

    if (!server) {
      await interaction.followUp({
        content: "Servidor não encontrado!",
        flags: ["Ephemeral"],
      });
      return;
    }

    // Obtém os logs (captura o retorno)
    let logsResult: unknown;
    try {
      logsResult = await server.getLogs();
    } catch (err) {
      console.error("Erro ao obter logs:", err);
      await interaction.followUp({
        content: "Falha ao obter logs do servidor.",
        flags: ["Ephemeral"],
      });
      return;
    }

    const logsText = (logsResult as Array<string>).join("\n");

    // Nome seguro para arquivo
    const safeName = (server.name ?? id).replace(/[^\w\-\.]/g, "_");
    const filename = `${safeName}-logs.txt`;

    const attachment = new AttachmentBuilder(Buffer.from(logsText, "utf-8"), {
      name: filename,
    });

    // Envia nova mensagem com arquivo (não efêmero por padrão)
    await interaction.followUp({
      content: `Logs do servidor **${server.name ?? id}** (${new Date().toISOString()}):`,
      files: [attachment],
      flags: ["Ephemeral"],
    });
  },
});
