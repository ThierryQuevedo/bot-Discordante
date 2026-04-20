const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('valorant-agente')
        .setDescription('Mostra informações e habilidades de um agente')
        .addStringOption(option => 
            option.setName('agente')
            .setDescription("Nome do agente")
            .setRequired(true)),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const input = interaction.options.getString('agente').toLowerCase();
            const response = await axios.get(`https://valorant-api.com/v1/agents?language=pt-BR&isPlayableCharacter=true`);
            const agente = response.data.data.find(a => a.displayName.toLowerCase() === input);

            if (!agente) return await interaction.editReply(`Agente **${input.toUpperCase()}** não encontrado.`);

            const corHex = (agente.backgroundGradientColors?.[0] || "FD4556ff").slice(0, 6);

            const gerarEmbedPrincipal = () => {
                return new EmbedBuilder()
                    .setColor(parseInt(corHex, 16))
                    .setTitle(agente.displayName)
                    .setDescription(agente.description)
                    .setThumbnail(agente.displayIcon)
                    .setImage(agente.bustPortrait)
                    .addFields({ name: 'Função', value: agente.role.displayName });
            };

            const row = new ActionRowBuilder().addComponents(
                agente.abilities.map((hab, index) => {
                    return new ButtonBuilder()
                        .setCustomId(`hab_${index}`)
                        .setLabel(hab.displayName)
                        .setStyle(ButtonStyle.Secondary);
                })
            );

            const responseMsg = await interaction.editReply({ 
                embeds: [gerarEmbedPrincipal()], 
                components: [row] 
            });

            const collector = responseMsg.createMessageComponentCollector({ 
                componentType: ComponentType.Button, 
                time: 60000 
            });

            collector.on('collect', async i => {
                if (i.user.id !== interaction.user.id) {
                    return i.reply({ content: "Essa interação não é para você!", ephemeral: true });
                }

                const index = parseInt(i.customId.split('_')[1]);
                const habilidade = agente.abilities[index];

                const embedHabilidade = new EmbedBuilder()
                    .setColor(parseInt(corHex, 16))
                    .setTitle(`Habilidade: ${habilidade.displayName}`)
                    .setDescription(habilidade.description)
                    .setThumbnail(habilidade.displayIcon || agente.displayIcon);

                await i.update({ embeds: [embedHabilidade] });
            });

            collector.on('end', () => {
                row.components.forEach(btn => btn.setDisabled(true));
                interaction.editReply({ components: [row] });
            });

        } catch (error) {
            console.error(error);
            if (interaction.deferred) await interaction.editReply("Erro ao processar comando.");
        }
    }
};