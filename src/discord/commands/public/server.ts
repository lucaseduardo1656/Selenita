import { createCommand, createResponder, ResponderType } from "#base";
import {
  brBuilder,
  createContainer,
  createEmbed,
  createRow,
  createSection,
  includesIgnoreCase,
  Separator,
} from "@magicyan/discord";
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  codeBlock,
  Colors,
  EmbedBuilder,
  InteractionReplyOptions,
} from "discord.js";

import { AternosCliente } from "../../aternos.js";
import { Server } from "aternos-client";

createCommand({
  name: "server",
  description: "Interage com seus Servers",
  type: ApplicationCommandType.ChatInput,
  options: [
    {
      name: "application",
      description: "your custom application",
      type: ApplicationCommandOptionType.String,
      required: true,
      async autocomplete({ options }) {
        const apps = await AternosCliente.getServers();
        return apps
          .filter((app: Server) =>
            includesIgnoreCase(app.name, options.getFocused()),
          )
          .map((app: Server) => ({
            name: app.name,
            value: app.id,
          }));
      },
    },
  ],
  async run(interaction) {
    const { options } = interaction;
    const id = options.getString("application", true);

    await interaction.reply(await serverMenu(id));
  },
});

createResponder({
  customId: "server/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    await interaction.update(await serverMenu(id));
  },
});

createResponder({
  customId: "server:start/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    const server = AternosCliente.server(id);

    await interaction.deferUpdate();

    const onProgress = async (message: string) => {
      const embed = new EmbedBuilder()
        .setColor(Colors.Aqua)
        .setDescription(message);
      try {
        await interaction.editReply({ embeds: [embed], components: [] });
      } catch (e) {
        console.error("Failed to edit reply with progress", e);
      }
    };

    try {
      await server.start(onProgress);
      await interaction.editReply(await serverMenu(id));
    } catch (error) {
      await interaction.editReply(await serverMenu(id));
    }
  },
});

createResponder({
  customId: "server/stop/:id",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({
    id: params.id,
  }),
  async run(interaction, { id }) {
    const server = AternosCliente.server(id);

    await interaction.deferUpdate();

    const onProgress = async (message: string) => {
      const embed = new EmbedBuilder()
        .setColor(Colors.DarkRed)
        .setDescription(message);
      try {
        await interaction.editReply({ embeds: [embed], components: [] });
      } catch (e) {
        console.error("Failed to edit reply with progress", e);
      }
    };

    try {
      await server.stop(onProgress);
      await interaction.editReply(await serverMenu(id));
    } catch (error) {
      await interaction.editReply(await serverMenu(id));
    }
  },
});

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

async function serverMenu<R>(id: string): Promise<R> {
  const server = AternosCliente.server(id);

  if (!server) {
    return {
      content: "Servidor não encontrado!",
      flags: ["Ephemeral"],
    } satisfies InteractionReplyOptions as R;
  }

  await server.get();

  const files: AttachmentBuilder[] = [];
  if (server.icon) {
    files.push(
      new AttachmentBuilder(Buffer.from(server.icon, "base64"), {
        name: "icon.png",
      }),
    );
  }

  const embed = createEmbed({
    color: server.status == "Online" ? Colors.Orange : Colors.Red,
    thumbnail: files[0],
    description: brBuilder(
      `## ${server.name}  •  ${server.status}`,
      server.status == "Online"
        ? [
            `- Jogadores: ${server.players.online}/${server.players.max}\``,
            codeBlock(brBuilder(server.motd)),
            `- ${server.software.name} - ${server.software.version}`,
          ]
        : null,
    ),
    footer: brBuilder(`${server.ip}`),
  });

  const components = [
    createRow(
      new ButtonBuilder({
        customId: `server/${id}`,
        label: ">",
        style: ButtonStyle.Primary,
      }),
      new ButtonBuilder({
        customId: `server:start/${id}`,
        label: "Start",
        style: ButtonStyle.Primary,
      }),
      new ButtonBuilder({
        customId: `server/stop/${id}`,
        label: "Stop",
        style: ButtonStyle.Danger,
      }),
      new ButtonBuilder({
        customId: `server/logs/${id}`,
        label: "logs",
        style: ButtonStyle.Secondary,
      }),
    ),
  ];

  return {
    flags: ["Ephemeral"],
    embeds: [embed],
    components,
    files,
  } satisfies InteractionReplyOptions as R;
}
