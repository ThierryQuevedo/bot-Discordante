const { SlashCommandBuilder, EmbedBuilder, time } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('valo-time-info')
        .setDescription('Traz informações sobre valorant')
        .addStringOption(option => 
            option.setName('time')
            .setDescription("Insira o time que deseja saber mais")
            .setRequired(false)),
        async execute (interaction){
            const input = interaction.options.getString('time').toLowerCase();
            try{
                await interaction.deferReply();
                const response = await axios.get(`https://vlr.orlandomm.net/api/v1/teams?region=all&limit=500`)
                const timesValorant = response.data.data.find(a => a.name.toLowerCase() === input);

                const embed = new EmbedBuilder()
                    .setColor(0xc93636)
                    .setTitle(`${timesValorant.name} #${timesValorant.id}`)
                    .setImage(timesValorant.img)
                    .setURL(timesValorant.url)
                    .addFields(
                        {name: 'País', value: `${timesValorant.country}`}
                    )
                await interaction.editReply({embeds:[embed]});

            }catch(error){
                await interaction.editReply(`${error}`);
            }
        }
}