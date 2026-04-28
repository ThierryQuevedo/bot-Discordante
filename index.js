const fs = require('node:fs');
const path = require('node:path');
const { Client, Events, GatewayIntentBits, Collection, MessageFlags } = require('discord.js');
const config = require("./config.json");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (readyClient) => {
    console.log(`Pronto! Logado como ${readyClient.user.tag}`);
});

client.commands = new Collection();
const foldersPath = path.join(__dirname, 'commands');
const commandsFolders = fs.readdirSync(foldersPath);

for (const folder of commandsFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandsFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
    for (const file of commandsFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        }
    }
}

client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error("Erro detectado:", error);

            const msgErro = { 
                content: 'Houve um erro ao executar este comando!', 
                flags: [MessageFlags.Ephemeral] 
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(msgErro);
            } else {
                await interaction.reply(msgErro);
            }
        }
    }

    if (interaction.isModalSubmit()) {
        if (interaction.customId === "mdl-login") {
            const email = interaction.fields.getTextInputValue("txt-email");
            await interaction.reply({ content: `Dados de ${email} recebidos!`, flags: [MessageFlags.Ephemeral] });
        }
    }
});
client.login(config.token);