import { createCommand } from "#base";
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
} from "discord.js";
import { AternosCliente } from "../../aternos.js";
import { includesIgnoreCase } from "@magicyan/discord";
import { Server } from "aternos-client";
import { ServerConteiner } from "../../responders/containers/server.js";

createCommand({
  name: "Server",
  description: "Control your applications from discord",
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
    await interaction.reply(await ServerConteiner(id));
  },
});
