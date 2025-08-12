const { MessageFlags } = require("discord.js");
const {
  developers,
  testServer,
  moderatorRoles,
} = require("../../../config.json");
const getLocalCommands = require("../../utils/getLocaleCommands.js");

module.exports = async (client, interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const localCommands = getLocalCommands();

  try {
    const commandObject = localCommands.find(
      (cmd) => cmd.name === interaction.commandName
    );

    if (!commandObject) return;

    if (commandObject.devOnly) {
      if (!developers.includes(interaction.member.id)) {
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: "Only developers are allowed to run this command.",
        });
        return;
      }
    }

    if (commandObject.testOnly) {
      if (!(interaction.guide.id === testServer)) {
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: "Commands allowed only on test servers.",
        });
        return;
      }
    }

    if (commandObject.modsOnly) {
      let flag = [];
      for (const modRoleId of moderatorRoles) {
        const hasModRole = await interaction.member.roles.cache.has(modRoleId);
        flag.push(hasModRole);
      }
      if (!flag.includes(true)) {
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: "User doesn't have bot-moderator role.",
        });
        flag = null;
      }
    }

    if (commandObject.permissionsRequired?.length) {
      for (const permission of commandObject.permissionsRequired) {
        if (!interaction.member.permissions.has(permission)) {
          await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: "User has insufficient permissions.",
          });
          break;
        }
      }
    }

    if (commandObject.botPermissions?.length) {
      for (const permission of commandObject.botPermissions) {
        const bot = interaction.guild.members.me;

        if (!bot.permissions.has(permission)) {
          await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: `I don't have ${permission} permission.`,
          });
          break;
        }
      }
    }

    if (interaction.replied) return;

    await commandObject.callback(client, interaction);
  } catch (error) {
    console.log(`slashCommands-handler error: ${error}`);
  }
};
