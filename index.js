const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events
} = require('discord.js');
require('dotenv').config();

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = "1470869387874406474";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const players = {};
let compteurMessage;

const buttons = new ActionRowBuilder().addComponents(
  new ButtonBuilder()
    .setCustomId('add')
    .setLabel('+5 💪')
    .setStyle(ButtonStyle.Success),
  new ButtonBuilder()
    .setCustomId('remove')
    .setLabel('-5 😈')
    .setStyle(ButtonStyle.Danger),
  new ButtonBuilder()
    .setCustomId('reset')
    .setLabel('Reset 🔄')
    .setStyle(ButtonStyle.Secondary)
);

function buildContent() {
  let content = '🏋️ **Compteur de Pompes**\n\n';
  const list = Object.values(players);

  if (list.length === 0) {
    content += '_Personne pour l’instant 😇_';
  } else {
    list
      .sort((a, b) => b.count - a.count)
      .forEach(p => {
        content += `${p.name} : **${p.count}** pompes\n`;
      });
  }
  return content;
}

client.once('ready', async () => {
  console.log(`Connecté en tant que ${client.user.tag}`);

  const channel = await client.channels.fetch(CHANNEL_ID);
  if (!channel) return console.log("Salon introuvable");

  compteurMessage = await channel.send({
    content: buildContent(),
    components: [buttons]
  });
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  const userId = interaction.user.id;

  if (!players[userId]) {
    players[userId] = {
      name: `<@${userId}>`,
      count: 0
    };
  }

  if (interaction.customId === 'add') players[userId].count += 5;
  if (interaction.customId === 'remove')
    players[userId].count = Math.max(0, players[userId].count - 5);
  if (interaction.customId === 'reset') players[userId].count = 0;

  await compteurMessage.edit({
    content: buildContent(),
    components: [buttons]
  });

  await interaction.deferUpdate();
});

client.login(TOKEN);
