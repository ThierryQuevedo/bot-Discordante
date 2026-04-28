const { SlashCommandBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, ComponentType } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('valo-time-info')
        .setDescription('Traz informações sobre valorant')
        .addStringOption(option =>
            option.setName('time')
                .setDescription("Insira o time que deseja saber mais")
                .setRequired(true)),

    async execute(interaction) {
        const input = interaction.options.getString('time').toLowerCase();
        try {
            await interaction.deferReply();
            const responseMsg = await interaction.fetchReply();

            const response = await axios.get(`https://vlr.orlandomm.net/api/v1/teams?region=all&limit=500`);
            const timesValorant = response.data.data.find(a => a.name.toLowerCase() === input);

            if (!timesValorant) return await interaction.editReply('Time não encontrado');

            const responseTime = await axios.get(`https://vlr.orlandomm.net/api/v1/teams/${timesValorant.id}`);
            const timeInfo = responseTime.data.data;

            const embedPrincipal = new EmbedBuilder()
                .setColor(0xc93636)
                .setTitle(`${timesValorant.name} #${timesValorant.id}`)
                .setImage(timesValorant.img)
                .setURL(timesValorant.url)
                .addFields(
                    { name: 'País', value: `${timesValorant.country}`, inline:true },
                    { name: 'Tag', value: `${timeInfo.info.tag}`, inline:true}
                )
                .setFooter({ text: 'Clique abaixo para saber mais sobre os players' });

            const rowPlayers = new ActionRowBuilder();
            const rowControl = new ActionRowBuilder();

            for (const player of timeInfo.players) {
                const btn = new ButtonBuilder()
                    .setCustomId(`player_${player.id}`)
                    .setLabel(`${player.user}`)
                    .setStyle(ButtonStyle.Primary);

                if (rowPlayers.components.length < 5) {
                    rowPlayers.addComponents(btn);
                } else {
                    rowControl.addComponents(btn);
                }
            }

            const botaoVoltar = new ButtonBuilder()
                .setCustomId('voltar_time')
                .setLabel('Voltar para o Time')
                .setStyle(ButtonStyle.Secondary);

            rowControl.addComponents(botaoVoltar);

            const allComponents = [rowPlayers];
            if (rowControl.components.length > 0) allComponents.push(rowControl);

            await interaction.editReply({
                embeds: [embedPrincipal],
                components: allComponents
            });

            const collector = responseMsg.createMessageComponentCollector({
                componentType: ComponentType.Button,
                time: 60000
            });

            collector.on('collect', async i => {
                if (i.customId.startsWith('player_')) {
                    const playerId = i.customId.split('_')[1];
                    const playerInfo = timeInfo.players.find(p => p.id === playerId);

                    const countryCode = playerInfo.country;
                    let countryName = countryCode.toUpperCase();
                    let flagUrl = null;

                    try {
                        const countryRes = await axios.get(`https://restcountries.com/v3.1/alpha/${countryCode}`);
                        const countryData = countryRes.data[0];
                        countryName = countryData.translations.por.common;
                        flagUrl = countryData.flags.png;
                    } catch (e) {
                        console.log("Erro ao buscar detalhes do país");
                    }

                    const playerEmbed = new EmbedBuilder()
                        .setTitle(`${playerInfo.user}`)
                        .setColor(0xc93636)
                        .addFields(
                            { name: 'Nome real', value: playerInfo.name || 'Não informado', inline: true },
                            { name: 'Nick', value: playerInfo.user, inline: true },
                            { name: 'País de origem', value: countryName, inline: true }
                        )
                        .setThumbnail(flagUrl)
                        .setImage(playerInfo.img);

                    await i.update({
                        embeds: [playerEmbed],
                        components: allComponents
                    });
                }

                if (i.customId === 'voltar_time') {
                    await i.update({
                        embeds: [embedPrincipal],
                        components: allComponents
                    });
                }
            });

            collector.on('end', () => {
                allComponents.forEach(row => {
                    row.components.forEach(b => b.setDisabled(true));
                });
                interaction.editReply({ components: allComponents }).catch(() => { });
            });

        } catch (error) {
            console.error(error);
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply(`Erro crítico: ${error.message}`);
            }
        }
    }
};