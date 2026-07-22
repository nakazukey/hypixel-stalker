const Discord = require('discord.js');
const mineflayer = require('mineflayer');
const config = require('./config.json');

const client = new Discord.Client({
  intents: [
    Discord.GatewayIntentBits.Guilds,
    Discord.GatewayIntentBits.GuildMessages
  ]
});

// ================== CONFIG ==================
const CHECK_INTERVAL = 35000; // 35 secondi
const STATUS = new Map();
const mcBots = [];
let currentDirection = 1; // 1 = crescente, -1 = decrescente
let currentPlayerIndex = 0;

// ================== 1. CREAZIONE BOT MC ==================
function createBot(account, index) {
  const bot = mineflayer.createBot({
    host: 'mc.hypixel.net',
    username: account.email,
    auth: 'microsoft',
    version: '1.8.9',
    profilesFolder: `./profiles/account_${index}`
  });

  bot.once('login', () => {
    console.log(`✅ Account ${index + 1} connesso`);
    sendDiscordMessage(`✅ Account ${index + 1} connesso a Hypixel`);
    bot.chat('/p leave');
  });

  bot.on('message', (msg) => {
    const message = msg.toString();
    console.log(`[Account ${index + 1}] ${message}`);

    // Invito riuscito → player online
    if (message.includes(' invited ') && message.includes(' to the party!')) {
      const player = message.split(' invited ')[1].split(' to the party!')[0].trim();
      updateStatus(player, true);
    }

    // Player offline
    else if (
      message.includes(' is not online') ||
      message.includes(' non è online')
    ) {
      const player = message.split(' ')[0].trim();
      updateStatus(player, false);
    }
  });

  bot.on('end', () => {
    console.log(`❌ Account ${index + 1} disconnesso, riconnessione in 30s`);
    setTimeout(() => createBot(account, index), 30000);
  });

  bot.on('error', (err) => {
    console.error(`⚠️ Errore Account ${index + 1}:`, err.message);
  });

  return bot;
}

// ================== 2. ROTAZIONE PLAYER ==================
function getNextPlayerIndex() {
  const players = config.minecraft.playersToTrack;
  let nextIndex = currentPlayerIndex + currentDirection;

  if (nextIndex >= players.length) {
    currentDirection = -1;
    nextIndex = players.length - 2;
  } else if (nextIndex < 0) {
    currentDirection = 1;
    nextIndex = 1;
  }

  currentPlayerIndex = nextIndex;
  return currentPlayerIndex;
}

// ================== 3. CHECK PLAYER ==================
function performCheck() {
  if (mcBots.length < 2 || !config.minecraft.playersToTrack?.length) return;

  const players = config.minecraft.playersToTrack;
  const playerIndex = getNextPlayerIndex();
  const player = players[playerIndex];

  // Alterna Account 1 / 2
  const accountIndex = Date.now() % 2 === 0 ? 0 : 1;
  const bot = mcBots[accountIndex];

  if (bot?.player) {
    console.log(`🔄 Check: Account ${accountIndex + 1} → ${player}`);
    bot.chat(`/party ${player}`);
  }
}

// ================== 4. STATO PLAYER ==================
function updateStatus(player, isOnline) {
  const lastStatus = STATUS.get(player);
  const changed = !lastStatus || lastStatus.online !== isOnline;

  STATUS.set(player, {
    online: isOnline,
    lastChecked: new Date()
  });

  if (changed) {
    sendDiscordMessage(
      isOnline
        ? `🎮 **${player}** è ONLINE su Hypixel!`
        : `💤 **${player}** è OFFLINE`,
      isOnline
    );
  }
}

// ================== 5. DISCORD ==================
async function sendDiscordMessage(message, ping = false) {
  try {
    const channel = await client.channels.fetch(config.discord.channelId);
    const rolePing =
      ping && config.discord.roleToPing
        ? `<@&${config.discord.roleToPing}> `
        : '';

    await channel.send(`${rolePing}${message}`);
    console.log(`📢 Discord: ${message}`);
  } catch (err) {
    console.error('Errore Discord:', err.message);
  }
}

// ================== AVVIO ==================
client.once('ready', () => {
  console.log(`🤖 Bot Discord pronto come ${client.user.tag}`);
  sendDiscordMessage('🤖 **Bot Hypixel Tracker AVVIATO**');

  // Avvio bot Minecraft
  config.minecraft.accounts.forEach((account, index) => {
    mcBots.push(createBot(account, index));
  });

  setInterval(performCheck, CHECK_INTERVAL);
});

client.login(config.discord.token);
