const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  MessageFlags,
  BaseSelectMenuBuilder,
  ComponentType,
  TextDisplayBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
} = require("discord.js");

module.exports = {
  name: "remove-role",
  description: "Removes role(s) from members",
  deleted: false,
  options: [
    {
      name: "role",
      description: "The role to remove from member(s)",
      type: ApplicationCommandOptionType.Role,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.Administrator],
  botPermissions: [
    PermissionFlagsBits.ManageRoles,
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
  ],
  callback: async (client, interaction) => {
    try {
      const roleId = interaction.options.get("role").value;
      const role = await interaction.guild.roles.cache.find(
        (r) => r.id === roleId
      );

      if (!role) interaction.channel.send("role not found");

      //create response components
      // select-users components
      const textComponent = new TextDisplayBuilder().setContent(
        "Select members to add role :"
      );
      const selectComponent = new BaseSelectMenuBuilder({
        type: ComponentType.UserSelect,
      })
        .setCustomId(`select-members-${interaction.id}`)
        .setPlaceholder("Select users")
        .setMaxValues(20)
        .setMinValues(1);

      const actionRowData = new ActionRowBuilder().addComponents(
        selectComponent
      );

      // confirm-selection components
      const confirmTextComponent = new TextDisplayBuilder().setContent(
        "Comfirm to proceed with selected members:"
      );
      const confirmSelectComponent = new StringSelectMenuBuilder({
        type: ComponentType.StringSelect,
        customId: `confirm-${interaction.id}`,
        maxValues: 1,
        minValues: 0,
        placeholder: "Choose options",
        options: [
          {
            label: "Confirm",
            description: "Confirm role removal",
            value: "confirm",
            emoji: "✅",
          },
          {
            label: "Cancel",
            description: "Cancel role removal",
            value: "cancel",
            emoji: "❌",
          },
        ],
      });

      const confirmActionRowData = new ActionRowBuilder().addComponents(
        confirmSelectComponent
      );

      // FIRST RESPOONSE : TO SELECT USERS
      const response = await interaction.reply({
        flags: MessageFlags.IsComponentsV2,
        components: [textComponent, actionRowData],
      });

      const collector = await response.createMessageComponentCollector({
        type: ComponentType.UserSelect,
        filter: (i) =>
          i.user.id === interaction.user.id &&
          i.customId === `select-members-${interaction.id}`,
        time: 600_000,
      });

      collector.on("collect", async (collectionInteraction) => {
        await collectionInteraction.deferReply({
          flags: MessageFlags.Ephemeral,
        });

        const selectedValues = await collectionInteraction.values;

        const confirmationInteraction = await collectionInteraction.followUp({
          flags: MessageFlags.IsComponentsV2,
          components: [confirmTextComponent, confirmActionRowData],
          fetchReply: true,
          ephemeral: true,
        });

        const confirmationCollector =
          await confirmationInteraction.createMessageComponentCollector({
            type: ComponentType.UserSelect,
            filter: (i) =>
              i.user.id === interaction.user.id &&
              i.customId === `confirm-${interaction.id}`,
            time: 60_000,
          });

        confirmationCollector.on("collect", async (confirmInteraction) => {
          await confirmInteraction.deferReply({
            flags: MessageFlags.Ephemeral,
          });

          const confirmValue = await confirmInteraction.values[0];

          if (confirmValue.toLowerCase() === "confirm") {
            selectedValues.forEach(async (memberId) => {
              const targetMember = await interaction.guild.members.cache.get(
                memberId
              );
              const memberHasRole = await targetMember.roles.cache.has(roleId);

              if (!targetMember) {
                return await confirmInteraction.channel.send({
                  flags: MessageFlags.Ephemeral,
                  content: `${targetMember.user.username} couldn't be found in the server.`,
                });
              }

              if (targetMember) {
                const targetMemberId = targetMember.user.id;

                if (memberHasRole)
                  targetMember.roles
                    .remove(role)
                    .then(() => {
                      confirmInteraction.channel.send(
                        `Successfully removed ${role} from <@${targetMemberId}>`
                      );
                    })
                    .catch((error) => {
                      console.log(
                        `Error removing role from ${targetMemberId}: `,
                        error
                      );
                      confirmInteraction.channel.send(
                        `Failed to remove ${role} from <@${targetMemberId}>`
                      );
                    });

                if (!memberHasRole)
                  await confirmInteraction.channel.send({
                    flags: MessageFlags.Ephemeral,
                    content: `<@${targetMemberId}> doesn't have that role.`,
                  });
              }
            });
            await confirmInteraction.followUp({
              content: "Role removed successfully",
            });
          } else {
            await confirmInteraction.followUp({
              content: "Cancelled role removal.",
            });
          }
        });

        confirmationCollector.on("end", (collected) => {
          if (collected.size === 0) {
            console.log("No selection was made");
          }
        });
      });

      collector.on("end", (collected) => {
        if (collected.size === 0) {
          console.log("No selection was made");
        }
      });
    } catch (error) {
      console.log(`Remove-Role Command Error: ${error}`);
    }
  },
};
