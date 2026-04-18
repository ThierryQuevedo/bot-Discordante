const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const coresTipos = {
    bug: 0xA6B91A,
    dark: 0x705746,
    dragon: 0x6F35FC,
    electric: 0xF7D02C,
    fairy: 0xD685AD,
    fighting: 0xC22E28,
    fire: 0xEE8130,
    flying: 0xA98FF0,
    ghost: 0x735797,
    grass: 0x7AC74C,
    ground: 0xE2BF65,
    ice: 0x96D9D6,
    normal: 0xA8A77A,
    poison: 0xA43E9E,
    psychic: 0xF95587,
    rock: 0xB6A136,
    steel: 0xB7B7CE,
    water: 0x6390F0
};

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
            const speciesRes = await axios.get(`https://pokeapi.co/api/v2/pokemon-species/${nomePokemon}`);
            const entries = speciesRes.data.flavor_text_entries;

            
            let descricao = entries.find(entry => entry.language.name === 'pt')?.flavor_text
            || entries.find(entry => entry.language.name === 'en')?.flavor_text;
            "Descrição indisponivel";
            descricao = descricao.replace(/[\n\f]/g, ' ');
            
            const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${nomePokemon}`);
            const { name, id, height, weight, sprites, types } = response.data;
            
            const stats = response.data.stats.map(s => {
                const nomeStat = s.stat.name.replace('special-','Sp. ').toUpperCase();
                return `**${nomeStat}:** ${s.base_stat}`;
            }).join(' | ')
            
            const nomesTipos = types.map(t => t.type.name);
            const tiposFormat = nomesTipos.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(' / ');

            const tipoPrincipal = nomesTipos[0];
            const corEmbed = coresTipos[tipoPrincipal] || 0x0099FF;

            const imagem = sprites.other['official-artwork'].front_default || sprites.front_default;

            const pokeEmbed = new EmbedBuilder()
                .setColor(corEmbed)
                .setTitle(`${name.toUpperCase()} (#${id})`)
                .setURL(`https://www.pokemon.com/br/pokedex/${name}`)
                .setAuthor({name: `Buscado por ${interaction.member.displayName || interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
                .setDescription(descricao)
                .addFields(
                    {name: 'Tipos', value: `**${tiposFormat}**`, inline:false},
                    {name: 'Altura', value: `${height/10}m`, inline:true},
                    {name: 'Peso', value: `${weight/10}kg`, inline:true},
                    {name: 'Status Base', value: stats, inline:false},
                )
                .setImage(imagem)
                .setThumbnail(sprites.other['official-artwork'].front_shiny || sprites.front_default)
                .setFooter({text: 'Fonte: PokéAPI', iconURL: 'https://pokeapi.co/static/pokeapi_256.3fa72200.png'});

            await interaction.editReply({embeds:[pokeEmbed]});
        }catch(error){
            await interaction.editReply(`Pokemon "**${nomePokemon}**" não encontrado`);
        }
    }
}