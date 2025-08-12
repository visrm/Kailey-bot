const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ApplicationCommandOptionType,
  EmbedBuilder,
  TextDisplayBuilder,
  MessageFlags,
  ComponentType,
  StringSelectMenuBuilder,
  PermissionFlagsBits,
} = require("discord.js");

module.exports = {
  name: "announce-event",
  description: "Create event announcement embeds with pings.",
  deleted: false,
  devOnly: false,
  options: [
    {
      name: "embed-title",
      description: "The heading of embed (event category)",
      type: ApplicationCommandOptionType.String,
      required: true,
    },
    {
      name: "event-host",
      description: "The event host/organiser",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "ping-role",
      description: "The role to mention/ping",
      type: ApplicationCommandOptionType.Role,
      required: true,
    },
    {
      name: "announcement-channel",
      description: "The channel to post event-announcement",
      type: ApplicationCommandOptionType.Channel,
      required: true,
    },
    {
      name: "host-channel",
      description: "The event hosting channel",
      type: ApplicationCommandOptionType.Channel,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.UseApplicationCommands],
  botPermissions: [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.MentionEveryone,
    PermissionFlagsBits.EmbedLinks,
    PermissionFlagsBits.AttachFiles,
    PermissionFlagsBits.SendMessages,
  ],
  callback: async (client, interaction) => {
    // option inputs storing variables
    try {
      const embedTitle = interaction.options.get("embed-title").value;
      const eventHost = interaction.options.get("event-host").value;
      const pingRole = interaction.options.get("ping-role").value;
      const announcementChannel = await client.channels.fetch(
        interaction.options.get("announcement-channel").value
      );
      const hostChannel = await client.channels.fetch(
        interaction.options.get("host-channel").value
      );

      const createdEmbed = new Array(1);
      if (createdEmbed.length > 0) createdEmbed.pop();

      const modal = new ModalBuilder({
        customId: `event-modal-${interaction.user.id}`,
        title: "Event Details",
      });

      const eventSubtitle = new TextInputBuilder({
        customId: "event-title",
        label: "Enter Event Subheading/Subtitle",
        placeholder: "CatCafe's Got Latent",
        style: TextInputStyle.Short,
        required: true,
      });

      const eventDescription = new TextInputBuilder({
        customId: "event-description",
        label: "Enter Brief Description/Overview",
        placeholder:
          "Get ready for a lightning-fast Open-mic Talent showdown tonight and win 1-month Discord Nitro!",
        style: TextInputStyle.Paragraph,
      });

      const eventTime = new TextInputBuilder({
        customId: "event-time",
        label: "Enter Event Date-Time",
        placeholder: "Today at 10:00 PM (GMT+5:30)",
        style: TextInputStyle.Short,
      });

      const eventImage = new TextInputBuilder({
        customId: "event-image",
        label: "Enter Image Link",
        placeholder: "https://media.discordapp.net/attachments/...",
        style: TextInputStyle.Short,
      });

      // field rows
      const actionRow1st = new ActionRowBuilder().addComponents(eventSubtitle);
      const actionRow2nd = new ActionRowBuilder().addComponents(
        eventDescription
      );
      const actionRow3rd = new ActionRowBuilder().addComponents(eventTime);
      const actionRow4th = new ActionRowBuilder().addComponents(eventImage);

      modal.addComponents(
        actionRow1st,
        actionRow2nd,
        actionRow3rd,
        actionRow4th
      );

      //confirmation section component
      const textComponent = new TextDisplayBuilder().setContent(
        "Comfirm to proceed with created Event Embed:"
      );
      const selectComponent = new StringSelectMenuBuilder({
        customId: "success-select",
        maxValues: 1,
        minValues: 0,
        placeholder: "Choose options",
        options: [
          {
            label: "Confirm",
            description: "Confirm embed generation.",
            value: "confirm",
            emoji: "✅",
          },
          {
            label: "Cancel",
            description: "Cancel embed generation.",
            value: "cancel",
            emoji: "❌",
          },
        ],
        type: ComponentType.StringSelect,
      });

      const confirmActionRowData = new ActionRowBuilder().addComponents(
        selectComponent
      );

      //shows modal on command execution
      await interaction.showModal(modal);
      // handle modal submit
      const filter = (interaction) =>
        interaction.customId === `event-modal-${interaction.user.id}`;

      interaction
        .awaitModalSubmit({ filter, time: 300_000 })
        .then(async (modalInteraction) => {
          const new_eventTitle =
            modalInteraction.fields.getTextInputValue("event-title");
          const new_eventDescription =
            modalInteraction.fields.getTextInputValue("event-description");
          const new_eventTime =
            modalInteraction.fields.getTextInputValue("event-time");
          const new_eventImage =
            modalInteraction.fields.getTextInputValue("event-image");

          // Create Embed for Event announcement using EmbedBuilder Class
          const demoEmbed = new EmbedBuilder()
            .setDescription(
              `### <a:sparkle:1404570854884507828><:cat_start:1404570407188697220> __${embedTitle}__ <:cat_end:1404570429217046549><a:sparkle:1404570854884507828>\n## "${new_eventTitle}"\n <:dash:1404566493261467699> *${new_eventDescription}*\n\n <:event_time:1404548556211228853> •\t**𝘛𝘪𝘮𝘦 :**\t ${new_eventTime}\n <:event_location:1404548519997603860> •\t**𝘝𝘦𝘯𝘶𝘦​ :**\t ${hostChannel}\n <:event_host:1404548543846547536> •\t**𝘏𝘰𝘴𝘵𝘦𝘥 𝘉𝘺 :**\t <@${eventHost}>\n`
            )
            .setImage(`${new_eventImage}\n`)
            .setColor("#f6f8f8");

          createdEmbed.push(demoEmbed);

          await modalInteraction.deferReply({ flags: MessageFlags.Ephemeral });

          await modalInteraction.editReply({
            flags: MessageFlags.Ephemeral,
            content: `## <@&${pingRole}>`,
            embeds: [demoEmbed],
            allowedMentions: {
              roles: [`${pingRole}`], //only allow this specific role to be mentioned
            },
          });

          return modalInteraction;
        })
        .then(async (nextInteraction) => {
          const confirmationInteraction = await nextInteraction.followUp({
            flags: MessageFlags.IsComponentsV2,
            components: [textComponent, confirmActionRowData],
            fetchReply: true,
            ephemeral: true,
          });

          const collector =
            confirmationInteraction.createMessageComponentCollector({
              componentType: ComponentType.StringSelect,
              filter: (i) =>
                i.user.id === interaction.user.id &&
                i.customId === "success-select",
              time: 60_000,
            });

          collector.once("collect", async (collectionInteraction) => {
            await collectionInteraction.deferUpdate(); //acknowledge the interaction

            const selectedValue = collectionInteraction.values[0]; //for single-select menus

            if (selectedValue.toLowerCase() === "confirm") {
              const sendEmbed = await announcementChannel.send({
                content: `## <@&${pingRole}>`,
                embeds: createdEmbed,
                allowedMentions: {
                  roles: [`${pingRole}`], //only allow this specific role to be mentioned
                },
              });

              sendEmbed &&
                (await collectionInteraction.followUp({
                  content: `✅ Event Embed sent to ${announcementChannel}.`,
                  ephemeral: true,
                }));
            } else {
              await collectionInteraction.followUp({
                content: `❌ Event Embed cancelled.`,
                ephemeral: true,
              });
            }
          });

          collector.on("end", (collected) => {
            if (collected.size === 0) {
              console.log("No selection was made");
            }
          });
        })
        .catch((error) => console.log(`Modal Error: ${error}`));
    } catch (error) {
      console.log(`Error in Announce-event: ${error}`);
    }
  },
};
