const { MessageFlags, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "ping",
  description: "Pong!",
  permissionsRequired: [PermissionFlagsBits.UseApplicationCommands],
  botPermissions: [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
  ],
  callback: (client, interaction) => {
    interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `Pong! API Latency is ${Math.round(client.ws.ping)}ms`,
    });
  },
};
