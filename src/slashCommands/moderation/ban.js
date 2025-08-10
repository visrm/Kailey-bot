const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

module.exports = {
  name: "ban",
  description: "Bans a user.",
  options: [
    {
      name: "target",
      description: "User to ban.",
      required: true,
      type: ApplicationCommandOptionType.Mentionable,
    },
    {
      name: "reason",
      description: "Reason for ban.",
      type: ApplicationCommandOptionType.String,
    },
  ],
  permissionsRequired: [
    PermissionFlagsBits.BanMembers,
    PermissionFlagsBits.Administrator,
  ],
  botPermissions: [PermissionFlagsBits.BanMembers],
  callback: (client, interaction) => {
    interaction.reply("Banned...");
  },
};
