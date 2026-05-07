import { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// Bot configuration
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;
const CHANNEL_ID = process.env.DISCORD_CHANNEL_ID;

// API base URL
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api';

export { client, BOT_TOKEN, GUILD_ID, CHANNEL_ID, API_BASE_URL, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle };
