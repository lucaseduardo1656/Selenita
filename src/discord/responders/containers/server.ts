import { res } from "#functions";
import {
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  codeBlock,
} from "discord.js";
import {
  brBuilder,
  createRow,
  createSection,
  createThumbnail,
  Separator,
} from "@magicyan/discord";
import { AternosCliente } from "../../aternos.js";
import { icon } from "../../../functions/utils/emojis.js";

export async function ServerConteiner(id: string) {
  const server = AternosCliente.server(id);
  await server.get();

  let attachment: AttachmentBuilder | undefined;
  if (server.icon && server.icon.startsWith("data:")) {
    const base64 = server.icon.split(",")[1] ?? "";
    const buffer = Buffer.from(base64, "base64");
    attachment = new AttachmentBuilder(buffer, { name: "server-icon.png" });
  }

  const thumbnail = attachment
    ? createThumbnail("attachment://server-icon.png")
    : createThumbnail(server.icon ?? undefined);

  return res
    .default(
      createSection(
        brBuilder(
          `## ${server.name}  •  ${server.status}`,
          server.status === "Online"
            ? `**Jogadores:** ${server.players.online}/${server.players.max}`
            : null,
          `**Software:** ${server.software.name} • ${server.software.version}`,
          codeBlock(brBuilder(server.motd)),
          `**Endereço:** ${server.ip}`,
        ),
        thumbnail,
      ),
      Separator.Default,
      createRow(
        new ButtonBuilder({
          customId: `server/${id}`,
          emoji: icon.refresh_cw,
          style: ButtonStyle.Secondary,
        }),
        new ButtonBuilder({
          customId: `server:start/${id}`,
          emoji: icon.play,
          style: ButtonStyle.Success,
        }),
        new ButtonBuilder({
          customId: `server/stop/${id}`,
          emoji: icon.square,
          style: ButtonStyle.Danger,
        }),
        new ButtonBuilder({
          customId: `server/logs/${id}`,
          emoji: icon.scroll_text,
          style: ButtonStyle.Secondary,
        }),
      ),
    )
    .with({
      files: [attachment],
    });
}
