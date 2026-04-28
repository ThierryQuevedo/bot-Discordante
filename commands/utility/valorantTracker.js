const { SlashCommandBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, ComponentType } = require('discord.js');
const axios = require('axios');

async function getAccountData(riotId) {
    let name = riotId.split('#')[0];
    let tag = riotId.split('#')[1];
    try {
        const response = await axios.get(`https://api.henrikdev.xyz/valorant/v1/account/${name}/${tag}`, {
            headers: {
                'Authorization': 'HDEV-06d2ee46-1f4d-459d-985c-1137cd292788',
                'Accept': '*/*'
            }
        });

        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error('Erro na requisição:', error.response?.data || error.message);
    }
}
module.exports = {
    data: new SlashCommandBuilder()
        .setName('v-tracker')
        .setDescription('Traz informações sobre um player')
}