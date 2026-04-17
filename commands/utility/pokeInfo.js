const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports ={
    data: new SlashCommandBuilder()
        .setName("poke-info")
        .setDescription('Traz informações sobre um pokemon')
        .addStringOption(option => 
            option.setName('pokemon')
                  .setDescription('Nome do pokemon que queira saber mais')
                  .setRequired(true)),
    async execute(interaction){
        const input = interaction.options.getString('pokemon');
        if(!input) return await interaction.reply('Insira o nome de um pokemon: ');
        const nomePokemon = input.toLowerCase();

        try{
            await interaction.deferReply();

            const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${nomePokemon}`);
            const { name, id, height, weight, sprites } = response.data;
            const imagem = sprites.other['official-artwork'].front_default;

            const pokeEmbed = new EmbedBuilder()
                .setColor(0xFF0066)
                .setTitle(`${name.toUpperCase()} (ID: #${id})`)
                .setURL(`https://www.pokemon.com/br/pokedex/${name}`)
                .setAuthor({name: `Buscado por ${interaction.member.displayName}`, iconURL: interaction.user.displayAvatarURL() })
                .setDescription('Aqui estão as informações sobre deste Pokemon:')
                .addFields(
                    {name: 'Altura', value: `${height/10}m`, inline:true},
                    {name: 'Peso', value: `${weight/10}m`, inline:true},
                )
                .setImage(imagem)
                .setFooter({text: 'Fonte: PokéAPI', iconURL: 'https://pokeapi.co/static/logo-lg.png'});

            await interaction.editReply({embeds:[pokeEmbed]});
        }catch(error){
            await interaction.editReply(`Pokemon "**${nomePokemon}**" não encontrado`);
        }
    }
}