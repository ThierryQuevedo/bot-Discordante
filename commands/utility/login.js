const { 
    SlashCommandBuilder, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ActionRowBuilder 
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('loogin') 
        .setDescription('Abre o formulário de login'),

    async execute(interaction) {
    
        const modal = new ModalBuilder()
            .setCustomId('mdl-login')
            .setTitle('Login Unesp');


        const emailInput = new TextInputBuilder()
            .setCustomId('txt-email')
            .setLabel("Insira o email do nsacOnline:") 
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('email@unesp.br')
            .setRequired(true);


        const senhaInput = new TextInputBuilder()
            .setCustomId('txt-senha') 
            .setLabel("Insira a senha:")
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('123456')
            .setRequired(true);

    
        const row1 = new ActionRowBuilder().addComponents(emailInput);
        const row2 = new ActionRowBuilder().addComponents(senhaInput);

   
        modal.addComponents(row1, row2);

  
        await interaction.showModal(modal);
    },
};