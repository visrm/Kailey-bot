const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  MessageFlags,
} = require("discord.js");

module.exports = {
  name: "send-dm",
  description: "Sends a DM Message",
  devOnly: true,
  options: [
    {
      name: "user",
      description: "The user to send DM",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "message",
      description: "The message to be sent in users' DMs",
      type: ApplicationCommandOptionType.String,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ManageRoles],
  botPermissions: [PermissionFlagsBits.SendMessages],
  callback: async (client, interaction) => {
    const targetUser = interaction.options.getUser("user");
    const targetMember = interaction.guild.members.cache.get(targetUser.id); // GET GuildMember Object
    const message = interaction.options.getString("message");

    if (targetMember) {
      if (targetMember.id === interaction.user.id) {
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: `You can't send yourself a DM message ${targetMember}.`,
        });
      }

      if (targetMember.user.bot) {
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: `You can't send DM message to a bot.`,
        });
      }

      if (targetMember.id !== interaction.user.id && !targetMember.user.bot) {
        try {
          await targetMember.send({ content: message });
          await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: `successfully sent DM to ${targetMember}.`,
          });
        } catch (error) {
          console.log(
            `Failed to send DM message to ${targetUser.username}.`,
            error
          );
          await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: `Failed to send DM to ${targetUser.username}.They might have DMs disabled.`,
          });
        }
      }
    } else {
      await interaction.reply({
        flags: MessageFlags.Ephemeral,
        content: `${targetUser.username} couldn't be found in the server.`,
      });
    }
  },
};
