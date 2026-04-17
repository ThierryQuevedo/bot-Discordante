const { SlashCommandBuilder } = require("discord.js");
const { execute } = require("./ping");

module.exports = {
    data: new SlashCommandBuilder().setName('user').setDescription('Fornece informações sobre o usuario'),
    async execute(interaction){
        //interaction.user é o objeto que representa o usuario que rodou o comando
        //interaction.member é o objeto do membro do servidor, que representa o usuario em um servidor especifico

        await interaction.reply(
            `Esse comando foi rodado por ${interaction.user.username}, que entrou no server em ${interaction.member.joinedAt}.`,
        )
    },
};