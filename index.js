const fs = require('node:fs');
const path = require('node:path');
const{Client, Events, GatewayIntentBits, Collection, MessageFlags} = require('discord.js');
const config = require("./config.json");

const client = new Client({intents: [GatewayIntentBits.Guilds]});


client.once(Events.ClientReady, (readyClient) =>{
    console.log(`Pronto! logged in as ${readyClient.user.tag}`);
});



client.commands = new Collection();

const foldersPath = path.join(__dirname, 'commands');
const commandsFolders = fs.readdirSync(foldersPath);

for(const folder of commandsFolders){
    const commandsPath = path.join(foldersPath, folder);
    const commandsFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
    for(const file of commandsFiles){
        const filePath = path.join(commandsPath, file);
        const command =  require(filePath);
        if('data' in command && 'execute' in command){
            client.commands.set(command.data.name, command);
        } else {
            console.log(`[WARNING] O comando em ${filePath} está faltando requisitar a propriedade "data" ou "execute"`)
        }
    }
}
client.on(Events.InteractionCreate, async (interaction) => {

    if(interaction.isChatInputCommand()){
        const command = interaction.client.commands.get(interaction.commandName);
        
        if(!command){
            console.error(`Nenhum comando encontrado ${interaction.commandName} foi encontrado`);
            return;
        }
        try{
            await command.execute(interaction);
        } catch(error){
            console.error(error);
            if (interaction.replied || interaction.deferred){
                await interaction.followUp({
                    content: 'Deu erro enquanto o comando estava sendo executado',
                    flags: MessageFlags.Ephemeral,
                });
            }
        }
    }
    if(interaction.isModalSubmit()){
        console.log('usuario enviou o modal'+interaction);
        if(interaction.customId === "mdl-login"){
            const email = interaction.fields.getTextInputValue("txt-email");
            const senha = interaction.fields.getTextInputValue("txt-senha");

            //login unesp bla bla

            await interaction.reply({
                content: `Dados de ${email} recebidos!`,
                MessageFlags: ephemeral
            });
        }
    }

});

client.login(config.token)