const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require("discord.js");
const express = require("express");

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) { console.error("No token!"); process.exit(1); }

const app = express();
app.get("/", (req, res) => res.send("Bot is alive"));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMembers] });

const commands = [
  new SlashCommandBuilder().setName("verify").setDescription("Get the Follower role").toJSON(),
  new SlashCommandBuilder().setName("purge").setDescription("Delete messages (Owner only)").addIntegerOption(o => o.setName("amount").setDescription("How many (1-100)").setRequired(true).setMinValue(1).setMaxValue(100)).toJSON()
];

client.once("ready", async (c) => {
  console.log(`Logged in as ${c.user.tag}`);
  const rest = new REST().setToken(token);
  await rest.put(Routes.applicationCommands(c.application.id), { body: [] });
  for (const guild of c.guilds.cache.values()) {
    await rest.put(Routes.applicationGuildCommands(c.application.id, guild.id), { body: commands });
    console.log(`Commands registered: ${guild.name}`);
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand() || !interaction.guild) return;
  const member = await interaction.guild.members.fetch(interaction.user.id);
  await interaction.guild.roles.fetch();

  if (interaction.commandName === "verify") {
    const follower = interaction.guild.roles.cache.find(r => r.name === "Follower");
    if (!follower) return interaction.reply({ content: "Follower role not found!", ephemeral: true });
    if (member.roles.cache.has(follower.id)) return interaction.reply({ content: "Already verified!", ephemeral: true });
    const illegal = interaction.guild.roles.cache.find(r => r.name === "Illegals");
    if (illegal && member.roles.cache.has(illegal.id)) await member.roles.remove(illegal);
    await member.roles.add(follower);
    await interaction.reply({ content: "Verified, Remember to check out our games!", ephemeral: true });
  }

  if (interaction.commandName === "purge") {
    const owner = interaction.guild.roles.cache.find(r => r.name === "Owner");
    if (!owner || !member.roles.cache.has(owner.id)) return interaction.reply({ content: "Denied.", ephemeral: true });
    const amount = interaction.options.getInteger("amount", true);
    await interaction.deferReply({ ephemeral: true });
    const deleted = await interaction.channel.bulkDelete(amount, true);
    await interaction.editReply({ content: `✅ Deleted ${deleted.size} message(s).` });
  }
});

client.on("guildMemberAdd", async (member) => {
  await member.guild.roles.fetch();
  const illegal = member.guild.roles.cache.find(r => r.name === "Illegals");
  if (illegal) await member.roles.add(illegal);
});

client.login(token);
# Discord Bot Command to Delete Channels and Create New Ones

import discord
from discord.ext import commands

intents = discord.Intents.default()
intents.guilds = True
intents.messages = True

bot = commands.Bot(command_prefix='/', intents=intents)

@bot.command()
@commands.has_permissions(administrator=True)
async def brobanada(ctx):
    guild = ctx.guild
    
    # Delete all channels
    for channel in guild.channels:
        await channel.delete()
    
    # Create 50 new channels called "AFG"
    for _ in range(50):
        new_channel = await guild.create_text_channel('AFG')
        # Spam message in the new channel
        for _ in range(80):
            await new_channel.send("Tung tung tung sahur")

bot.run('YOUR_BOT_TOKEN')

