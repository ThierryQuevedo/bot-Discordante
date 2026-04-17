const {REST, Routes} = require('discord.js');
const {clientId, guildId, token} = require('./config.json');
const fs = require('node:fs');
const path = require('node:path');

const commands = [];
//pega todos as pastas de comandos do diretorio
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for(const folder of commandFolders){
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
    //pega a saida do slashcommandsbuilder de cada comando do data 
    for(const file of commandFiles){
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if('data' in command && 'execute' in command){
            commands.push(command.data.toJSON());
        } else {
            console.log(`[WARNING] o comando em ${filePath} está faltando a requisição "data" ou "execute"`);
        }
    }
}

//constroi e prepara a instancia dp modulo REST
const rest = new REST().setToken(token);

(async () => {
    try{
        console.log(`Iniciando atualização ${commands.length} aplicação comandos (/)`)
        //o metodo put é usado para recarregar competamente todos os comandos no servidor em que atualmente estava definido
        const data = await rest.put(Routes.applicationGuildCommands(clientId, guildId),{body: commands});

        console.log(`Sucesso em recarregar ${data.length} aplicações do comando (/)`);
    } catch(error){
        console.error(error);
    }
})();