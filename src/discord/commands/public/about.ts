import { createCommand } from "#base";
import { res } from "#functions";
import { brBuilder, Separator } from "@magicyan/discord";

createCommand({
  name: "about",
  description: "Shows information about Selenita bot",
  async run(interaction) {
    await interaction.reply(
      res.default(
        brBuilder(
          "## About Selenita",
          "**Unofficial Aternos Server Manager Bot**",
          "",
          "Selenita is an unofficial Discord bot designed to provide a refined and efficient way to manage Aternos servers directly from your guild, it offers practical commands, clear feedback, and a dependable workflow for server administration.",
        ),

        Separator.Default,

        brBuilder(
          "### Key Features",
          "- Start, stop, and monitor Aternos servers.",
          "- Retrieve server status, queue position, and resource information.",
          "- Centralised command handling for ease of use.",
        ),

        brBuilder(
          "### Primary Commands",
          "- `/server` – Manages the selected Aternos server.",
        ),

        Separator.Default,

        brBuilder(
          "**Disclaimer**",
          "Selenita is an independent project. It is **not** endorsed, supported, or officially associated with Aternos. All interactions depend on public or authorised access to the user’s Aternos account.",
        ),
      ),
    );
  },
});

