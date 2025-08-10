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
  Colors,
  PermissionFlagsBits,
} = require("discord.js");

module.exports = {
  name: "announce-event",
  description: "Create event announcement embeds with pings.",
  deleted: false,
  devsOnly: true,
  options: [
    {
      name: "embed-title",
      description: "The heading of embed (to be displayed atop)",
      type: ApplicationCommandOptionType.String,
      required: true,
    },
    {
      name: "ping",
      description: "The role to mention/ping",
      type: ApplicationCommandOptionType.Role,
      required: true,
    },
    {
      name: "target-channel",
      description: "The destination channel of post announcement",
      type: ApplicationCommandOptionType.Channel,
      required: true,
    },
    {
      name: "host",
      description: "The events' host user",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
  ],
  botPermissions: [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.MentionEveryone,
    PermissionFlagsBits.EmbedLinks,
    PermissionFlagsBits.AttachFiles,
    PermissionFlagsBits.SendMessages,
  ],
  callback: async (client, interaction) => {
    const embedTitle = interaction.options.get("embed-title").value;
    const pingRole = interaction.options.get("ping").value;
    const targetChannel = await client.channels.fetch(
      interaction.options.get("target-channel").value
    );
    const hostMember = interaction.options.get("host").value;

    const createdEmbed = new Array(1);
    if (createdEmbed.length > 0) createdEmbed.pop();

    const modal = new ModalBuilder({
      customId: `event-modal-${interaction.user.id}`,
      title: "Event Details",
    });

    const eventSubtitle = new TextInputBuilder({
      customId: "event-title",
      label: "Enter Event Heading/Title",
      placeholder: "CatCafe's Got Latent",
      style: TextInputStyle.Short,
      required: true,
    });

    const eventVenue = new TextInputBuilder({
      customId: "event-venue",
      label: "Enter Event Hosting Channel",
      placeholder:
        "https://discord.com/channels/858432719238201394/1185491693865271398",
      style: TextInputStyle.Short,
    });

    const eventTime = new TextInputBuilder({
      customId: "event-time",
      label: "Enter Event Date-Time",
      placeholder: "Today at 10:00 PM (GMT+5:30)",
      style: TextInputStyle.Short,
    });

    const eventDescription = new TextInputBuilder({
      customId: "event-description",
      label: "Enter Brief Description/Overview",
      placeholder:
        "Get ready for a lightning-fast Open-mic Talent showdown tonight and win 1-month Discord Nitro!",
      style: TextInputStyle.Paragraph,
    });

    const eventImage = new TextInputBuilder({
      customId: "event-image",
      label: "Enter Image Link",
      placeholder: "https://media.discordapp.net/attachments/...",
      style: TextInputStyle.Short,
    });

    // field rows
    const actionRow1st = new ActionRowBuilder().addComponents(eventSubtitle);
    const actionRow2nd = new ActionRowBuilder().addComponents(eventVenue);
    const actionRow3rd = new ActionRowBuilder().addComponents(eventTime);
    const actionRow4th = new ActionRowBuilder().addComponents(eventDescription);
    const actionRow5th = new ActionRowBuilder().addComponents(eventImage);

    modal.addComponents(
      actionRow1st,
      actionRow2nd,
      actionRow3rd,
      actionRow4th,
      actionRow5th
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
      .awaitModalSubmit({ filter, time: 120_000 })
      .then(async (modalInteraction) => {
        const new_eventTitle =
          modalInteraction.fields.getTextInputValue("event-title");
        const new_eventVenue =
          modalInteraction.fields.getTextInputValue("event-venue");
        const new_eventTime =
          modalInteraction.fields.getTextInputValue("event-time");
        const new_eventDescription =
          modalInteraction.fields.getTextInputValue("event-description");
        const new_eventImage =
          modalInteraction.fields.getTextInputValue("event-image");

        // Create Embed for Event announcement using EmbedBuilder Class
        const demoEmbed = new EmbedBuilder()
          .setTitle(`${embedTitle}`)
          .setDescription(
            `# ${new_eventTitle}\n** **\n**Time :** ${new_eventTime}\n\n**Venue :** ${new_eventVenue}\n\n**Hosted By :** <@${hostMember}>\n\n${new_eventDescription}\n`
          )
          .setImage(`${new_eventImage}\n`)
          .setColor(Colors.Blurple)
          .setFooter({ text: `authorId: ${interaction.user.id}` });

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
            const sendEmbed = await targetChannel.send({
              content: `## <@&${pingRole}>`,
              embeds: createdEmbed,
              allowedMentions: {
                roles: [`${pingRole}`], //only allow this specific role to be mentioned
              },
            });

            sendEmbed &&
              (await collectionInteraction.followUp({
                content: `✅ Event Embed sent to ${targetChannel}.`,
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
  },
};
