const { 
    SlashCommandBuilder, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ActionRowBuilder,
    MessageFlags // Adicionado para corrigir o warning
} = require('discord.js');
const axios = require('axios');
const { createLocalUser } = require('../../utils/nsac');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('loogin') 
        .setDescription('Abre o formulário de login'),
    
    async execute(interaction) {
        const modal = new ModalBuilder()
            .setCustomId(`mdl-login-${interaction.user.id}`) // ID único por usuário ajuda a evitar conflitos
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
            .setPlaceholder('Sua senha segura')
            .setRequired(true);
        
        modal.addComponents(
            new ActionRowBuilder().addComponents(emailInput), 
            new ActionRowBuilder().addComponents(senhaInput)
        );
        
        await interaction.showModal(modal);

        try {
            const filter = (i) => i.customId === `mdl-login-${interaction.user.id}`;
            
            const modalInteraction = await interaction.awaitModalSubmit({ 
                filter, 
                time: 120000 // 2 minutos
            });
            await modalInteraction.reply({ 
                content: 'Processando seu login...', 
                flags: [MessageFlags.Ephemeral] 
            });

            const emailNs = modalInteraction.fields.getTextInputValue('txt-email');
            const senhaNs = modalInteraction.fields.getTextInputValue('txt-senha');

            try {
                await axios.post('http://localhost:3000/api/v1/nsac/accounts', {
                    "nsac_email": emailNs,
                    "nsac_pass": senhaNs
                });
                
                await createLocalUser(interaction.user.id, null, emailNs, senhaNs);
                
                await modalInteraction.editReply({ content: '✅ Login realizado e salvo com sucesso!' });

            } catch(error) {
                console.error("Erro na API:", error);
                await modalInteraction.editReply({ content: '❌ Erro ao conectar com a API de login.' });
            }

        } catch (err) {
            if (err.code === 'INTERACTION_COLLECTOR_ERROR') {
                console.log('O usuário não preencheu o formulário a tempo.');
            } else {
                console.error('Erro inesperado no modal:', err);
            }
        }
    }
}